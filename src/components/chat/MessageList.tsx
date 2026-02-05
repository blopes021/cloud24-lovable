import { useRef, useEffect } from "react";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Bot, User, Reply, Smile, MoreHorizontal, Image, FileText, Video, Music } from "lucide-react";
import type { Message, MessageReaction } from "@/hooks/useTickets";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  onReply?: (message: Message) => void;
  onReact?: (messageId: string, reaction: string) => void;
}

export function MessageList({ messages, isLoading, onReply, onReact }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const commonEmojis = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

  const renderMedia = (message: Message) => {
    if (!message.media_url) return null;
    
    switch (message.media_type) {
      case "image":
        return (
          <img 
            src={message.media_url} 
            alt="Imagem" 
            className="max-w-[200px] rounded-lg mb-2 cursor-pointer hover:opacity-90"
            onClick={() => window.open(message.media_url!, "_blank")}
          />
        );
      case "video":
        return (
          <video 
            src={message.media_url} 
            controls 
            className="max-w-[200px] rounded-lg mb-2"
          />
        );
      case "audio":
        return (
          <audio src={message.media_url} controls className="mb-2" />
        );
      default:
        return (
          <a 
            href={message.media_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-primary hover:underline mb-2"
          >
            <FileText className="h-4 w-4" />
            <span className="text-sm">Ver documento</span>
          </a>
        );
    }
  };

  const renderReactions = (reactions?: MessageReaction[]) => {
    if (!reactions || reactions.length === 0) return null;
    
    const grouped = reactions.reduce((acc, r) => {
      acc[r.reaction] = (acc[r.reaction] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return (
      <div className="flex gap-1 mt-1">
        {Object.entries(grouped).map(([emoji, count]) => (
          <span 
            key={emoji} 
            className="bg-muted px-1.5 py-0.5 rounded-full text-xs flex items-center gap-1"
          >
            {emoji} {count > 1 && count}
          </span>
        ))}
      </div>
    );
  };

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
            } group`}
            onMouseEnter={() => setHoveredMessageId(message.id)}
            onMouseLeave={() => setHoveredMessageId(null)}
          >
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback
                className={`text-xs ${
                  message.sender_type === "contact"
                    ? "bg-accent"
                    : message.sender_type === "bot"
                    ? "bg-primary/10 text-primary"
                    : "bg-primary text-primary-foreground"
                }`}
              >
                {message.sender_type === "bot" ? (
                  <Bot className="h-4 w-4" />
                ) : message.sender_type === "contact" ? (
                  message.sender_name?.charAt(0).toUpperCase() || <User className="h-4 w-4" />
                ) : (
                  message.sender_name?.charAt(0).toUpperCase() || "A"
                )}
              </AvatarFallback>
            </Avatar>
            <div className={`max-w-[70%] relative ${message.is_from_me ? "items-end" : "items-start"}`}>
              {/* Reply reference */}
              {message.reply_to && (
                <div className={`text-xs mb-1 p-2 rounded-lg bg-muted/50 border-l-2 border-primary ${message.is_from_me ? "text-right" : ""}`}>
                  <span className="font-medium">{message.reply_to.sender_name}</span>
                  <p className="text-muted-foreground truncate">{message.reply_to.content}</p>
                </div>
              )}
              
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
                {renderMedia(message)}
                <p className="text-sm whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              </div>
              
              {renderReactions(message.reactions)}
              
              <p
                className={`text-xs text-muted-foreground mt-1 ${
                  message.is_from_me ? "text-right" : "text-left"
                }`}
              >
                {format(new Date(message.created_at), "HH:mm", { locale: ptBR })}
              </p>
              
              {/* Action buttons on hover */}
              {hoveredMessageId === message.id && (onReply || onReact) && (
                <div className={`absolute top-0 ${message.is_from_me ? "left-0 -translate-x-full" : "right-0 translate-x-full"} flex items-center gap-1 px-2`}>
                  {onReact && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <Smile className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-2" side="top">
                        <div className="flex gap-1">
                          {commonEmojis.map((emoji) => (
                            <button
                              key={emoji}
                              className="text-lg hover:bg-muted p-1 rounded"
                              onClick={() => onReact(message.id, emoji)}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                  {onReply && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7"
                      onClick={() => onReply(message)}
                    >
                      <Reply className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
