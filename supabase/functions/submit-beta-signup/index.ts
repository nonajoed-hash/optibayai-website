import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getCorsHeaders, isOriginAllowed } from "../_shared/cors.ts";

// Target edge function in the OTHER project (OptiBay App) - read from secret
const TARGET_ENDPOINT = Deno.env.get('TARGET_BETA_SIGNUP_ENDPOINT') || '';

serve(async (req) => {
  const origin = req.headers.get('origin');
  
  // Check origin - reject disallowed origins
  if (!isOriginAllowed(origin)) {
    console.log(`Rejected request from disallowed origin: ${origin}`);
    return new Response(
      JSON.stringify({ error: 'Forbidden' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const corsHeaders = getCorsHeaders(origin!);

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Explicit configuration: without a target the request is refused, never sent somewhere else.
  if (!TARGET_ENDPOINT) {
    console.error('TARGET_BETA_SIGNUP_ENDPOINT is not configured');
    return new Response(
      JSON.stringify({ error: 'Beta signup is temporarily unavailable' }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = await req.text();
    console.log('Proxying beta signup request to target endpoint');

    // Forward request server-to-server (no CORS issues)
    const proxyResponse = await fetch(TARGET_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Forward client IP for rate limiting on target
        'X-Forwarded-For': req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown',
      },
      body: body,
    });

    const responseText = await proxyResponse.text();
    console.log('Target response status:', proxyResponse.status);

    // Try to parse as JSON, otherwise return as-is
    let responseBody: string;
    try {
      JSON.parse(responseText);
      responseBody = responseText;
    } catch {
      console.error('Target returned non-JSON response:', responseText.substring(0, 200));
      responseBody = JSON.stringify({ 
        error: 'Target service unavailable',
        details: 'The beta signup service returned an unexpected response'
      });
      return new Response(responseBody, {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(responseBody, {
      status: proxyResponse.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Proxy error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process signup request' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
