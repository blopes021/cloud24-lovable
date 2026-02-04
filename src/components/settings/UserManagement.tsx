import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Users, Trash2, Shield, User } from "lucide-react";
import { useCompanyUsers, CompanyUser } from "@/hooks/useCompanyUsers";
import { useAuth } from "@/contexts/AuthContext";

export function UserManagement() {
  const { users, isLoading, updateUserRole, removeUser } = useCompanyUsers();
  const { user: currentUser } = useAuth();
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const handleRoleChange = async (userId: string, newRole: "admin" | "member") => {
    setUpdatingUserId(userId);
    await updateUserRole(userId, newRole);
    setUpdatingUserId(null);
  };

  const handleRemoveUser = async (userId: string) => {
    await removeUser(userId);
  };

  const getInitials = (name: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Usuários da Empresa
          </CardTitle>
          <CardDescription>
            Gerencie os usuários que têm acesso à sua empresa
          </CardDescription>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum usuário encontrado</p>
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  isCurrentUser={user.user_id === currentUser?.id}
                  isUpdating={updatingUserId === user.user_id}
                  onRoleChange={handleRoleChange}
                  onRemove={handleRemoveUser}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Sobre Permissões
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-accent">
            <Shield className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="font-medium">Administrador</p>
              <p className="text-sm text-muted-foreground">
                Acesso total: pode gerenciar usuários, configurações da empresa, 
                instâncias WhatsApp e todas as funcionalidades.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg bg-accent">
            <User className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">Membro</p>
              <p className="text-sm text-muted-foreground">
                Acesso limitado: pode usar o chat de atendimento, gerenciar contatos 
                e visualizar relatórios, mas não pode alterar configurações.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface UserRowProps {
  user: CompanyUser;
  isCurrentUser: boolean;
  isUpdating: boolean;
  onRoleChange: (userId: string, role: "admin" | "member") => void;
  onRemove: (userId: string) => void;
}

function UserRow({ user, isCurrentUser, isUpdating, onRoleChange, onRemove }: UserRowProps) {
  const getInitials = (name: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent/50 transition-colors">
      <div className="flex items-center gap-4">
        <Avatar className="h-10 w-10">
          <AvatarImage src={user.avatar_url || undefined} />
          <AvatarFallback>{getInitials(user.full_name)}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-medium">
            {user.full_name || "Usuário"}
            {isCurrentUser && (
              <span className="ml-2 text-xs text-primary">(você)</span>
            )}
          </p>
          <p className="text-sm text-muted-foreground">
            Desde {new Date(user.created_at).toLocaleDateString("pt-BR")}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Select
          value={user.role}
          onValueChange={(value: "admin" | "member") =>
            onRoleChange(user.user_id, value)
          }
          disabled={isCurrentUser || isUpdating}
        >
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Administrador
              </div>
            </SelectItem>
            <SelectItem value="member">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Membro
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        {!isCurrentUser && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remover usuário</AlertDialogTitle>
                <AlertDialogDescription>
                  Tem certeza que deseja remover {user.full_name || "este usuário"} da empresa? 
                  Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onRemove(user.user_id)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Remover
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}
