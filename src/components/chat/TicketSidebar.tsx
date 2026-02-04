import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Plus, Inbox, Clock, CheckCircle, Archive, Settings } from "lucide-react";
import { TicketList } from "./TicketList";
import type { Ticket, Queue } from "@/hooks/useTickets";

interface TicketSidebarProps {
  tickets: Ticket[];
  queues: Queue[];
  selectedTicketId: string | null;
  isLoading: boolean;
  onSelectTicket: (ticket: Ticket) => void;
  onCreateTicket: () => void;
  onCreateQueue: (data: { name: string; color: string }) => Promise<void>;
  onFilterChange: (status: string) => void;
}

export function TicketSidebar({
  tickets,
  queues,
  selectedTicketId,
  isLoading,
  onSelectTicket,
  onCreateTicket,
  onCreateQueue,
  onFilterChange,
}: TicketSidebarProps) {
  const [search, setSearch] = useState("");
  const [newQueueName, setNewQueueName] = useState("");
  const [newQueueColor, setNewQueueColor] = useState("#6366f1");
  const [isQueueDialogOpen, setIsQueueDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.contact?.name?.toLowerCase().includes(search.toLowerCase()) ||
      ticket.ticket_number.toString().includes(search) ||
      ticket.last_message?.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    onFilterChange(value);
  };

  const handleCreateQueue = async () => {
    if (!newQueueName.trim()) return;
    await onCreateQueue({ name: newQueueName, color: newQueueColor });
    setNewQueueName("");
    setNewQueueColor("#6366f1");
    setIsQueueDialogOpen(false);
  };

  const counts = {
    all: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    pending: tickets.filter((t) => t.status === "pending").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    closed: tickets.filter((t) => t.status === "closed").length,
  };

  return (
    <div className="w-80 border-r border-border flex flex-col bg-card h-full">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">Atendimentos</h2>
          <div className="flex gap-1">
            <Dialog open={isQueueDialogOpen} onOpenChange={setIsQueueDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Criar Nova Fila</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>Nome da Fila</Label>
                    <Input
                      value={newQueueName}
                      onChange={(e) => setNewQueueName(e.target.value)}
                      placeholder="Ex: Vendas, Suporte..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Cor</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={newQueueColor}
                        onChange={(e) => setNewQueueColor(e.target.value)}
                        className="w-14 h-10 p-1"
                      />
                      <Input
                        value={newQueueColor}
                        onChange={(e) => setNewQueueColor(e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {queues.map((queue) => (
                      <Badge
                        key={queue.id}
                        style={{ backgroundColor: queue.color || "#6366f1" }}
                        className="text-white"
                      >
                        {queue.name}
                      </Badge>
                    ))}
                  </div>
                  <Button onClick={handleCreateQueue} className="w-full">
                    Criar Fila
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <Button size="icon" onClick={onCreateTicket}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar conversas..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="flex-1 flex flex-col">
        <TabsList className="w-full justify-start rounded-none border-b h-auto p-0 bg-transparent">
          <TabsTrigger
            value="all"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2"
          >
            <Inbox className="h-4 w-4 mr-1" />
            Todos
            <Badge variant="secondary" className="ml-1 text-xs">
              {counts.all}
            </Badge>
          </TabsTrigger>
          <TabsTrigger
            value="open"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2"
          >
            <div className="w-2 h-2 rounded-full bg-green-500 mr-1" />
            {counts.open}
          </TabsTrigger>
          <TabsTrigger
            value="pending"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2"
          >
            <Clock className="h-4 w-4 mr-1 text-yellow-500" />
            {counts.pending}
          </TabsTrigger>
          <TabsTrigger
            value="closed"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2"
          >
            <Archive className="h-4 w-4 mr-1" />
            {counts.closed}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="flex-1 m-0">
          <TicketList
            tickets={filteredTickets}
            selectedTicketId={selectedTicketId}
            onSelectTicket={onSelectTicket}
            isLoading={isLoading}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
