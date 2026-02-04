import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const EVOLUTION_API_URL = Deno.env.get("EVOLUTION_API_URL");
    const EVOLUTION_API_KEY = Deno.env.get("EVOLUTION_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!EVOLUTION_API_URL || !EVOLUTION_API_KEY) {
      throw new Error("Evolution API credentials not configured");
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Supabase credentials not configured");
    }

    // Auth check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { action, instanceId, instanceName, phone, message, mediaUrl, mediaType } = await req.json();
    
    console.log(`Evolution API action: ${action}, instanceId: ${instanceId}`);

    // Get instance from database
    let instance;
    if (instanceId) {
      const { data, error } = await supabase
        .from("whatsapp_instances")
        .select("*")
        .eq("id", instanceId)
        .single();
      
      if (error || !data) {
        throw new Error("Instance not found");
      }
      instance = data;
    }

    const evolutionHeaders = {
      "Content-Type": "application/json",
      "apikey": EVOLUTION_API_KEY,
    };

    let result;

    switch (action) {
      case "create": {
        // Create instance in Evolution API
        const response = await fetch(`${EVOLUTION_API_URL}/instance/create`, {
          method: "POST",
          headers: evolutionHeaders,
          body: JSON.stringify({
            instanceName: instanceName,
            qrcode: true,
            integration: "WHATSAPP-BAILEYS",
          }),
        });

        result = await response.json();
        console.log("Create instance result:", result);
        break;
      }

      case "connect": {
        // Get QR code from Evolution API
        const response = await fetch(`${EVOLUTION_API_URL}/instance/connect/${instance.instance_name}`, {
          method: "GET",
          headers: evolutionHeaders,
        });

        const data = await response.json();
        console.log("Connect result:", JSON.stringify(data, null, 2));

        // Handle different QR code formats from Evolution API
        let qrCodeBase64 = null;
        
        if (data.base64) {
          qrCodeBase64 = data.base64;
        } else if (data.qrcode?.base64) {
          qrCodeBase64 = data.qrcode.base64;
        } else if (data.code) {
          // Sometimes Evolution returns just the QR code string
          qrCodeBase64 = data.code;
        }

        if (qrCodeBase64) {
          // Return the full data URL for the frontend to display
          // Ensure it has the data URL prefix
          const fullDataUrl = qrCodeBase64.startsWith("data:") 
            ? qrCodeBase64 
            : `data:image/png;base64,${qrCodeBase64}`;
          
          // Update instance with QR code (store full data URL for consistency)
          await supabase
            .from("whatsapp_instances")
            .update({
              qr_code: fullDataUrl,
              status: "connecting",
            })
            .eq("id", instanceId);

          result = { qrCode: fullDataUrl };
        } else if (data.instance?.state === "open" || data.state === "open") {
          // Already connected
          await supabase
            .from("whatsapp_instances")
            .update({
              status: "connected",
              qr_code: null,
            })
            .eq("id", instanceId);

          result = { status: "connected" };
        } else {
          console.log("Unexpected Evolution API response structure:", data);
          result = { error: "QR Code não disponível. Tente novamente.", data };
        }
        break;
      }

      case "disconnect": {
        // Logout from Evolution API
        const response = await fetch(`${EVOLUTION_API_URL}/instance/logout/${instance.instance_name}`, {
          method: "DELETE",
          headers: evolutionHeaders,
        });

        const data = await response.json();
        console.log("Disconnect result:", data);

        // Update instance status
        await supabase
          .from("whatsapp_instances")
          .update({
            status: "disconnected",
            phone_number: null,
            qr_code: null,
          })
          .eq("id", instanceId);

        result = { status: "disconnected" };
        break;
      }

      case "status": {
        // Check connection status
        const response = await fetch(`${EVOLUTION_API_URL}/instance/connectionState/${instance.instance_name}`, {
          method: "GET",
          headers: evolutionHeaders,
        });

        const data = await response.json();
        console.log("Status result:", data);

        const status = data.instance?.state === "open" ? "connected" : "disconnected";
        
        // Update instance status in database
        await supabase
          .from("whatsapp_instances")
          .update({ status })
          .eq("id", instanceId);

        result = { status, data };
        break;
      }

      case "delete": {
        // Delete instance from Evolution API
        const response = await fetch(`${EVOLUTION_API_URL}/instance/delete/${instance.instance_name}`, {
          method: "DELETE",
          headers: evolutionHeaders,
        });

        const data = await response.json();
        console.log("Delete result:", data);

        result = { deleted: true };
        break;
      }

      case "sendText": {
        // Send text message
        if (!phone || !message) {
          throw new Error("Phone and message are required");
        }

        const response = await fetch(`${EVOLUTION_API_URL}/message/sendText/${instance.instance_name}`, {
          method: "POST",
          headers: evolutionHeaders,
          body: JSON.stringify({
            number: phone.replace(/\D/g, ""),
            text: message,
          }),
        });

        result = await response.json();
        console.log("Send text result:", result);
        break;
      }

      case "sendMedia": {
        // Send media message (image, document, etc.)
        if (!phone || !mediaUrl) {
          throw new Error("Phone and mediaUrl are required");
        }

        const response = await fetch(`${EVOLUTION_API_URL}/message/sendMedia/${instance.instance_name}`, {
          method: "POST",
          headers: evolutionHeaders,
          body: JSON.stringify({
            number: phone.replace(/\D/g, ""),
            mediatype: mediaType || "image",
            media: mediaUrl,
            caption: message || "",
          }),
        });

        result = await response.json();
        console.log("Send media result:", result);
        break;
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Evolution API error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
