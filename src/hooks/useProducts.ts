import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface ProductCategory {
  id: string;
  company_id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  company_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  sku: string | null;
  price: number;
  cost: number | null;
  stock_quantity: number;
  min_stock: number;
  is_service: boolean;
  is_active: boolean;
  product_type: string;
  unit: string;
  width_cm: number | null;
  height_cm: number | null;
  material: string | null;
  finishing: string | null;
  production_time_hours: number | null;
  price_per_m2: number | null;
  min_m2: number | null;
  setup_cost: number | null;
  colors: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  category?: ProductCategory;
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { company } = useAuth();
  const { toast } = useToast();

  const fetchProducts = async () => {
    if (!company) return;
    
    setIsLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*, category:product_categories(*)")
      .eq("company_id", company.id)
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching products:", error);
      toast({
        title: "Erro ao carregar produtos",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setProducts(data || []);
    }
    setIsLoading(false);
  };

  const fetchCategories = async () => {
    if (!company) return;
    
    const { data, error } = await supabase
      .from("product_categories")
      .select("*")
      .eq("company_id", company.id)
      .order("name", { ascending: true });

    if (!error) {
      setCategories(data || []);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [company]);

  const createProduct = async (product: Omit<Partial<Product>, 'id' | 'company_id' | 'created_at' | 'updated_at' | 'category'> & { name: string }) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data, error } = await supabase
      .from("products")
      .insert({
        name: product.name,
        description: product.description,
        sku: product.sku,
        price: product.price ?? 0,
        cost: product.cost,
        stock_quantity: product.stock_quantity ?? 0,
        min_stock: product.min_stock ?? 0,
        is_service: product.is_service ?? false,
        is_active: product.is_active ?? true,
        category_id: product.category_id,
        company_id: company.id,
        product_type: product.product_type ?? 'simple',
        unit: product.unit ?? 'un',
        width_cm: product.width_cm,
        height_cm: product.height_cm,
        material: product.material,
        finishing: product.finishing,
        production_time_hours: product.production_time_hours,
        price_per_m2: product.price_per_m2,
        min_m2: product.min_m2,
        setup_cost: product.setup_cost,
        colors: product.colors,
        notes: product.notes,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar produto",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({ title: "Produto criado!" });
    await fetchProducts();
    return { error: null, data };
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const { error } = await supabase.from("products").update(updates).eq("id", id);

    if (error) {
      toast({
        title: "Erro ao atualizar",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Produto atualizado!" });
    await fetchProducts();
    return { error: null };
  };

  const deleteProduct = async (id: string) => {
    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      toast({
        title: "Erro ao excluir",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    toast({ title: "Produto removido" });
    await fetchProducts();
    return { error: null };
  };

  const createCategory = async (name: string, description?: string) => {
    if (!company) return { error: new Error("Empresa não encontrada") };

    const { data, error } = await supabase
      .from("product_categories")
      .insert({ company_id: company.id, name, description })
      .select()
      .single();

    if (error) {
      toast({
        title: "Erro ao criar categoria",
        description: error.message,
        variant: "destructive",
      });
      return { error, data: null };
    }

    toast({ title: "Categoria criada!" });
    await fetchCategories();
    return { error: null, data };
  };

  return {
    products,
    categories,
    isLoading,
    createProduct,
    updateProduct,
    deleteProduct,
    createCategory,
    refetch: fetchProducts,
  };
}
