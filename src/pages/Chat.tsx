import { useState, useCallback } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { TicketSidebar } from "@/components/chat/TicketSidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { MessageList } from "@/components/chat/MessageList";
import { MessageInput } from "@/components/chat/MessageInput";
import { ContactInfo } from "@/components/chat/ContactInfo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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
import { Label } from "@/components/ui/label";
import { MessageSquare, Info } from "lucide-react";
import { useTickets, useMessages, type Ticket } from "@/hooks/useTickets";
import { useContacts } from "@/hooks/useContacts";

const Chat = () => {
  const {
    tickets,
    queues,
    isLoading,
    fetchTickets,
    createTicket,
    updateTicket,
    createQueue,
  } = useTickets();
  const { contacts } = useContacts();

  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [newTicketContactId, setNewTicketContactId] = useState<string>("");
  const [newTicketQueueId, setNewTicketQueueId] = useState<string>("");

  const { 
    messages, 
    isLoading: messagesLoading, 
    sendMessage, 
    replyingTo, 
    setReplyingTo,
    addReaction,
  } = useMessages(
    selectedTicket?.id || null
  );

  const handleSelectTicket = useCallback((ticket: Ticket) => {
    setSelectedTicket(ticket);
    // Mark as read
    if (ticket.unread_count > 0) {
      updateTicket(ticket.id, { unread_count: 0 });
    }
  }, [updateTicket]);

  const handleFilterChange = useCallback((status: string) => {
    fetchTickets(status);
  }, [fetchTickets]);

  const handleCreateTicket = async () => {
    const { data } = await createTicket({
      contact_id: newTicketContactId || undefined,
      queue_id: newTicketQueueId || undefined,
    });

    if (data) {
      setSelectedTicket(data);
      setIsNewTicketOpen(false);
      setNewTicketContactId("");
      setNewTicketQueueId("");
    }
  };

  const handleUpdateStatus = async (status: Ticket["status"]) => {
    if (!selectedTicket) return;
    await updateTicket(selectedTicket.id, { status });
    setSelectedTicket((prev) => (prev ? { ...prev, status } : null));
  };

  const handleUpdateQueue = async (queueId: string | null) => {
    if (!selectedTicket) return;
    await updateTicket(selectedTicket.id, { queue_id: queueId });
    const queue = queues.find((q) => q.id === queueId) || null;
    setSelectedTicket((prev) =>
      prev ? { ...prev, queue_id: queueId, queue } : null
    );
  };

  const handleSendMessage = async (content: string, replyToId?: string, mediaUrl?: string, mediaType?: string) => {
    await sendMessage(content, replyToId, mediaUrl, mediaType);
  };

  const handleReply = (message: any) => {
    setReplyingTo(message);
  };

  const handleReact = (messageId: string, reaction: string) => {
    addReaction(messageId, reaction);
  };

  const handleCreateQueue = async (data: { name: string; color: string }) => {
    await createQueue(data);
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-7rem)] flex rounded-xl overflow-hidden border border-border bg-background">
        {/* Ticket Sidebar */}
        <TicketSidebar
          tickets={tickets}
          queues={queues}
          selectedTicketId={selectedTicket?.id || null}
          isLoading={isLoading}
          onSelectTicket={handleSelectTicket}
          onCreateTicket={() => setIsNewTicketOpen(true)}
          onCreateQueue={handleCreateQueue}
          onFilterChange={handleFilterChange}
        />

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedTicket ? (
            <>
              <ChatHeader
                ticket={selectedTicket}
                queues={queues}
                onUpdateStatus={handleUpdateStatus}
                onUpdateQueue={handleUpdateQueue}
              />
              <div className="flex-1 flex overflow-hidden">
                <div className="flex-1 flex flex-col">
                  <MessageList 
                    messages={messages} 
                    isLoading={messagesLoading}
                    onReply={handleReply}
                    onReact={handleReact}
                  />
                  <MessageInput
                    onSend={handleSendMessage}
                    disabled={selectedTicket.status === "closed"}
                    replyingTo={replyingTo}
                    onCancelReply={() => setReplyingTo(null)}
                  />
                </div>
                {showContactInfo && (
                  <ContactInfo
                    ticket={selectedTicket}
                    onClose={() => setShowContactInfo(false)}
                  />
                )}
              </div>
              {!showContactInfo && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-20"
                  onClick={() => setShowContactInfo(true)}
                >
                  <Info className="h-5 w-5" />
                </Button>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
              <MessageSquare className="h-16 w-16 mb-4 opacity-20" />
              <h3 className="text-lg font-medium mb-1">Nenhum ticket selecionado</h3>
              <p className="text-sm">
                Selecione um ticket na lista ou crie um novo para começar
              </p>
            </div>
          )}
        </div>
      </div>

      {/* New Ticket Dialog */}
      <Dialog open={isNewTicketOpen} onOpenChange={setIsNewTicketOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Ticket</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Contato (opcional)</Label>
              <Select value={newTicketContactId} onValueChange={setNewTicketContactId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um contato" />
                </SelectTrigger>
                <SelectContent>
                  {contacts.map((contact) => (
                    <SelectItem key={contact.id} value={contact.id}>
                      {contact.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Fila (opcional)</Label>
              <Select value={newTicketQueueId} onValueChange={setNewTicketQueueId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma fila" />
                </SelectTrigger>
                <SelectContent>
                  {queues.map((queue) => (
                    <SelectItem key={queue.id} value={queue.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: queue.color || "#6366f1" }}
                        />
                        {queue.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleCreateTicket} className="w-full">
              Criar Ticket
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Chat;
