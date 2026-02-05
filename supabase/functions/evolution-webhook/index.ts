 import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
 };
 
// Helper to fetch profile picture from Evolution API
async function fetchProfilePicture(
  instanceName: string,
  phone: string
): Promise<string | null> {
  try {
    const EVOLUTION_API_URL = Deno.env.get("EVOLUTION_API_URL");
    const EVOLUTION_API_KEY = Deno.env.get("EVOLUTION_API_KEY");
    
    if (!EVOLUTION_API_URL || !EVOLUTION_API_KEY) {
      return null;
    }
    
    const response = await fetch(`${EVOLUTION_API_URL}/chat/fetchProfilePictureUrl/${instanceName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": EVOLUTION_API_KEY,
      },
      body: JSON.stringify({
        number: phone.replace(/\D/g, ""),
      }),
    });

    const data = await response.json();
    console.log("Profile picture response:", JSON.stringify(data, null, 2));
    
    // Handle different response formats
    if (data.profilePictureUrl) {
      return data.profilePictureUrl;
    }
    if (data.picture) {
      return data.picture;
    }
    if (data.url) {
      return data.url;
    }
    
    return null;
  } catch (error) {
    console.error("Error fetching profile picture:", error);
    return null;
  }
}

// Helper to find or create a contact by phone number
async function findOrCreateContact(
  supabase: any,
  companyId: string,
  phone: string,
  name?: string,
  profilePictureUrl?: string
): Promise<any> {
  // Clean phone number
  const cleanPhone = phone.replace(/\D/g, "");
  
  // Try to find existing contact
  const { data: existingContact } = await supabase
    .from("contacts")
    .select("*")
    .eq("company_id", companyId)
    .or(`whatsapp.eq.${cleanPhone},phone.eq.${cleanPhone}`)
    .single();

  if (existingContact) {
    // Update name and profile picture if provided
    const updates: any = {};
    if (name && name !== existingContact.name && !existingContact.name.startsWith("+")) {
      updates.name = name;
    }
    if (profilePictureUrl && profilePictureUrl !== existingContact.profile_picture_url) {
      updates.profile_picture_url = profilePictureUrl;
    }
    if (Object.keys(updates).length > 0) {
      await supabase
        .from("contacts")
        .update(updates)
        .eq("id", existingContact.id);
      return { ...existingContact, ...updates };
    }
    return existingContact;
  }

  // Create new contact
  const { data: newContact, error } = await supabase
    .from("contacts")
    .insert({
      company_id: companyId,
      name: name || `+${cleanPhone}`,
      whatsapp: cleanPhone,
      phone: cleanPhone,
      profile_picture_url: profilePictureUrl,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating contact:", error);
    return null;
  }

  return newContact;
}

// Helper to find or create a ticket
async function findOrCreateTicket(
  supabase: any,
  companyId: string,
  instanceId: string,
  contactId: string
): Promise<any> {
  // Find open ticket for this contact and instance
  const { data: existingTicket } = await supabase
    .from("tickets")
    .select("*")
    .eq("company_id", companyId)
    .eq("instance_id", instanceId)
    .eq("contact_id", contactId)
    .in("status", ["open", "pending"])
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (existingTicket) {
    return existingTicket;
  }

  // Create new ticket
  const { data: newTicket, error } = await supabase
    .from("tickets")
    .insert({
      company_id: companyId,
      instance_id: instanceId,
      contact_id: contactId,
      status: "open",
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating ticket:", error);
    return null;
  }

  console.log("Created new ticket:", newTicket.id);
  return newTicket;
}

 serve(async (req) => {
   if (req.method === "OPTIONS") {
     return new Response("ok", { headers: corsHeaders });
   }
 
   try {
     const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
     const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 
     if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
       throw new Error("Supabase credentials not configured");
     }
 
     const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
 
     const payload = await req.json();
     console.log("Evolution Webhook received:", JSON.stringify(payload, null, 2));
 
     const { event, instance, data } = payload;
     const instanceName = instance || payload.instanceName || data?.instance;
 
     if (!instanceName) {
       console.log("No instance name in webhook payload");
       return new Response(JSON.stringify({ received: true }), {
         headers: { ...corsHeaders, "Content-Type": "application/json" },
       });
     }
 
     console.log(`Processing webhook event: ${event} for instance: ${instanceName}`);
 
     // Find instance by instance_name
     const { data: instanceData, error: findError } = await supabase
       .from("whatsapp_instances")
       .select("*")
       .eq("instance_name", instanceName)
       .single();
 
     if (findError || !instanceData) {
       console.log(`Instance not found: ${instanceName}`);
       return new Response(JSON.stringify({ received: true, instanceNotFound: true }), {
         headers: { ...corsHeaders, "Content-Type": "application/json" },
       });
     }
 
     // Handle different webhook events
     switch (event) {
       case "connection.update": {
         const state = data?.state || payload.state;
         console.log(`Connection update for ${instanceName}: ${state}`);
 
         let newStatus: "connected" | "disconnected" | "connecting" = "disconnected";
         let phoneNumber = instanceData.phone_number;
 
         if (state === "open") {
           newStatus = "connected";
           // Try to get phone number from payload
           if (data?.wid || payload.wid) {
             const wid = data?.wid || payload.wid;
             phoneNumber = wid.split("@")[0];
           }
         } else if (state === "connecting") {
           newStatus = "connecting";
         } else if (state === "close" || state === "closed") {
           newStatus = "disconnected";
           phoneNumber = null;
         }
 
         await supabase
           .from("whatsapp_instances")
           .update({
             status: newStatus,
             phone_number: phoneNumber,
             qr_code: newStatus === "connected" ? null : instanceData.qr_code,
             last_activity: new Date().toISOString(),
           })
           .eq("id", instanceData.id);
 
         console.log(`Updated instance ${instanceName} to status: ${newStatus}`);
         break;
       }
 
       case "qrcode.updated": {
         const qrCode = data?.qrcode?.base64 || data?.base64 || payload.qrcode?.base64;
         if (qrCode) {
           const fullDataUrl = qrCode.startsWith("data:") 
             ? qrCode 
             : `data:image/png;base64,${qrCode}`;
 
           await supabase
             .from("whatsapp_instances")
             .update({
               qr_code: fullDataUrl,
               status: "connecting",
             })
             .eq("id", instanceData.id);
 
           console.log(`Updated QR code for ${instanceName}`);
         }
         break;
       }
 
      case "messages.upsert":
      case "MESSAGES_UPSERT": {
        // Process incoming message
        const messageData = data?.message || data || payload.data?.message;
        const key = data?.key || payload.data?.key || payload.key;
        
        console.log("Processing message:", JSON.stringify({ messageData, key }, null, 2));

        if (!messageData && !key) {
          console.log("No message data in payload");
          break;
        }

        // Extract message content
        const remoteJid = key?.remoteJid || messageData?.key?.remoteJid;
        const fromMe = key?.fromMe || messageData?.key?.fromMe || false;
        const messageId = key?.id || messageData?.key?.id;
        
        // Get message content
        let messageContent = "";
        const message = messageData?.message || messageData;
        
        if (message?.conversation) {
          messageContent = message.conversation;
        } else if (message?.extendedTextMessage?.text) {
          messageContent = message.extendedTextMessage.text;
        } else if (message?.imageMessage?.caption) {
          messageContent = message.imageMessage.caption || "[Imagem]";
        } else if (message?.videoMessage?.caption) {
          messageContent = message.videoMessage.caption || "[Vídeo]";
        } else if (message?.documentMessage?.fileName) {
          messageContent = `[Documento: ${message.documentMessage.fileName}]`;
        } else if (message?.audioMessage) {
          messageContent = "[Áudio]";
        } else if (message?.stickerMessage) {
          messageContent = "[Sticker]";
        } else if (message?.contactMessage) {
          messageContent = "[Contato]";
        } else if (message?.locationMessage) {
          messageContent = "[Localização]";
        } else {
          messageContent = "[Mensagem]";
        }

        // Skip if no remote JID (can't identify sender)
        if (!remoteJid) {
          console.log("No remoteJid in message");
          break;
        }

        // Extract phone number from JID
        const phoneNumber = remoteJid.split("@")[0];
        const isGroup = remoteJid.includes("@g.us");

        // Skip group messages for now (can be implemented later)
        if (isGroup) {
          console.log("Skipping group message");
          break;
        }

        // Find or create contact
        const pushName = messageData?.pushName || data?.pushName || payload.pushName;
        
        // Try to fetch profile picture (async, don't block)
        let profilePictureUrl: string | null = null;
        try {
          profilePictureUrl = await fetchProfilePicture(instanceName, phoneNumber);
        } catch (e) {
          console.log("Could not fetch profile picture:", e);
        }
        
        const contact = await findOrCreateContact(
          supabase,
          instanceData.company_id,
          phoneNumber,
          pushName,
          profilePictureUrl || undefined
        );

        if (!contact) {
          console.log("Could not find or create contact");
          break;
        }

        // Find or create ticket
        const ticket = await findOrCreateTicket(
          supabase,
          instanceData.company_id,
          instanceData.id,
          contact.id
        );

        if (!ticket) {
          console.log("Could not find or create ticket");
          break;
        }

        // Check if message already exists (avoid duplicates)
        if (messageId) {
          const { data: existingMessage } = await supabase
            .from("messages")
            .select("id")
            .eq("whatsapp_message_id", messageId)
            .single();

          if (existingMessage) {
            console.log("Message already exists, skipping");
            break;
          }
        }

        // Create message
        const { error: messageError } = await supabase
          .from("messages")
          .insert({
            ticket_id: ticket.id,
            content: messageContent,
            sender_type: fromMe ? "user" : "contact",
            sender_name: fromMe ? "Você" : (pushName || contact.name),
            is_from_me: fromMe,
            whatsapp_message_id: messageId,
          });

        if (messageError) {
          console.error("Error creating message:", messageError);
        } else {
          console.log("Message saved successfully");
        }

        // Update ticket with last message
        await supabase
          .from("tickets")
          .update({
            last_message: messageContent,
            last_message_at: new Date().toISOString(),
            unread_count: fromMe ? ticket.unread_count : (ticket.unread_count || 0) + 1,
          })
          .eq("id", ticket.id);

        // Update instance message count
        await supabase
          .from("whatsapp_instances")
          .update({
            messages_total: instanceData.messages_total + 1,
            last_activity: new Date().toISOString(),
          })
          .eq("id", instanceData.id);

         break;
       }
 
       case "status.instance": {
         const status = data?.status || payload.status;
         if (status === "created" || status === "deleted") {
           console.log(`Instance ${instanceName} status: ${status}`);
         }
         break;
       }
 
       default:
         console.log(`Unhandled event type: ${event}`);
     }
 
     return new Response(JSON.stringify({ received: true, event, instance: instanceName }), {
       headers: { ...corsHeaders, "Content-Type": "application/json" },
     });
 
   } catch (error) {
     console.error("Webhook error:", error);
     return new Response(
       JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
       {
         status: 500,
         headers: { ...corsHeaders, "Content-Type": "application/json" },
       }
     );
   }
 });