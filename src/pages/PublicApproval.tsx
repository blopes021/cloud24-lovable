import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  FileImage,
  CheckCircle,
  XCircle,
  Loader2,
  Download,
  MessageSquare,
  Send,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface ApprovalData {
  id: string;
  title: string;
  description: string | null;
  status: "pending" | "approved" | "revision_requested";
  approved_at: string | null;
  approved_by_name: string | null;
  expires_at: string | null;
  created_at: string;
  files: Array<{
    id: string;
    file_name: string;
    file_url: string;
    file_type: string | null;
    version: number;
  }>;
  comments: Array<{
    id: string;
    author_name: string;
    content: string;
    is_internal: boolean;
    created_at: string;
  }>;
  company: {
    name: string;
  };
  contact: {
    name: string;
    email: string | null;
  } | null;
}

const PublicApproval = () => {
  const { token } = useParams<{ token: string }>();
  const { toast } = useToast();
  const [approval, setApproval] = useState<ApprovalData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [expired, setExpired] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    comment: "",
  });

  useEffect(() => {
    fetchApproval();
  }, [token]);

  const fetchApproval = async () => {
    if (!token) return;

    setIsLoading(true);
    
    // Use direct query without auth for public access
    const { data, error } = await supabase
      .from("layout_approvals")
      .select(`
        id,
        title,
        description,
        status,
        approved_at,
        approved_by_name,
        expires_at,
        created_at,
        company:companies(name),
        contact:contacts(name, email),
        files:layout_files(id, file_name, file_url, file_type, version),
        comments:layout_comments(id, author_name, content, is_internal, created_at)
      `)
      .eq("access_token", token)
      .single();

    if (error || !data) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    // Check expiration
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      setExpired(true);
    }

    // Filter out internal comments for public view
    const publicData = {
      ...data,
      comments: data.comments?.filter((c: any) => !c.is_internal) || [],
    };

    setApproval(publicData as unknown as ApprovalData);
    
    // Pre-fill contact info if available
    if (data.contact) {
      setForm((prev) => ({
        ...prev,
        name: data.contact.name || "",
        email: data.contact.email || "",
      }));
    }
    
    setIsLoading(false);
  };

  const handleApprove = async () => {
    if (!approval || !form.name.trim()) {
      toast({
        title: "Preencha seu nome",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase
      .from("layout_approvals")
      .update({
        status: "approved",
        approved_at: new Date().toISOString(),
        approved_by_name: form.name,
        approved_by_email: form.email,
        updated_at: new Date().toISOString(),
      })
      .eq("access_token", token);

    if (error) {
      toast({
        title: "Erro ao aprovar",
        description: error.message,
        variant: "destructive",
      });
    } else {
      // Add approval comment
      if (form.comment.trim()) {
        await supabase.from("layout_comments").insert({
          approval_id: approval.id,
          author_name: form.name,
          author_email: form.email,
          content: form.comment,
          is_internal: false,
        });
      }

      toast({ title: "Layout aprovado com sucesso!" });
      await fetchApproval();
    }

    setIsSubmitting(false);
  };

  const handleRequestRevision = async () => {
    if (!approval || !form.name.trim() || !form.comment.trim()) {
      toast({
        title: "Preencha seu nome e descreva as alterações",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase
      .from("layout_approvals")
      .update({
        status: "revision_requested",
        revision_requested_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("access_token", token);

    if (error) {
      toast({
        title: "Erro ao solicitar revisão",
        description: error.message,
        variant: "destructive",
      });
    } else {
      // Add revision comment
      await supabase.from("layout_comments").insert({
        approval_id: approval.id,
        author_name: form.name,
        author_email: form.email,
        content: `Solicitação de revisão: ${form.comment}`,
        is_internal: false,
      });

      toast({ title: "Revisão solicitada!" });
      setForm((prev) => ({ ...prev, comment: "" }));
      await fetchApproval();
    }

    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <AlertTriangle className="w-12 h-12 mx-auto text-destructive mb-4" />
            <CardTitle>Link inválido</CardTitle>
            <CardDescription>
              Este link de aprovação não existe ou foi removido.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (expired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <Clock className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
            <CardTitle>Link expirado</CardTitle>
            <CardDescription>
              Este link de aprovação expirou. Entre em contato com a empresa para um novo link.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!approval) return null;

  const isAlreadyResponded = approval.status !== "pending";

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">{approval.title}</h1>
          <p className="text-muted-foreground">
            Aprovação de layout - {approval.company?.name}
          </p>
          {approval.status !== "pending" && (
            <div className="mt-4">
              {approval.status === "approved" ? (
                <Badge className="bg-green-500 text-lg px-4 py-2">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Aprovado
                </Badge>
              ) : (
                <Badge variant="destructive" className="text-lg px-4 py-2">
                  <XCircle className="w-4 h-4 mr-2" />
                  Revisão Solicitada
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Description */}
        {approval.description && (
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">{approval.description}</p>
            </CardContent>
          </Card>
        )}

        {/* Files */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileImage className="w-5 h-5" />
              Arquivos para Aprovação
            </CardTitle>
          </CardHeader>
          <CardContent>
            {approval.files && approval.files.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {approval.files.map((file) => (
                  <div
                    key={file.id}
                    className="border rounded-xl overflow-hidden"
                  >
                    {file.file_type?.startsWith("image/") ? (
                      <img
                        src={file.file_url}
                        alt={file.file_name}
                        className="w-full h-48 object-cover"
                      />
                    ) : (
                      <div className="h-48 flex items-center justify-center bg-accent">
                        <FileImage className="w-16 h-16 text-muted-foreground" />
                      </div>
                    )}
                    <div className="p-3 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm truncate">{file.file_name}</p>
                        <p className="text-xs text-muted-foreground">Versão {file.version}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(file.file_url, "_blank")}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                Nenhum arquivo anexado
              </p>
            )}
          </CardContent>
        </Card>

        {/* Comments */}
        {approval.comments && approval.comments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Comentários
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {approval.comments.map((comment) => (
                <div key={comment.id} className="p-3 rounded-lg bg-accent border">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{comment.author_name}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(comment.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  <p className="text-sm">{comment.content}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Approval Form */}
        {!isAlreadyResponded && (
          <Card>
            <CardHeader>
              <CardTitle>Sua Resposta</CardTitle>
              <CardDescription>
                Revise os arquivos acima e escolha uma opção
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Seu Nome *</Label>
                  <Input
                    placeholder="Nome completo"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Seu E-mail</Label>
                  <Input
                    type="email"
                    placeholder="email@exemplo.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Comentário / Alterações Necessárias</Label>
                <Textarea
                  placeholder="Descreva aqui qualquer observação ou alteração necessária..."
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleRequestRevision}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <XCircle className="w-4 h-4 mr-2" />
                  )}
                  Solicitar Revisão
                </Button>
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={handleApprove}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4 mr-2" />
                  )}
                  Aprovar Layout
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Already responded info */}
        {isAlreadyResponded && (
          <Card>
            <CardContent className="pt-6 text-center">
              {approval.status === "approved" ? (
                <div>
                  <CheckCircle className="w-12 h-12 mx-auto text-green-500 mb-3" />
                  <p className="font-medium">Layout aprovado por {approval.approved_by_name}</p>
                  <p className="text-sm text-muted-foreground">
                    em {new Date(approval.approved_at!).toLocaleString("pt-BR")}
                  </p>
                </div>
              ) : (
                <div>
                  <XCircle className="w-12 h-12 mx-auto text-destructive mb-3" />
                  <p className="font-medium">Revisão solicitada</p>
                  <p className="text-sm text-muted-foreground">
                    Aguardando nova versão
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PublicApproval;
