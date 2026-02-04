import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Phone,
  Video,
  MoreVertical,
  User,
  Tag,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import type { Ticket, Queue } from "@/hooks/useTickets";

interface ChatHeaderProps {
  ticket: Ticket;
  queues: Queue[];
  onUpdateStatus: (status: Ticket["status"]) => void;
  onUpdateQueue: (queueId: string | null) => void;
}

const statusLabels: Record<string, string> = {
  open: "Aberto",
  pending: "Aguardando",
  resolved: "Resolvido",
  closed: "Fechado",
};

export function ChatHeader({
  ticket,
  queues,
  onUpdateStatus,
  onUpdateQueue,
}: ChatHeaderProps) {
  return (
    <div className="h-16 border-b border-border px-4 flex items-center justify-between bg-card">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          <AvatarFallback className="bg-primary/10 text-primary">
            {ticket.contact?.name?.charAt(0).toUpperCase() || "#"}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium">
              {ticket.contact?.name || `Ticket #${ticket.ticket_number}`}
            </span>
            <Badge variant="outline" className="text-xs">
              #{ticket.ticket_number}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {ticket.contact?.whatsapp || ticket.contact?.phone || "Sem telefone"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" disabled>
          <Phone className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" disabled>
          <Video className="h-5 w-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem disabled>
              <User className="h-4 w-4 mr-2" />
              Ver Contato
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            
            {/* Status options */}
            <DropdownMenuItem onClick={() => onUpdateStatus("open")}>
              <div className="w-2 h-2 rounded-full bg-green-500 mr-2" />
              Marcar como Aberto
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onUpdateStatus("pending")}>
              <Clock className="h-4 w-4 mr-2 text-yellow-500" />
              Marcar como Aguardando
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onUpdateStatus("resolved")}>
              <CheckCircle className="h-4 w-4 mr-2 text-blue-500" />
              Marcar como Resolvido
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onUpdateStatus("closed")}>
              <XCircle className="h-4 w-4 mr-2 text-gray-500" />
              Fechar Ticket
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            {/* Queue options */}
            <DropdownMenuItem onClick={() => onUpdateQueue(null)}>
              <Tag className="h-4 w-4 mr-2" />
              Remover da Fila
            </DropdownMenuItem>
            {queues.map((queue) => (
              <DropdownMenuItem
                key={queue.id}
                onClick={() => onUpdateQueue(queue.id)}
              >
                <div
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: queue.color || "#6366f1" }}
                />
                Mover para {queue.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
