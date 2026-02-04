import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Ticket } from "@/hooks/useTickets";

interface TicketListProps {
  tickets: Ticket[];
  selectedTicketId: string | null;
  onSelectTicket: (ticket: Ticket) => void;
  isLoading: boolean;
}

const statusColors: Record<string, string> = {
  open: "bg-green-500",
  pending: "bg-yellow-500",
  resolved: "bg-blue-500",
  closed: "bg-gray-500",
};

const statusLabels: Record<string, string> = {
  open: "Aberto",
  pending: "Aguardando",
  resolved: "Resolvido",
  closed: "Fechado",
};

export function TicketList({
  tickets,
  selectedTicketId,
  onSelectTicket,
  isLoading,
}: TicketListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
        <p className="text-sm">Nenhum ticket encontrado</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-1 p-2">
        {tickets.map((ticket) => (
          <button
            key={ticket.id}
            onClick={() => onSelectTicket(ticket)}
            className={`w-full text-left p-3 rounded-lg transition-all ${
              selectedTicketId === ticket.id
                ? "bg-primary/10 border border-primary/20"
                : "hover:bg-accent"
            }`}
          >
            <div className="flex items-start gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                  {ticket.contact?.name?.charAt(0).toUpperCase() || "#"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm truncate">
                    {ticket.contact?.name || `Ticket #${ticket.ticket_number}`}
                  </span>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {ticket.last_message_at
                      ? formatDistanceToNow(new Date(ticket.last_message_at), {
                          addSuffix: true,
                          locale: ptBR,
                        })
                      : ""}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {ticket.last_message || "Sem mensagens"}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className={`w-2 h-2 rounded-full ${statusColors[ticket.status]}`} />
                  <span className="text-xs text-muted-foreground">
                    {statusLabels[ticket.status]}
                  </span>
                  {ticket.queue && (
                    <Badge
                      variant="outline"
                      className="text-xs py-0 h-5"
                      style={{ borderColor: ticket.queue.color || undefined }}
                    >
                      {ticket.queue.name}
                    </Badge>
                  )}
                  {ticket.unread_count > 0 && (
                    <Badge className="bg-primary text-primary-foreground text-xs py-0 h-5">
                      {ticket.unread_count}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </ScrollArea>
  );
}
