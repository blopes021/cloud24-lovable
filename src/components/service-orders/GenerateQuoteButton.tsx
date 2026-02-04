import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Loader2 } from "lucide-react";
import { useQuotes } from "@/hooks/useQuotes";
import { useServiceOrderItems } from "@/hooks/useServiceOrderItems";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface GenerateQuoteButtonProps {
  order: {
    id: string;
    order_number: number;
    title: string;
    description?: string | null;
    contact_id?: string | null;
  };
  variant?: "default" | "outline" | "ghost" | "hero";
  size?: "default" | "sm" | "lg" | "icon";
}

export function GenerateQuoteButton({ order, variant = "outline", size = "sm" }: GenerateQuoteButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const { createQuote, addQuoteItem } = useQuotes();
  const { items, fetchItems } = useServiceOrderItems(order.id);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleGenerateQuote = async () => {
    setIsGenerating(true);

    try {
      // Fetch latest items
      await fetchItems();

      // Create the quote
      const { data: quote, error } = await createQuote({
        title: `Orçamento OS #${order.order_number} - ${order.title}`,
        description: order.description || undefined,
        contact_id: order.contact_id || undefined,
        service_order_id: order.id,
      });

      if (error || !quote) {
        throw new Error("Erro ao criar orçamento");
      }

      // Add items from service order to quote
      for (const item of items) {
        await addQuoteItem(quote.id, {
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          product_id: item.product_id || undefined,
        });
      }

      toast({
        title: "Orçamento gerado!",
        description: `Orçamento #${quote.quote_number} criado com ${items.length} item(s).`,
      });

      // Navigate to quotes page
      navigate("/dashboard/orcamentos");
    } catch (err) {
      console.error("Error generating quote:", err);
      toast({
        title: "Erro ao gerar orçamento",
        description: err instanceof Error ? err.message : "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleGenerateQuote}
      disabled={isGenerating}
    >
      {isGenerating ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <FileText className="w-4 h-4" />
      )}
      Gerar Orçamento
    </Button>
  );
}
