import { useState } from "react";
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
  CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const AIAgent = () => {
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<"success" | "error" | null>(null);
  const { toast } = useToast();

  const [config, setConfig] = useState({
    model: "openai/gpt-4-turbo",
    systemPrompt: `Você é um assistente virtual amigável e profissional. Seu objetivo é ajudar os clientes com suas dúvidas de forma clara e objetiva.

Regras:
- Seja sempre educado e prestativo
- Responda de forma concisa
- Se não souber a resposta, encaminhe para um atendente humano
- Nunca compartilhe informações confidenciais`,
    maxTokens: 500,
    temperature: 0.7,
  });

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: "Configurações salvas!",
        description: "O agente de IA foi atualizado com sucesso.",
      });
    }, 1000);
  };

  const handleTestConnection = () => {
    if (!apiKey) {
      toast({
        title: "API Key necessária",
        description: "Insira sua chave da API do OpenRouter.",
        variant: "destructive",
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    setTimeout(() => {
      setIsTesting(false);
      setTestResult("success");
      toast({
        title: "Conexão bem-sucedida!",
        description: "Sua API do OpenRouter está funcionando.",
      });
    }, 2000);
  };

  const models = [
    { value: "openai/gpt-4-turbo", label: "GPT-4 Turbo" },
    { value: "openai/gpt-3.5-turbo", label: "GPT-3.5 Turbo" },
    { value: "anthropic/claude-3-opus", label: "Claude 3 Opus" },
    { value: "anthropic/claude-3-sonnet", label: "Claude 3 Sonnet" },
    { value: "google/gemini-pro", label: "Gemini Pro" },
  ];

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
                  {showApiKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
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
                variant="outline" 
                onClick={handleTestConnection}
                disabled={isTesting || !apiKey}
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
                  <span className="text-sm font-medium">Falha na conexão</span>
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
              <Label htmlFor="agent-enabled" className="text-sm">Ativar Agente</Label>
              <Switch
                id="agent-enabled"
                checked={isEnabled}
                onCheckedChange={setIsEnabled}
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="model">Modelo de IA</Label>
              <select
                id="model"
                value={config.model}
                onChange={(e) => setConfig({ ...config, model: e.target.value })}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
              >
                {models.map((model) => (
                  <option key={model.value} value={model.value}>
                    {model.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="system-prompt">Prompt do Sistema</Label>
              <Textarea
                id="system-prompt"
                value={config.systemPrompt}
                onChange={(e) => setConfig({ ...config, systemPrompt: e.target.value })}
                rows={8}
                className="resize-none"
                placeholder="Defina a personalidade e comportamento do seu agente..."
              />
              <p className="text-xs text-muted-foreground">
                Este prompt define como o agente vai se comportar e responder.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="max-tokens">Máximo de Tokens</Label>
                <Input
                  id="max-tokens"
                  type="number"
                  value={config.maxTokens}
                  onChange={(e) => setConfig({ ...config, maxTokens: parseInt(e.target.value) })}
                  min={100}
                  max={4000}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="temperature">Temperatura ({config.temperature})</Label>
                <input
                  id="temperature"
                  type="range"
                  value={config.temperature}
                  onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
                  min={0}
                  max={1}
                  step={0.1}
                  className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                />
                <p className="text-xs text-muted-foreground">
                  Valores mais altos = respostas mais criativas
                </p>
              </div>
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

          <div className="bg-muted/50 rounded-xl p-4 min-h-[200px] mb-4">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-medium">U</span>
              </div>
              <div className="bg-background rounded-lg rounded-tl-none px-4 py-2">
                <p className="text-sm">Olá, gostaria de saber sobre os produtos.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 justify-end">
              <div className="bg-primary text-primary-foreground rounded-lg rounded-tr-none px-4 py-2 max-w-[80%]">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-3 h-3" />
                  <span className="text-xs opacity-80">Agente IA</span>
                </div>
                <p className="text-sm">
                  Olá! Fico feliz em ajudar. Temos diversos produtos disponíveis. 
                  Qual categoria você tem interesse? Posso apresentar nossas opções.
                </p>
              </div>
              <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-primary-foreground" />
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Input placeholder="Digite uma mensagem de teste..." className="flex-1" />
            <Button variant="hero">Enviar</Button>
          </div>
        </motion.div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button variant="hero" size="lg" onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4" />
            {isSaving ? "Salvando..." : "Salvar Configurações"}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AIAgent;
