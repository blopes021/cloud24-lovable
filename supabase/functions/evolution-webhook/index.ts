 import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
 };
 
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
 
       case "messages.upsert": {
         // Update message count and last activity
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