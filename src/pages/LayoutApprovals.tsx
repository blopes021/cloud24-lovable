import { useState, useRef } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  FileImage,
  Copy,
  ExternalLink,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  Trash2,
  Upload,
  Eye,
  Send,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLayoutApprovals, LayoutApproval } from "@/hooks/useLayoutApprovals";
import { useContacts } from "@/hooks/useContacts";
import { useWhatsAppInstances } from "@/hooks/useWhatsAppInstances";
import { useToast } from "@/hooks/use-toast";

const LayoutApprovals = () => {
  const { approvals, isLoading, createApproval, deleteApproval, getApprovalUrl, sendApprovalViaWhatsApp } = useLayoutApprovals();
  const { contacts } = useContacts();
  const { instances } = useWhatsAppInstances();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [whatsAppDialogOpen, setWhatsAppDialogOpen] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<LayoutApproval | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "revision_requested">("all");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [selectedInstanceId, setSelectedInstanceId] = useState("");
  const [whatsAppPhone, setWhatsAppPhone] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    contact_id: "",
    expires_at: "",
  });

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      contact_id: "",
      expires_at: "",
    });
    setSelectedFiles([]);
  };

  const handleCreate = async () => {
    if (!form.title.trim()) return;

    await createApproval(
      {
        title: form.title,
        description: form.description,
        contact_id: form.contact_id || null,
        expires_at: form.expires_at || null,
      },
      selectedFiles
    );

    setDialogOpen(false);
    resetForm();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const handleCopyLink = (token: string) => {
    navigator.clipboard.writeText(getApprovalUrl(token));
    toast({ title: "Link copiado!" });
  };

  const handleOpenDetails = (approval: LayoutApproval) => {
    setSelectedApproval(approval);
    setDetailsOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta aprovação?")) {
      await deleteApproval(id);
    }
  };

  const filteredApprovals = approvals.filter((a) => {
    if (filter === "all") return true;
    return a.status === filter;
  });

  const stats = {
    total: approvals.length,
    pending: approvals.filter((a) => a.status === "pending").length,
    approved: approvals.filter((a) => a.status === "approved").length,
    revision: approvals.filter((a) => a.status === "revision_requested").length,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" /> Aprovado</Badge>;
      case "revision_requested":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Revisão</Badge>;
      default:
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" /> Pendente</Badge>;
    }
  };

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
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Aprovação de Layouts</h1>
            <p className="text-muted-foreground">
              Envie layouts para aprovação do cliente via link
            </p>
          </div>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Nova Aprovação
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="cursor-pointer hover:bg-accent/50" onClick={() => setFilter("all")}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total</CardTitle>
              <FileImage className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:bg-accent/50" onClick={() => setFilter("pending")}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
              <Clock className="w-4 h-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:bg-accent/50" onClick={() => setFilter("approved")}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aprovados</CardTitle>
              <CheckCircle className="w-4 h-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approved}</div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:bg-accent/50" onClick={() => setFilter("revision_requested")}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revisão</CardTitle>
              <XCircle className="w-4 h-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.revision}</div>
            </CardContent>
          </Card>
        </div>

        {/* Approvals List */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredApprovals.map((approval, index) => (
            <motion.div
              key={approval.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card rounded-xl border border-border p-4 hover:shadow-card-hover transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-medium line-clamp-1">{approval.title}</h3>
                  {approval.contact && (
                    <p className="text-sm text-muted-foreground">{approval.contact.name}</p>
                  )}
                </div>
                {getStatusBadge(approval.status)}
              </div>

              {approval.description && (
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {approval.description}
                </p>
              )}

              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                {approval.files && approval.files.length > 0 && (
                  <span className="flex items-center gap-1">
                    <FileImage className="w-3 h-3" />
                    {approval.files.length} arquivo(s)
                  </span>
                )}
                {approval.comments && approval.comments.length > 0 && (
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" />
                    {approval.comments.length} comentário(s)
                  </span>
                )}
              </div>

              <div className="flex gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleCopyLink(approval.access_token)}
                >
                  <Copy className="w-3 h-3 mr-1" />
                  Link
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedApproval(approval);
                    setWhatsAppPhone(approval.contact?.whatsapp || "");
                    setWhatsAppDialogOpen(true);
                  }}
                >
                  <Send className="w-3 h-3" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenDetails(approval)}
                >
                  <Eye className="w-3 h-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleDelete(approval.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>

              <div className="mt-3 pt-3 border-t border-border">
                <span className="text-xs text-muted-foreground">
                  Criado em {new Date(approval.created_at).toLocaleDateString("pt-BR")}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredApprovals.length === 0 && (
          <div className="text-center py-12 bg-card rounded-xl border border-border">
            <FileImage className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhuma aprovação encontrada</p>
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nova Aprovação de Layout</DialogTitle>
            <DialogDescription>
              Crie uma aprovação e compartilhe o link com o cliente
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Título *</Label>
              <Input
                placeholder="Ex: Banner promocional - Verão 2026"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Cliente</Label>
              <Select value={form.contact_id || "none"} onValueChange={(v) => setForm({ ...form, contact_id: v === "none" ? "" : v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum</SelectItem>
                  {contacts.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Data de Expiração</Label>
              <Input
                type="date"
                value={form.expires_at}
                onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                placeholder="Instruções para o cliente..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Arquivos</Label>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4 mr-2" />
                Selecionar Arquivos
              </Button>
              {selectedFiles.length > 0 && (
                <div className="text-sm text-muted-foreground">
                  {selectedFiles.length} arquivo(s) selecionado(s)
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button className="flex-1" onClick={handleCreate}>
              Criar Aprovação
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedApproval?.title}</DialogTitle>
            <DialogDescription>
              Detalhes da aprovação
            </DialogDescription>
          </DialogHeader>

          {selectedApproval && (
            <Tabs defaultValue="files" className="mt-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="files">Arquivos</TabsTrigger>
                <TabsTrigger value="comments">Comentários</TabsTrigger>
              </TabsList>

              <TabsContent value="files" className="space-y-4">
                {selectedApproval.files && selectedApproval.files.length > 0 ? (
                  <div className="grid gap-4 grid-cols-2">
                    {selectedApproval.files.map((file) => (
                      <div
                        key={file.id}
                        className="border rounded-lg p-3 flex items-center gap-3"
                      >
                        <FileImage className="w-8 h-8 text-primary" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{file.file_name}</p>
                          <p className="text-xs text-muted-foreground">
                            Versão {file.version}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(file.file_url, "_blank")}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum arquivo anexado
                  </p>
                )}
              </TabsContent>

              <TabsContent value="comments" className="space-y-4">
                {selectedApproval.comments && selectedApproval.comments.length > 0 ? (
                  <div className="space-y-3">
                    {selectedApproval.comments.map((comment) => (
                      <div
                        key={comment.id}
                        className={`p-3 rounded-lg ${
                          comment.is_internal ? "bg-primary/10 border-primary/20" : "bg-accent"
                        } border`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">
                            {comment.author_name}
                            {comment.is_internal && (
                              <Badge variant="outline" className="ml-2 text-xs">
                                Interno
                              </Badge>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(comment.created_at).toLocaleDateString("pt-BR")}
                          </span>
                        </div>
                        <p className="text-sm">{comment.content}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum comentário
                  </p>
                )}
              </TabsContent>
            </Tabs>
          )}

          <div className="flex gap-2 mt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => selectedApproval && handleCopyLink(selectedApproval.access_token)}
            >
              <Copy className="w-4 h-4 mr-2" />
              Copiar Link
            </Button>
            <Button
              variant="outline"
              onClick={() => selectedApproval && window.open(getApprovalUrl(selectedApproval.access_token), "_blank")}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Abrir
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* WhatsApp Dialog */}
      <Dialog open={whatsAppDialogOpen} onOpenChange={setWhatsAppDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              Enviar via WhatsApp
            </DialogTitle>
            <DialogDescription>
              Envie o link de aprovação diretamente para o cliente
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Instância WhatsApp</Label>
              <Select value={selectedInstanceId} onValueChange={setSelectedInstanceId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma instância" />
                </SelectTrigger>
                <SelectContent>
                  {instances.filter((i) => i.status === "connected").map((instance) => (
                    <SelectItem key={instance.id} value={instance.id}>
                      {instance.name} {instance.phone_number && `(${instance.phone_number})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {instances.filter((i) => i.status === "connected").length === 0 && (
                <p className="text-xs text-destructive">
                  Nenhuma instância conectada. Conecte uma instância em WhatsApp.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Número do Cliente</Label>
              <Input
                placeholder="5511999999999"
                value={whatsAppPhone}
                onChange={(e) => setWhatsAppPhone(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Número com código do país (Ex: 5511999999999)
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setWhatsAppDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              className="flex-1"
              disabled={!selectedInstanceId || !whatsAppPhone || !selectedApproval}
              onClick={async () => {
                if (selectedApproval) {
                  await sendApprovalViaWhatsApp(selectedApproval.id, selectedInstanceId, whatsAppPhone);
                  setWhatsAppDialogOpen(false);
                }
              }}
            >
              <Send className="w-4 h-4 mr-2" />
              Enviar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default LayoutApprovals;
