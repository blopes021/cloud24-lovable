import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Users,
  MessageCircle,
  Smartphone,
  Bot,
  Settings,
  Package,
  DollarSign,
  FileText,
  Wrench,
  Check,
  X,
} from "lucide-react";

interface Permission {
  name: string;
  icon: React.ElementType;
  admin: boolean;
  member: boolean;
}

const permissions: Permission[] = [
  { name: "Atendimento (Chat)", icon: MessageCircle, admin: true, member: true },
  { name: "Gerenciar Contatos", icon: Users, admin: true, member: true },
  { name: "Produtos e Serviços", icon: Package, admin: true, member: true },
  { name: "Ordens de Serviço", icon: Wrench, admin: true, member: true },
  { name: "Orçamentos", icon: FileText, admin: true, member: true },
  { name: "Financeiro (Visualizar)", icon: DollarSign, admin: true, member: true },
  { name: "Financeiro (Gerenciar)", icon: DollarSign, admin: true, member: false },
  { name: "Instâncias WhatsApp", icon: Smartphone, admin: true, member: false },
  { name: "Agentes de IA", icon: Bot, admin: true, member: false },
  { name: "Configurações da Empresa", icon: Settings, admin: true, member: false },
  { name: "Gerenciar Usuários", icon: Users, admin: true, member: false },
  { name: "Alterar Permissões", icon: Shield, admin: true, member: false },
];

export function PermissionsInfo() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Matriz de Permissões
          </CardTitle>
          <CardDescription>
            Veja o que cada nível de acesso pode fazer no sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Funcionalidade</th>
                  <th className="text-center py-3 px-4 font-medium">
                    <div className="flex items-center justify-center gap-2">
                      <Shield className="w-4 h-4 text-primary" />
                      Admin
                    </div>
                  </th>
                  <th className="text-center py-3 px-4 font-medium">
                    <div className="flex items-center justify-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      Membro
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {permissions.map((permission, index) => (
                  <tr
                    key={permission.name}
                    className={index % 2 === 0 ? "bg-muted/30" : ""}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <permission.icon className="w-4 h-4 text-muted-foreground" />
                        <span>{permission.name}</span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4">
                      {permission.admin ? (
                        <Check className="w-5 h-5 text-primary mx-auto" />
                      ) : (
                        <X className="w-5 h-5 text-destructive mx-auto" />
                      )}
                    </td>
                    <td className="text-center py-3 px-4">
                      {permission.member ? (
                        <Check className="w-5 h-5 text-primary mx-auto" />
                      ) : (
                        <X className="w-5 h-5 text-destructive mx-auto" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="bg-primary">
                <Shield className="w-3 h-3 mr-1" />
                Administrador
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Acesso total a todas as funcionalidades</li>
              <li>• Pode adicionar e remover usuários</li>
              <li>• Pode alterar configurações da empresa</li>
              <li>• Pode gerenciar instâncias WhatsApp</li>
              <li>• Pode configurar agentes de IA</li>
              <li>• Pode alterar plano de assinatura</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                <Users className="w-3 h-3 mr-1" />
                Membro
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Pode usar o chat de atendimento</li>
              <li>• Pode gerenciar contatos e cadastros</li>
              <li>• Pode criar e editar ordens de serviço</li>
              <li>• Pode criar e editar orçamentos</li>
              <li>• Pode visualizar relatórios financeiros</li>
              <li>• Não pode alterar configurações do sistema</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
