import { useRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Bot, User } from "lucide-react";
import type { Message } from "@/hooks/useTickets";

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <p className="text-sm">Nenhuma mensagem ainda</p>
        <p className="text-xs mt-1">Inicie a conversa enviando uma mensagem</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full px-4" ref={scrollRef}>
      <div className="space-y-4 py-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.is_from_me ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback
                className={`text-xs ${
                  message.sender_type === "customer"
                    ? "bg-accent"
                    : message.sender_type === "bot"
                    ? "bg-primary/10 text-primary"
                    : "bg-primary text-primary-foreground"
                }`}
              >
                {message.sender_type === "bot" ? (
                  <Bot className="h-4 w-4" />
                ) : message.sender_type === "customer" ? (
                  message.sender_name?.charAt(0).toUpperCase() || <User className="h-4 w-4" />
                ) : (
                  message.sender_name?.charAt(0).toUpperCase() || "A"
                )}
              </AvatarFallback>
            </Avatar>
            <div
              className={`max-w-[70%] ${
                message.is_from_me ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`rounded-2xl px-4 py-2 ${
                  message.is_from_me
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-accent rounded-bl-md"
                }`}
              >
                {message.sender_name && !message.is_from_me && (
                  <p className="text-xs font-medium mb-1 opacity-70">
                    {message.sender_name}
                  </p>
                )}
                <p className="text-sm whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              </div>
              <p
                className={`text-xs text-muted-foreground mt-1 ${
                  message.is_from_me ? "text-right" : "text-left"
                }`}
              >
                {format(new Date(message.created_at), "HH:mm", { locale: ptBR })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
