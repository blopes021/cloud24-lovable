import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Package,
  Search,
  Edit,
  Trash2,
  Tag,
  Loader2,
  Layers,
  Ruler,
  Palette,
  Clock,
  Calculator,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { useProducts, Product } from "@/hooks/useProducts";

const PRODUCT_TYPES = [
  { value: "simple", label: "Simples", icon: Package },
  { value: "dimensional", label: "Dimensional (m²)", icon: Ruler },
  { value: "banner", label: "Banner / Lona", icon: Layers },
  { value: "letter_box", label: "Letra Caixa", icon: Package },
  { value: "signage", label: "Fachada / Painel", icon: Layers },
  { value: "print", label: "Impressão Digital", icon: Palette },
  { value: "adhesive", label: "Adesivo / Vinil", icon: Layers },
  { value: "acrylic", label: "Acrílico", icon: Package },
  { value: "metallic", label: "ACM / Metálico", icon: Package },
];

const UNITS = [
  { value: "un", label: "Unidade" },
  { value: "m2", label: "m²" },
  { value: "m", label: "Metro Linear" },
  { value: "kg", label: "Kg" },
  { value: "hour", label: "Hora" },
];

const FINISHINGS = [
  "Sem acabamento",
  "Laminação Fosca",
  "Laminação Brilho",
  "Verniz UV",
  "Corte Especial",
  "Dobra",
  "Ilhós",
  "Bastão",
  "Estrutura Metálica",
  "LED",
  "Instalação",
];

const MATERIALS = [
  "Lona 440g",
  "Lona 280g",
  "Lona Blackout",
  "Lona Mesh",
  "Vinil Adesivo",
  "Vinil Perfurado",
  "Papel Fotográfico",
  "Papel Couché",
  "Acrílico 2mm",
  "Acrílico 3mm",
  "Acrílico 5mm",
  "Acrílico 10mm",
  "ACM 3mm",
  "ACM 4mm",
  "PVC Expandido",
  "MDF",
  "PS (Poliestireno)",
];

const Products = () => {
  const { products, categories, isLoading, createProduct, updateProduct, deleteProduct, createCategory } = useProducts();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [isCreating, setIsCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [activeTab, setActiveTab] = useState("basic");

  const [form, setForm] = useState({
    name: "",
    description: "",
    sku: "",
    price: "",
    cost: "",
    stock_quantity: "",
    min_stock: "",
    category_id: "",
    is_service: false,
    is_active: true,
    product_type: "simple",
    unit: "un",
    width_cm: "",
    height_cm: "",
    material: "",
    finishing: "",
    production_time_hours: "",
    price_per_m2: "",
    min_m2: "",
    setup_cost: "",
    colors: "",
    notes: "",
  });

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || p.product_type === filterType;
    return matchesSearch && matchesType;
  });

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      sku: "",
      price: "",
      cost: "",
      stock_quantity: "",
      min_stock: "",
      category_id: "",
      is_service: false,
      is_active: true,
      product_type: "simple",
      unit: "un",
      width_cm: "",
      height_cm: "",
      material: "",
      finishing: "",
      production_time_hours: "",
      price_per_m2: "",
      min_m2: "",
      setup_cost: "",
      colors: "",
      notes: "",
    });
    setEditingProduct(null);
    setActiveTab("basic");
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description || "",
      sku: product.sku || "",
      price: product.price.toString(),
      cost: product.cost?.toString() || "",
      stock_quantity: product.stock_quantity.toString(),
      min_stock: product.min_stock.toString(),
      category_id: product.category_id || "",
      is_service: product.is_service,
      is_active: product.is_active,
      product_type: product.product_type || "simple",
      unit: product.unit || "un",
      width_cm: product.width_cm?.toString() || "",
      height_cm: product.height_cm?.toString() || "",
      material: product.material || "",
      finishing: product.finishing || "",
      production_time_hours: product.production_time_hours?.toString() || "",
      price_per_m2: product.price_per_m2?.toString() || "",
      min_m2: product.min_m2?.toString() || "",
      setup_cost: product.setup_cost?.toString() || "",
      colors: product.colors?.toString() || "",
      notes: product.notes || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return;

    setIsCreating(true);

    const productData = {
      name: form.name,
      description: form.description || null,
      sku: form.sku || null,
      price: parseFloat(form.price) || 0,
      cost: parseFloat(form.cost) || null,
      stock_quantity: parseInt(form.stock_quantity) || 0,
      min_stock: parseInt(form.min_stock) || 0,
      category_id: form.category_id || null,
      is_service: form.is_service,
      is_active: form.is_active,
      product_type: form.product_type,
      unit: form.unit,
      width_cm: parseFloat(form.width_cm) || null,
      height_cm: parseFloat(form.height_cm) || null,
      material: form.material || null,
      finishing: form.finishing || null,
      production_time_hours: parseInt(form.production_time_hours) || null,
      price_per_m2: parseFloat(form.price_per_m2) || null,
      min_m2: parseFloat(form.min_m2) || null,
      setup_cost: parseFloat(form.setup_cost) || null,
      colors: parseInt(form.colors) || null,
      notes: form.notes || null,
    };

    if (editingProduct) {
      await updateProduct(editingProduct.id, productData);
    } else {
      await createProduct(productData);
    }

    setIsCreating(false);
    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este produto?")) {
      await deleteProduct(id);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    await createCategory(newCategoryName);
    setNewCategoryName("");
    setCategoryDialogOpen(false);
  };

  const getProductTypeLabel = (type: string) => {
    return PRODUCT_TYPES.find((t) => t.value === type)?.label || type;
  };

  const getProductTypeBadge = (type: string) => {
    const typeInfo = PRODUCT_TYPES.find((t) => t.value === type);
    if (!typeInfo || type === "simple") return null;
    return (
      <Badge variant="secondary" className="text-xs">
        {typeInfo.label}
      </Badge>
    );
  };

  const isDimensionalType = ["dimensional", "banner", "signage", "print", "adhesive", "acrylic", "metallic"].includes(form.product_type);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Produtos e Serviços</h1>
            <p className="text-muted-foreground">
              Catálogo para gráfica e comunicação visual
            </p>
          </div>

          <div className="flex gap-2">
            <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Tag className="w-4 h-4" />
                  <span className="hidden sm:inline ml-2">Categoria</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nova Categoria</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nome da Categoria</Label>
                    <Input
                      placeholder="Ex: Banners e Lonas"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                    />
                  </div>
                  <Button className="w-full" onClick={handleCreateCategory}>
                    Criar Categoria
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button onClick={handleOpenCreate}>
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline ml-2">Novo Produto</span>
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar produtos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filtrar por tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {PRODUCT_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Products Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card rounded-xl border border-border p-4 hover:shadow-card-hover transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Package className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium line-clamp-1">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.sku || "Sem SKU"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenEdit(product)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(product.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {product.is_service && <Badge variant="outline">Serviço</Badge>}
                {getProductTypeBadge(product.product_type)}
                {product.category?.name && (
                  <Badge variant="secondary" className="text-xs">
                    {product.category.name}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Preço</p>
                  <p className="font-semibold">R$ {product.price.toFixed(2)}</p>
                </div>
                {product.price_per_m2 && (
                  <div>
                    <p className="text-muted-foreground text-xs">Por m²</p>
                    <p className="font-semibold">R$ {product.price_per_m2.toFixed(2)}</p>
                  </div>
                )}
                {!product.is_service && (
                  <div>
                    <p className="text-muted-foreground text-xs">Estoque</p>
                    <p className={product.stock_quantity <= product.min_stock ? "text-destructive font-semibold" : "font-semibold"}>
                      {product.stock_quantity} {product.unit}
                    </p>
                  </div>
                )}
                {product.material && (
                  <div>
                    <p className="text-muted-foreground text-xs">Material</p>
                    <p className="font-medium line-clamp-1">{product.material}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  product.is_active ? "bg-whatsapp/10 text-whatsapp" : "bg-muted text-muted-foreground"
                }`}>
                  {product.is_active ? "Ativo" : "Inativo"}
                </span>
                {product.production_time_hours && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {product.production_time_hours}h
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12 bg-card rounded-xl border border-border">
            <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhum produto encontrado</p>
          </div>
        )}

        {/* Product Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProduct ? "Editar Produto" : "Novo Produto"}
              </DialogTitle>
              <DialogDescription>
                Configure as informações do produto para gráfica ou comunicação visual
              </DialogDescription>
            </DialogHeader>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic" className="flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Básico
                </TabsTrigger>
                <TabsTrigger value="specs" className="flex items-center gap-2">
                  <Ruler className="w-4 h-4" />
                  Especificações
                </TabsTrigger>
                <TabsTrigger value="pricing" className="flex items-center gap-2">
                  <Calculator className="w-4 h-4" />
                  Preços
                </TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 mt-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nome *</Label>
                    <Input
                      placeholder="Nome do produto"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>SKU</Label>
                    <Input
                      placeholder="Código do produto"
                      value={form.sku}
                      onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tipo de Produto</Label>
                    <Select value={form.product_type} onValueChange={(v) => setForm({ ...form, product_type: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRODUCT_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Categoria</Label>
                    <Select value={form.category_id || "none"} onValueChange={(v) => setForm({ ...form, category_id: v === "none" ? "" : v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Sem categoria</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Textarea
                    placeholder="Descrição detalhada do produto"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={form.is_service}
                      onCheckedChange={(checked) => setForm({ ...form, is_service: checked })}
                    />
                    <Label>É um serviço</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={form.is_active}
                      onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                    />
                    <Label>Ativo</Label>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="specs" className="space-y-4 mt-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Material</Label>
                    <Select value={form.material || "none"} onValueChange={(v) => setForm({ ...form, material: v === "none" ? "" : v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o material" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Nenhum</SelectItem>
                        {MATERIALS.map((mat) => (
                          <SelectItem key={mat} value={mat}>
                            {mat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Acabamento</Label>
                    <Select value={form.finishing} onValueChange={(v) => setForm({ ...form, finishing: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o acabamento" />
                      </SelectTrigger>
                      <SelectContent>
                        {FINISHINGS.map((fin) => (
                          <SelectItem key={fin} value={fin}>
                            {fin}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {isDimensionalType && (
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Largura Padrão (cm)</Label>
                      <Input
                        type="number"
                        placeholder="Ex: 100"
                        value={form.width_cm}
                        onChange={(e) => setForm({ ...form, width_cm: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Altura Padrão (cm)</Label>
                      <Input
                        type="number"
                        placeholder="Ex: 50"
                        value={form.height_cm}
                        onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Cores</Label>
                      <Select value={form.colors} onValueChange={(v) => setForm({ ...form, colors: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 cor</SelectItem>
                          <SelectItem value="2">2 cores</SelectItem>
                          <SelectItem value="4">4 cores (CMYK)</SelectItem>
                          <SelectItem value="6">6 cores</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Unidade de Venda</Label>
                    <Select value={form.unit} onValueChange={(v) => setForm({ ...form, unit: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {UNITS.map((unit) => (
                          <SelectItem key={unit.value} value={unit.value}>
                            {unit.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tempo de Produção (horas)</Label>
                    <Input
                      type="number"
                      placeholder="Ex: 24"
                      value={form.production_time_hours}
                      onChange={(e) => setForm({ ...form, production_time_hours: e.target.value })}
                    />
                  </div>
                </div>

                {!form.is_service && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Estoque</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={form.stock_quantity}
                        onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Estoque Mínimo</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={form.min_stock}
                        onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Observações Técnicas</Label>
                  <Textarea
                    placeholder="Informações técnicas, requisitos de arquivo, etc."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    rows={2}
                  />
                </div>
              </TabsContent>

              <TabsContent value="pricing" className="space-y-4 mt-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Preço de Venda *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Custo</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={form.cost}
                      onChange={(e) => setForm({ ...form, cost: e.target.value })}
                    />
                  </div>
                </div>

                {isDimensionalType && (
                  <>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Preço por m²</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Ex: 150.00"
                          value={form.price_per_m2}
                          onChange={(e) => setForm({ ...form, price_per_m2: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Metragem Mínima (m²)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Ex: 0.5"
                          value={form.min_m2}
                          onChange={(e) => setForm({ ...form, min_m2: e.target.value })}
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label>Custo de Setup/Arte</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Custo fixo de preparação"
                    value={form.setup_cost}
                    onChange={(e) => setForm({ ...form, setup_cost: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground">
                    Valor fixo cobrado por preparação de arte ou setup de máquina
                  </p>
                </div>

                {form.price && form.cost && (
                  <div className="bg-accent/50 rounded-lg p-4">
                    <p className="text-sm font-medium mb-2">Resumo de Margem</p>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Custo</p>
                        <p className="font-semibold">R$ {parseFloat(form.cost || "0").toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Preço</p>
                        <p className="font-semibold">R$ {parseFloat(form.price || "0").toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Margem</p>
                        <p className="font-semibold text-whatsapp">
                          {(((parseFloat(form.price) - parseFloat(form.cost)) / parseFloat(form.price)) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            <div className="flex gap-2 pt-4 border-t">
              <Button variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button className="flex-1" onClick={handleSubmit} disabled={isCreating || !form.name.trim()}>
                {isCreating ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Products;
