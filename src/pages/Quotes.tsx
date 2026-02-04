import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  MoreVertical,
  FileText,
  Send,
  Check,
  X,
  Eye,
  Trash2,
} from "lucide-react";
import { useQuotes, type Quote, type QuoteItem } from "@/hooks/useQuotes";
import { useContacts } from "@/hooks/useContacts";
import { useProducts } from "@/hooks/useProducts";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const statusConfig: Record<Quote["status"], { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  draft: { label: "Rascunho", variant: "secondary" },
  sent: { label: "Enviado", variant: "default" },
  approved: { label: "Aprovado", variant: "default" },
  rejected: { label: "Rejeitado", variant: "destructive" },
  expired: { label: "Expirado", variant: "outline" },
};

const Quotes = () => {
  const {
    quotes,
    isLoading,
    createQuote,
    updateQuote,
    deleteQuote,
    addQuoteItem,
    removeQuoteItem,
    getQuoteItems,
  } = useQuotes();
  const { contacts } = useContacts();
  const { products } = useProducts();

  const [isNewQuoteOpen, setIsNewQuoteOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    contact_id: "",
    valid_until: "",
    terms: "",
    notes: "",
  });

  const [itemFormData, setItemFormData] = useState({
    description: "",
    quantity: 1,
    unit_price: 0,
    product_id: "",
  });

  useEffect(() => {
    if (selectedQuote) {
      loadQuoteItems(selectedQuote.id);
    }
  }, [selectedQuote]);

  const loadQuoteItems = async (quoteId: string) => {
    const items = await getQuoteItems(quoteId);
    setQuoteItems(items);
  };

  const handleCreateQuote = async () => {
    const { data } = await createQuote({
      title: formData.title,
      description: formData.description || undefined,
      contact_id: formData.contact_id || undefined,
      valid_until: formData.valid_until || undefined,
      terms: formData.terms || undefined,
      notes: formData.notes || undefined,
    });

    if (data) {
      setIsNewQuoteOpen(false);
      setFormData({
        title: "",
        description: "",
        contact_id: "",
        valid_until: "",
        terms: "",
        notes: "",
      });
    }
  };

  const handleAddItem = async () => {
    if (!selectedQuote) return;

    await addQuoteItem(selectedQuote.id, {
      description: itemFormData.description,
      quantity: itemFormData.quantity,
      unit_price: itemFormData.unit_price,
      product_id: itemFormData.product_id || undefined,
    });

    setItemFormData({
      description: "",
      quantity: 1,
      unit_price: 0,
      product_id: "",
    });
    setIsItemDialogOpen(false);
    loadQuoteItems(selectedQuote.id);
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!selectedQuote) return;
    await removeQuoteItem(itemId, selectedQuote.id);
    loadQuoteItems(selectedQuote.id);
  };

  const handleStatusChange = async (quoteId: string, status: Quote["status"]) => {
    await updateQuote(quoteId, { status });
  };

  const handleProductSelect = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      setItemFormData({
        ...itemFormData,
        product_id: productId,
        description: product.name,
        unit_price: Number(product.price),
      });
    }
  };

  const filteredQuotes = quotes.filter(
    (quote) =>
      quote.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.contact?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Orçamentos</h1>
            <p className="text-muted-foreground">
              Gerencie propostas comerciais e aprovações
            </p>
          </div>
          <Dialog open={isNewQuoteOpen} onOpenChange={setIsNewQuoteOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Orçamento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Novo Orçamento</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Título</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Ex: Proposta de serviços"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="contact">Cliente</Label>
                  <Select
                    value={formData.contact_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, contact_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {contacts.map((contact) => (
                        <SelectItem key={contact.id} value={contact.id}>
                          {contact.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Detalhes do orçamento"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="valid_until">Válido até</Label>
                    <Input
                      id="valid_until"
                      type="date"
                      value={formData.valid_until}
                      onChange={(e) =>
                        setFormData({ ...formData, valid_until: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="terms">Termos e Condições</Label>
                  <Textarea
                    id="terms"
                    value={formData.terms}
                    onChange={(e) =>
                      setFormData({ ...formData, terms: e.target.value })
                    }
                    placeholder="Condições de pagamento, prazo, etc."
                  />
                </div>
                <Button onClick={handleCreateQuote} disabled={!formData.title}>
                  Criar Orçamento
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar orçamentos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Quotes Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nº</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead className="w-[70px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Carregando...
                    </TableCell>
                  </TableRow>
                ) : filteredQuotes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Nenhum orçamento encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredQuotes.map((quote) => (
                    <TableRow key={quote.id}>
                      <TableCell className="font-medium">
                        #{quote.quote_number}
                      </TableCell>
                      <TableCell>{quote.title}</TableCell>
                      <TableCell>{quote.contact?.name || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig[quote.status].variant}>
                          {statusConfig[quote.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatCurrency(Number(quote.total))}</TableCell>
                      <TableCell>
                        {format(new Date(quote.created_at), "dd/MM/yyyy", {
                          locale: ptBR,
                        })}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => setSelectedQuote(quote)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Ver Detalhes
                            </DropdownMenuItem>
                            {quote.status === "draft" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleStatusChange(quote.id, "sent")
                                }
                              >
                                <Send className="mr-2 h-4 w-4" />
                                Enviar
                              </DropdownMenuItem>
                            )}
                            {quote.status === "sent" && (
                              <>
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleStatusChange(quote.id, "approved")
                                  }
                                >
                                  <Check className="mr-2 h-4 w-4" />
                                  Aprovar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleStatusChange(quote.id, "rejected")
                                  }
                                >
                                  <X className="mr-2 h-4 w-4" />
                                  Rejeitar
                                </DropdownMenuItem>
                              </>
                            )}
                            <DropdownMenuItem
                              onClick={() => deleteQuote(quote.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Quote Detail Dialog */}
        <Dialog
          open={!!selectedQuote}
          onOpenChange={(open) => !open && setSelectedQuote(null)}
        >
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Orçamento #{selectedQuote?.quote_number}
              </DialogTitle>
            </DialogHeader>
            {selectedQuote && (
              <div className="space-y-6">
                {/* Quote Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Cliente</p>
                    <p className="font-medium">
                      {selectedQuote.contact?.name || "Não informado"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge variant={statusConfig[selectedQuote.status].variant}>
                      {statusConfig[selectedQuote.status].label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Válido até</p>
                    <p className="font-medium">
                      {selectedQuote.valid_until
                        ? format(new Date(selectedQuote.valid_until), "dd/MM/yyyy")
                        : "Não definido"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="font-medium text-lg">
                      {formatCurrency(Number(selectedQuote.total))}
                    </p>
                  </div>
                </div>

                {selectedQuote.description && (
                  <div>
                    <p className="text-sm text-muted-foreground">Descrição</p>
                    <p>{selectedQuote.description}</p>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Itens do Orçamento</h3>
                    {selectedQuote.status === "draft" && (
                      <Dialog
                        open={isItemDialogOpen}
                        onOpenChange={setIsItemDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button size="sm">
                            <Plus className="mr-2 h-4 w-4" />
                            Adicionar Item
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Adicionar Item</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid gap-2">
                              <Label>Produto (opcional)</Label>
                              <Select
                                value={itemFormData.product_id}
                                onValueChange={handleProductSelect}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione um produto" />
                                </SelectTrigger>
                                <SelectContent>
                                  {products.map((product) => (
                                    <SelectItem
                                      key={product.id}
                                      value={product.id}
                                    >
                                      {product.name} -{" "}
                                      {formatCurrency(Number(product.price))}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="grid gap-2">
                              <Label>Descrição</Label>
                              <Input
                                value={itemFormData.description}
                                onChange={(e) =>
                                  setItemFormData({
                                    ...itemFormData,
                                    description: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="grid gap-2">
                                <Label>Quantidade</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  value={itemFormData.quantity}
                                  onChange={(e) =>
                                    setItemFormData({
                                      ...itemFormData,
                                      quantity: Number(e.target.value),
                                    })
                                  }
                                />
                              </div>
                              <div className="grid gap-2">
                                <Label>Preço Unitário</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={itemFormData.unit_price}
                                  onChange={(e) =>
                                    setItemFormData({
                                      ...itemFormData,
                                      unit_price: Number(e.target.value),
                                    })
                                  }
                                />
                              </div>
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                onClick={() => setIsItemDialogOpen(false)}
                              >
                                Cancelar
                              </Button>
                              <Button
                                onClick={handleAddItem}
                                disabled={!itemFormData.description}
                              >
                                Adicionar
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Descrição</TableHead>
                        <TableHead className="text-right">Qtd</TableHead>
                        <TableHead className="text-right">Preço Unit.</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        {selectedQuote.status === "draft" && (
                          <TableHead className="w-[50px]"></TableHead>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {quoteItems.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={selectedQuote.status === "draft" ? 5 : 4}
                            className="text-center py-4 text-muted-foreground"
                          >
                            Nenhum item adicionado
                          </TableCell>
                        </TableRow>
                      ) : (
                        quoteItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>{item.description}</TableCell>
                            <TableCell className="text-right">
                              {item.quantity}
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(Number(item.unit_price))}
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(Number(item.total_price))}
                            </TableCell>
                            {selectedQuote.status === "draft" && (
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoveItem(item.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </TableCell>
                            )}
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>

                  {/* Totals */}
                  <div className="flex justify-end">
                    <div className="w-64 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal:</span>
                        <span>
                          {formatCurrency(Number(selectedQuote.subtotal))}
                        </span>
                      </div>
                      {Number(selectedQuote.discount) > 0 && (
                        <div className="flex justify-between text-destructive">
                          <span>Desconto:</span>
                          <span>
                            -{formatCurrency(Number(selectedQuote.discount))}
                          </span>
                        </div>
                      )}
                      {Number(selectedQuote.tax) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Impostos:</span>
                          <span>{formatCurrency(Number(selectedQuote.tax))}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-lg border-t pt-2">
                        <span>Total:</span>
                        <span>{formatCurrency(Number(selectedQuote.total))}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedQuote.terms && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Termos e Condições
                    </p>
                    <p className="whitespace-pre-wrap">{selectedQuote.terms}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-2">
                  {selectedQuote.status === "draft" && (
                    <Button
                      onClick={() =>
                        handleStatusChange(selectedQuote.id, "sent")
                      }
                    >
                      <Send className="mr-2 h-4 w-4" />
                      Enviar para Cliente
                    </Button>
                  )}
                  {selectedQuote.status === "sent" && (
                    <>
                      <Button
                        variant="outline"
                        onClick={() =>
                          handleStatusChange(selectedQuote.id, "rejected")
                        }
                      >
                        <X className="mr-2 h-4 w-4" />
                        Rejeitar
                      </Button>
                      <Button
                        onClick={() =>
                          handleStatusChange(selectedQuote.id, "approved")
                        }
                      >
                        <Check className="mr-2 h-4 w-4" />
                        Aprovar
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Quotes;
