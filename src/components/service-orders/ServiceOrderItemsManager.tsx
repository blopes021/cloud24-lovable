import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Package } from "lucide-react";
import { useServiceOrderItems, ServiceOrderItem } from "@/hooks/useServiceOrderItems";
import { useProducts, Product } from "@/hooks/useProducts";

interface ServiceOrderItemsManagerProps {
  orderId: string;
  onTotalChange?: (total: number) => void;
}

export function ServiceOrderItemsManager({ orderId, onTotalChange }: ServiceOrderItemsManagerProps) {
  const { items, isLoading, addItem, removeItem, fetchItems, getTotalCost } = useServiceOrderItems(orderId);
  const { products } = useProducts();
  
  const [newItem, setNewItem] = useState({
    product_id: "",
    description: "",
    quantity: "1",
    unit_price: "",
  });

  useEffect(() => {
    if (orderId) {
      fetchItems();
    }
  }, [orderId, fetchItems]);

  useEffect(() => {
    onTotalChange?.(getTotalCost());
  }, [items, getTotalCost, onTotalChange]);

  const handleProductSelect = (productId: string) => {
    if (productId === "custom") {
      setNewItem({
        product_id: "",
        description: "",
        quantity: "1",
        unit_price: "",
      });
      return;
    }

    const product = products.find((p) => p.id === productId);
    if (product) {
      setNewItem({
        product_id: product.id,
        description: product.name,
        quantity: "1",
        unit_price: product.price.toString(),
      });
    }
  };

  const handleAddItem = async () => {
    if (!newItem.description || !newItem.unit_price) return;

    await addItem({
      description: newItem.description,
      quantity: parseFloat(newItem.quantity) || 1,
      unit_price: parseFloat(newItem.unit_price) || 0,
      product_id: newItem.product_id || undefined,
    });

    setNewItem({
      product_id: "",
      description: "",
      quantity: "1",
      unit_price: "",
    });
  };

  const handleRemoveItem = async (itemId: string) => {
    await removeItem(itemId);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Package className="w-5 h-5 text-muted-foreground" />
        <h3 className="font-semibold">Itens / Produtos</h3>
      </div>

      {/* Add Item Form */}
      <div className="grid gap-3 p-4 bg-muted/50 rounded-lg">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Produto</Label>
            <Select value={newItem.product_id || "custom"} onValueChange={handleProductSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione ou digite" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="custom">Item personalizado</SelectItem>
                {products.filter(p => p.is_active).map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name} - {formatCurrency(product.price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Descrição</Label>
            <Input
              placeholder="Descrição do item"
              value={newItem.description}
              onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Quantidade</Label>
            <Input
              type="number"
              min="1"
              step="0.01"
              value={newItem.quantity}
              onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Preço Unit.</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={newItem.unit_price}
              onChange={(e) => setNewItem({ ...newItem, unit_price: e.target.value })}
            />
          </div>
          <div className="flex items-end">
            <Button
              type="button"
              variant="hero"
              size="sm"
              className="w-full"
              onClick={handleAddItem}
              disabled={!newItem.description || !newItem.unit_price}
            >
              <Plus className="w-4 h-4" />
              Adicionar
            </Button>
          </div>
        </div>
      </div>

      {/* Items List */}
      {items.length > 0 && (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Descrição</th>
                <th className="px-3 py-2 text-right font-medium">Qtd</th>
                <th className="px-3 py-2 text-right font-medium">Unit.</th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
                <th className="px-3 py-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-3 py-2">{item.description}</td>
                  <td className="px-3 py-2 text-right">{item.quantity}</td>
                  <td className="px-3 py-2 text-right">{formatCurrency(item.unit_price)}</td>
                  <td className="px-3 py-2 text-right font-medium">{formatCurrency(item.total_price)}</td>
                  <td className="px-3 py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveItem(item.id)}
                      className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-muted/50">
              <tr>
                <td colSpan={3} className="px-3 py-2 text-right font-semibold">
                  Total:
                </td>
                <td className="px-3 py-2 text-right font-bold text-primary">
                  {formatCurrency(getTotalCost())}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {items.length === 0 && !isLoading && (
        <p className="text-sm text-muted-foreground text-center py-4">
          Nenhum item adicionado. Selecione um produto ou adicione um item personalizado.
        </p>
      )}
    </div>
  );
}
