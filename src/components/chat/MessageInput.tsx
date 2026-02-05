import { useState, useRef, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Paperclip, Smile, X, Image, FileText } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Message } from "@/hooks/useTickets";

interface MessageInputProps {
  onSend: (message: string, replyToId?: string, mediaUrl?: string, mediaType?: string) => Promise<void>;
  disabled?: boolean;
  replyingTo?: Message | null;
  onCancelReply?: () => void;
}

export function MessageInput({ onSend, disabled, replyingTo, onCancelReply }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [mediaPreview, setMediaPreview] = useState<{ url: string; type: string; file: File } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = async () => {
    if ((!message.trim() && !mediaPreview) || isSending) return;

    setIsSending(true);
    await onSend(
      message, 
      replyingTo?.id, 
      mediaPreview?.url,
      mediaPreview?.type
    );
    setMessage("");
    setMediaPreview(null);
    setIsSending(false);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const url = URL.createObjectURL(file);
    const type = file.type.startsWith("image/") ? "image" : 
                 file.type.startsWith("video/") ? "video" : 
                 file.type.startsWith("audio/") ? "audio" : "document";
    
    setMediaPreview({ url, type, file });
    e.target.value = "";
  };

  const commonEmojis = ["👍", "❤️", "😂", "😮", "😢", "🙏", "👏", "🔥"];

  return (
    <div className="border-t border-border bg-card">
      {/* Reply Preview */}
      {replyingTo && (
        <div className="px-4 pt-3 pb-2 flex items-center gap-2 bg-muted/50 border-b border-border">
          <div className="flex-1 text-sm">
            <span className="text-muted-foreground">Respondendo a </span>
            <span className="font-medium">{replyingTo.sender_name}</span>
            <p className="text-muted-foreground truncate text-xs mt-0.5">
              {replyingTo.content}
            </p>
          </div>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onCancelReply}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      
      {/* Media Preview */}
      {mediaPreview && (
        <div className="px-4 pt-3 pb-2 flex items-center gap-2 bg-muted/50 border-b border-border">
          <div className="relative">
            {mediaPreview.type === "image" ? (
              <img src={mediaPreview.url} alt="Preview" className="h-16 w-16 object-cover rounded-lg" />
            ) : (
              <div className="h-16 w-16 bg-muted rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
          </div>
          <div className="flex-1 text-sm">
            <p className="font-medium">{mediaPreview.file.name}</p>
            <p className="text-muted-foreground text-xs">
              {(mediaPreview.file.size / 1024).toFixed(1)} KB
            </p>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6" 
            onClick={() => setMediaPreview(null)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      
      <div className="p-4">
      <div className="flex items-end gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
          className="hidden"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip className="h-5 w-5" />
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              disabled={disabled}
            >
              <Smile className="h-5 w-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-2" side="top">
            <div className="flex gap-1">
              {commonEmojis.map((emoji) => (
                <button
                  key={emoji}
                  className="text-xl hover:bg-muted p-1 rounded"
                  onClick={() => setMessage((prev) => prev + emoji)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
        <Textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Digite sua mensagem..."
          disabled={disabled || isSending}
          className="min-h-[44px] max-h-[120px] resize-none"
          rows={1}
        />
        <Button
          onClick={handleSend}
          disabled={(!message.trim() && !mediaPreview) || disabled || isSending}
          size="icon"
          className="shrink-0"
        >
          <Send className="h-5 w-5" />
        </Button>
      </div>
      </div>
    </div>
  );
}
