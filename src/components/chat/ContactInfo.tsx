import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Mail,
  Phone,
  MapPin,
  FileText,
  ShoppingBag,
  Wrench,
  X,
} from "lucide-react";
import type { Ticket } from "@/hooks/useTickets";

interface ContactInfoProps {
  ticket: Ticket;
  onClose: () => void;
}

export function ContactInfo({ ticket, onClose }: ContactInfoProps) {
  const contact = ticket.contact;

  return (
    <div className="w-80 border-l border-border flex flex-col bg-card h-full">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold">Informações</h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Contact Avatar & Name */}
          <div className="flex flex-col items-center text-center">
            <Avatar className="h-20 w-20 mb-3">
              {contact?.profile_picture_url && (
                <AvatarImage 
                  src={contact.profile_picture_url} 
                  alt={contact?.name || "Contato"} 
                />
              )}
              <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                {contact?.name?.charAt(0).toUpperCase() || "#"}
              </AvatarFallback>
            </Avatar>
            <h4 className="font-semibold text-lg">
              {contact?.name || `Ticket #${ticket.ticket_number}`}
            </h4>
            <Badge variant="outline" className="mt-1">
              #{ticket.ticket_number}
            </Badge>
          </div>

          <Separator />

          {/* Contact Info */}
          <div className="space-y-3">
            <h5 className="font-medium text-sm text-muted-foreground">Contato</h5>
            {contact?.whatsapp && (
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{contact.whatsapp}</span>
              </div>
            )}
            {contact?.phone && contact.phone !== contact.whatsapp && (
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{contact.phone}</span>
              </div>
            )}
            {contact?.email && (
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{contact.email}</span>
              </div>
            )}
          </div>

          <Separator />

          {/* Tags */}
          <div className="space-y-3">
            <h5 className="font-medium text-sm text-muted-foreground">Tags</h5>
            <div className="flex flex-wrap gap-2">
              {ticket.tags && ticket.tags.length > 0 ? (
                ticket.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary">
                    {tag}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma tag</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Quick Actions */}
          <div className="space-y-3">
            <h5 className="font-medium text-sm text-muted-foreground">Ações Rápidas</h5>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" className="w-full" disabled>
                <ShoppingBag className="h-4 w-4 mr-1" />
                Orçamento
              </Button>
              <Button variant="outline" size="sm" className="w-full" disabled>
                <Wrench className="h-4 w-4 mr-1" />
                Nova OS
              </Button>
              <Button variant="outline" size="sm" className="w-full col-span-2" disabled>
                <FileText className="h-4 w-4 mr-1" />
                Ver Histórico Completo
              </Button>
            </div>
          </div>

          <Separator />

          {/* Ticket Info */}
          <div className="space-y-3">
            <h5 className="font-medium text-sm text-muted-foreground">
              Informações do Ticket
            </h5>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Criado em</span>
                <span>
                  {new Date(ticket.created_at).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fila</span>
                <span>{ticket.queue?.name || "Sem fila"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Atendente</span>
                <span>{ticket.assigned_to ? "Atribuído" : "Não atribuído"}</span>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
