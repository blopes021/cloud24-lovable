import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Users, Package, Wrench, FileText, MessageCircle, DollarSign } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  type: "contact" | "product" | "service_order" | "quote" | "ticket" | "transaction";
  href: string;
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { company } = useAuth();

  // Keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Search function
  useEffect(() => {
    if (!query || query.length < 2 || !company?.id) {
      setResults([]);
      return;
    }

    const searchTimeout = setTimeout(async () => {
      setIsLoading(true);
      const searchResults: SearchResult[] = [];

      try {
        // Search contacts
        const { data: contacts } = await supabase
          .from("contacts")
          .select("id, name, phone, email")
          .eq("company_id", company.id)
          .or(`name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`)
          .limit(5);

        if (contacts) {
          searchResults.push(
            ...contacts.map((c) => ({
              id: c.id,
              title: c.name,
              subtitle: c.phone || c.email || undefined,
              type: "contact" as const,
              href: "/dashboard/contatos",
            }))
          );
        }

        // Search products
        const { data: products } = await supabase
          .from("products")
          .select("id, name, sku")
          .eq("company_id", company.id)
          .or(`name.ilike.%${query}%,sku.ilike.%${query}%`)
          .limit(5);

        if (products) {
          searchResults.push(
            ...products.map((p) => ({
              id: p.id,
              title: p.name,
              subtitle: p.sku || undefined,
              type: "product" as const,
              href: "/dashboard/produtos",
            }))
          );
        }

        // Search service orders
        const { data: serviceOrders } = await supabase
          .from("service_orders")
          .select("id, title, order_number")
          .eq("company_id", company.id)
          .or(`title.ilike.%${query}%`)
          .limit(5);

        if (serviceOrders) {
          searchResults.push(
            ...serviceOrders.map((so) => ({
              id: so.id,
              title: so.title,
              subtitle: `OS #${so.order_number}`,
              type: "service_order" as const,
              href: "/dashboard/os",
            }))
          );
        }

        // Search quotes
        const { data: quotes } = await supabase
          .from("quotes")
          .select("id, title, quote_number")
          .eq("company_id", company.id)
          .or(`title.ilike.%${query}%`)
          .limit(5);

        if (quotes) {
          searchResults.push(
            ...quotes.map((q) => ({
              id: q.id,
              title: q.title,
              subtitle: `Orçamento #${q.quote_number}`,
              type: "quote" as const,
              href: "/dashboard/orcamentos",
            }))
          );
        }

        setResults(searchResults);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [query, company?.id]);

  const handleSelect = (result: SearchResult) => {
    setOpen(false);
    setQuery("");
    navigate(result.href);
  };

  const getIcon = (type: SearchResult["type"]) => {
    switch (type) {
      case "contact":
        return <Users className="mr-2 h-4 w-4" />;
      case "product":
        return <Package className="mr-2 h-4 w-4" />;
      case "service_order":
        return <Wrench className="mr-2 h-4 w-4" />;
      case "quote":
        return <FileText className="mr-2 h-4 w-4" />;
      case "ticket":
        return <MessageCircle className="mr-2 h-4 w-4" />;
      case "transaction":
        return <DollarSign className="mr-2 h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: SearchResult["type"]) => {
    switch (type) {
      case "contact":
        return "Contatos";
      case "product":
        return "Produtos";
      case "service_order":
        return "Ordens de Serviço";
      case "quote":
        return "Orçamentos";
      case "ticket":
        return "Tickets";
      case "transaction":
        return "Transações";
    }
  };

  // Group results by type
  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.type]) {
      acc[result.type] = [];
    }
    acc[result.type].push(result);
    return acc;
  }, {} as Record<string, SearchResult[]>);

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-9 p-0 xl:h-9 xl:w-60 xl:justify-start xl:px-3 xl:py-2"
        onClick={() => setOpen(true)}
      >
        <Search className="h-4 w-4 xl:mr-2" />
        <span className="hidden xl:inline-flex">Buscar...</span>
        <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-xs font-medium opacity-100 xl:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Buscar contatos, produtos, ordens..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {isLoading && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Buscando...
            </div>
          )}
          {!isLoading && query.length >= 2 && results.length === 0 && (
            <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>
          )}
          {!isLoading && query.length < 2 && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Digite pelo menos 2 caracteres para buscar
            </div>
          )}
          {Object.entries(groupedResults).map(([type, items]) => (
            <CommandGroup key={type} heading={getTypeLabel(type as SearchResult["type"])}>
              {items.map((result) => (
                <CommandItem
                  key={result.id}
                  value={result.id}
                  onSelect={() => handleSelect(result)}
                >
                  {getIcon(result.type)}
                  <div className="flex flex-col">
                    <span>{result.title}</span>
                    {result.subtitle && (
                      <span className="text-xs text-muted-foreground">
                        {result.subtitle}
                      </span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
