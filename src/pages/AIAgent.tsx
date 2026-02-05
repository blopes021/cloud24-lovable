import { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Bot,
  Key,
  Save,
  TestTube,
  Eye,
  EyeOff,
  MessageSquare,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Send,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useAIAgents, type AIAgent as AIAgentType } from "@/hooks/useAIAgents";
import { supabase } from "@/integrations/supabase/client";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const AIAgent = () => {
  const { company, refreshProfile } = useAuth();
  const { agents, createAgent, updateAgent, sendMessage } = useAIAgents();
  const { toast } = useToast();

  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSavingApiKey, setIsSavingApiKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<"success" | "error" | null>(null);

  const [currentAgent, setCurrentAgent] = useState<AIAgentType | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [config, setConfig] = useState({
    name: "Assistente Virtual",
    model: "openai/gpt-4-turbo",
    systemPrompt: `Você é um assistente virtual amigável e profissional. Seu objetivo é ajudar os clientes com suas dúvidas de forma clara e objetiva.

Regras:
- Seja sempre educado e prestativo
- Responda de forma concisa
- Se não souber a resposta, encaminhe para um atendente humano
- Nunca compartilhe informações confidenciais`,
    isActive: false,
  });

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load existing agent
  useEffect(() => {
    if (agents.length > 0) {
      const agent = agents[0];
      setCurrentAgent(agent);
      setConfig({
        name: agent.name,
        model: agent.model,
        systemPrompt: agent.system_prompt || "",
        isActive: agent.is_active,
      });
    }
  }, [agents]);

  // Load API key status (masked)
  useEffect(() => {
    if (company?.openrouter_api_key) {
      setApiKey("sk-or-v1-••••••••••••••••");
    }
  }, [company]);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSaveApiKey = async () => {
    if (!apiKey || apiKey.includes("••••")) {
      toast({
        title: "API Key necessária",
        description: "Insira uma nova chave de API.",
        variant: "destructive",
      });
      return;
    }

    if (!company) return;

    setIsSavingApiKey(true);

    const { error } = await supabase
      .from("companies")
      .update({ openrouter_api_key: apiKey })
      .eq("id", company.id);

    setIsSavingApiKey(false);

    if (error) {
      toast({
        title: "Erro ao salvar",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    await refreshProfile();
    setApiKey("sk-or-v1-••••••••••••••••");
    toast({
      title: "API Key salva!",
      description: "Sua chave do OpenRouter foi configurada.",
    });
  };

  const handleTestConnection = async () => {
    if (!company?.openrouter_api_key && !apiKey) {
      toast({
        title: "API Key necessária",
        description: "Configure sua chave da API primeiro.",
        variant: "destructive",
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("openrouter-chat", {
        body: {
          messages: [{ role: "user", content: "Olá, teste de conexão!" }],
          model: config.model,
          systemPrompt: "Responda apenas: Conexão OK!",
          companyId: company?.id,
        },
      });

      if (error) throw error;

      setTestResult("success");
      toast({
        title: "Conexão bem-sucedida!",
        description: "Sua API do OpenRouter está funcionando.",
      });
    } catch (error: any) {
      setTestResult("error");
      toast({
        title: "Falha na conexão",
        description: error.message || "Verifique sua API key.",
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveAgent = async () => {
    if (!company) return;

    setIsSaving(true);

    if (currentAgent) {
      await updateAgent(currentAgent.id, {
        name: config.name,
        model: config.model,
        system_prompt: config.systemPrompt,
        is_active: config.isActive,
      });
    } else {
      const { data } = await createAgent(config.name, config.model, config.systemPrompt);
      if (data) {
        setCurrentAgent(data);
      }
    }

    setIsSaving(false);
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || !company) return;

    const userMessage = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsSending(true);

    try {
      const tempAgent: AIAgentType = currentAgent || {
        id: "",
        company_id: company.id,
        instance_id: null,
        name: config.name,
        model: config.model,
        system_prompt: config.systemPrompt,
        is_active: config.isActive,
        created_at: "",
        updated_at: "",
      };

      const { data, error } = await sendMessage(userMessage, tempAgent, chatMessages);

      if (error) throw error;

      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.message },
      ]);
    } catch (error: any) {
      toast({
        title: "Erro ao enviar mensagem",
        description: error.message || "Tente novamente.",
        variant: "destructive",
      });
      // Remove user message on error
      setChatMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsSending(false);
    }
  };

  const models = [
    // Free Models (custo $0)
    { value: "openrouter/free", label: "🆓 Router Gratuito (Auto)", category: "free" },
    { value: "deepseek/deepseek-r1-0528:free", label: "🆓 DeepSeek R1 0528", category: "free" },
    { value: "google/gemini-2.0-flash-exp:free", label: "🆓 Gemini 2.0 Flash", category: "free" },
    { value: "meta-llama/llama-3.3-70b-instruct:free", label: "🆓 Llama 3.3 70B", category: "free" },
    { value: "qwen/qwen3-235b-a22b:free", label: "🆓 Qwen 3 235B", category: "free" },
    { value: "nvidia/nemotron-3-nano-30b-a3b:free", label: "🆓 NVIDIA Nemotron 30B", category: "free" },
    { value: "mistralai/mistral-small-3.1-24b-instruct:free", label: "🆓 Mistral Small 3.1", category: "free" },
    // Premium Models
    { value: "openai/gpt-4o", label: "GPT-4o", category: "premium" },
    { value: "openai/gpt-4-turbo", label: "GPT-4 Turbo", category: "premium" },
    { value: "openai/gpt-3.5-turbo", label: "GPT-3.5 Turbo", category: "premium" },
    { value: "anthropic/claude-3.5-sonnet", label: "Claude 3.5 Sonnet", category: "premium" },
    { value: "anthropic/claude-3-opus", label: "Claude 3 Opus", category: "premium" },
    { value: "anthropic/claude-3-haiku", label: "Claude 3 Haiku", category: "premium" },
    { value: "google/gemini-2.0-flash", label: "Gemini 2.0 Flash", category: "premium" },
    { value: "google/gemini-1.5-pro", label: "Gemini 1.5 Pro", category: "premium" },
    { value: "deepseek/deepseek-chat", label: "DeepSeek Chat", category: "premium" },
    { value: "meta-llama/llama-3.1-405b-instruct", label: "Llama 3.1 405B", category: "premium" },
  ];

  const freeModels = models.filter(m => m.category === "free");
  const premiumModels = models.filter(m => m.category === "premium");

  return (
    <DashboardLayout>
      <div className="max-w-4xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Agente de IA</h1>
          <p className="text-muted-foreground">
            Configure seu assistente virtual com Inteligência Artificial
          </p>
        </div>

        {/* API Key Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border shadow-card p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Key className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold">OpenRouter API Key</h2>
              <p className="text-sm text-muted-foreground">
                Conecte sua conta do OpenRouter para usar IA
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="api-key">Chave da API</Label>
              <div className="relative">
                <Input
                  id="api-key"
                  type={showApiKey ? "text" : "password"}
                  placeholder="sk-or-v1-..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showApiKey ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Obtenha sua chave em{" "}
                <a
                  href="https://openrouter.ai/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  openrouter.ai/keys
                </a>
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Button
                variant="hero"
                onClick={handleSaveApiKey}
                disabled={isSavingApiKey || !apiKey || apiKey.includes("••••")}
              >
                <Save className="w-4 h-4" />
                {isSavingApiKey ? "Salvando..." : "Salvar API Key"}
              </Button>
              <Button
                variant="outline"
                onClick={handleTestConnection}
                disabled={isTesting || (!company?.openrouter_api_key && !apiKey)}
              >
                <TestTube className="w-4 h-4" />
                {isTesting ? "Testando..." : "Testar Conexão"}
              </Button>
              {testResult === "success" && (
                <div className="flex items-center gap-2 text-whatsapp">
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Conexão OK</span>
                </div>
              )}
              {testResult === "error" && (
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Falha</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Agent Configuration */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border shadow-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold">Configuração do Agente</h2>
                <p className="text-sm text-muted-foreground">
                  Personalize o comportamento da IA
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="agent-enabled" className="text-sm">
                Ativar
              </Label>
              <Switch
                id="agent-enabled"
                checked={config.isActive}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, isActive: checked })
                }
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="agent-name">Nome do Agente</Label>
              <Input
                id="agent-name"
                value={config.name}
                onChange={(e) => setConfig({ ...config, name: e.target.value })}
                placeholder="Assistente Virtual"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">Modelo de IA</Label>
              <select
                id="model"
                value={config.model}
                onChange={(e) => setConfig({ ...config, model: e.target.value })}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
              >
                <optgroup label="🆓 Modelos Gratuitos">
                  {freeModels.map((model) => (
                    <option key={model.value} value={model.value}>
                      {model.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="💎 Modelos Premium">
                  {premiumModels.map((model) => (
                    <option key={model.value} value={model.value}>
                      {model.label}
                    </option>
                  ))}
                </optgroup>
              </select>
              <p className="text-xs text-muted-foreground">
                Modelos 🆓 são gratuitos via OpenRouter. Premium requer saldo.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="system-prompt">Prompt do Sistema</Label>
              <Textarea
                id="system-prompt"
                value={config.systemPrompt}
                onChange={(e) =>
                  setConfig({ ...config, systemPrompt: e.target.value })
                }
                rows={8}
                className="resize-none"
                placeholder="Defina a personalidade e comportamento do seu agente..."
              />
              <p className="text-xs text-muted-foreground">
                Este prompt define como o agente vai se comportar e responder.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Test Chat */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border shadow-card p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold">Testar Agente</h2>
              <p className="text-sm text-muted-foreground">
                Simule uma conversa com seu agente
              </p>
            </div>
          </div>

          <div className="bg-muted/50 rounded-xl p-4 min-h-[300px] max-h-[400px] overflow-y-auto mb-4">
            {chatMessages.length === 0 ? (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                <p className="text-sm">Envie uma mensagem para testar o agente</p>
              </div>
            ) : (
              <div className="space-y-4">
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 ${
                      msg.role === "assistant" ? "justify-end" : ""
                    }`}
                  >
                    {msg.role === "user" && (
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-medium">U</span>
                      </div>
                    )}
                    <div
                      className={`rounded-lg px-4 py-2 max-w-[80%] ${
                        msg.role === "user"
                          ? "bg-background rounded-tl-none"
                          : "bg-primary text-primary-foreground rounded-tr-none"
                      }`}
                    >
                      {msg.role === "assistant" && (
                        <div className="flex items-center gap-2 mb-1">
                          <Sparkles className="w-3 h-3" />
                          <span className="text-xs opacity-80">Agente IA</span>
                        </div>
                      )}
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                        <Bot className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                ))}
                {isSending && (
                  <div className="flex items-start gap-3 justify-end">
                    <div className="rounded-lg px-4 py-2 bg-primary text-primary-foreground rounded-tr-none">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-primary-foreground" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Digite uma mensagem de teste..."
              className="flex-1"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendChat();
                }
              }}
              disabled={isSending || !company?.openrouter_api_key}
            />
            <Button
              variant="hero"
              onClick={handleSendChat}
              disabled={isSending || !chatInput.trim() || !company?.openrouter_api_key}
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
          {!company?.openrouter_api_key && (
            <p className="text-xs text-muted-foreground mt-2">
              Configure sua API Key acima para testar o chat.
            </p>
          )}
        </motion.div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            variant="hero"
            size="lg"
            onClick={handleSaveAgent}
            disabled={isSaving}
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Salvando..." : "Salvar Configurações"}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AIAgent;
