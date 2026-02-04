import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Key, Save } from "lucide-react";
import { useCompanySettings } from "@/hooks/useCompanySettings";

export function CompanySettings() {
  const { company, isUpdating, updateCompany } = useCompanySettings();
  const [name, setName] = useState("");
  const [openrouterKey, setOpenrouterKey] = useState("");

  useEffect(() => {
    if (company) {
      setName(company.name || "");
      setOpenrouterKey(company.openrouter_api_key || "");
    }
  }, [company]);

  const handleSave = async () => {
    await updateCompany({
      name,
      openrouter_api_key: openrouterKey || null,
    });
  };

  const getPlanLabel = (plan?: string) => {
    switch (plan) {
      case "starter":
        return "Starter";
      case "pro":
        return "Professional";
      case "enterprise":
        return "Enterprise";
      default:
        return "Starter";
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Informações da Empresa
          </CardTitle>
          <CardDescription>
            Configure as informações básicas da sua empresa
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company-name">Nome da Empresa</Label>
              <Input
                id="company-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome da empresa"
              />
            </div>
            <div className="space-y-2">
              <Label>Identificador (Slug)</Label>
              <Input
                value={company?.slug || ""}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                O identificador não pode ser alterado
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Plano Atual</Label>
              <div className="flex items-center gap-2 h-10 px-3 rounded-md border bg-muted">
                <span className="font-medium">{getPlanLabel(company?.plan)}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Limite de Instâncias</Label>
              <div className="flex items-center gap-2 h-10 px-3 rounded-md border bg-muted">
                <span className="font-medium">{company?.max_instances || 1}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            Integrações
          </CardTitle>
          <CardDescription>
            Configure chaves de API para integrações externas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="openrouter-key">Chave OpenRouter (Opcional)</Label>
            <Input
              id="openrouter-key"
              type="password"
              value={openrouterKey}
              onChange={(e) => setOpenrouterKey(e.target.value)}
              placeholder="sk-or-..."
            />
            <p className="text-xs text-muted-foreground">
              Sua chave pessoal do OpenRouter para usar modelos de IA avançados.
              Se não informada, o sistema usará os modelos padrão.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isUpdating}>
          <Save className="w-4 h-4 mr-2" />
          {isUpdating ? "Salvando..." : "Salvar Alterações"}
        </Button>
      </div>
    </div>
  );
}
