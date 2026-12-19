// deno test supabase/functions/_shared/ — the website form functions' origin rule and e-mail escaping.
import { assertEquals } from "jsr:@std/assert@1";
import { ALLOWED_ORIGINS, getCorsHeaders, isOriginAllowed } from "./cors.ts";
import { escapeHtml } from "./html.ts";

Deno.test("canonical origins and local development are allowed, echoed exactly", () => {
  for (const o of ["https://optibayai.com", "https://www.optibayai.com", "http://localhost:5173", "http://localhost:8080"]) {
    assertEquals(isOriginAllowed(o), true);
    assertEquals(getCorsHeaders(o)["Access-Control-Allow-Origin"], o);
  }
  assertEquals(ALLOWED_ORIGINS.length, 4);
});

Deno.test("former site-builder preview domains and any other origin are refused", () => {
  for (const o of ["https://optibayai.lovable.app", "https://preview--x.lovable.app", "https://x.lovableproject.com",
    "https://evil.example.com", "https://optibayai.com.evil.example", "http://optibayai.com", ""]) {
    assertEquals(isOriginAllowed(o), false, o);
  }
  assertEquals(isOriginAllowed(null), false);
});

Deno.test("visitor text is escaped for the notification e-mail", () => {
  assertEquals(escapeHtml(`<b>"A" & 'B'</b>`), "&lt;b&gt;&quot;A&quot; &amp; &#39;B&#39;&lt;/b&gt;");
  assertEquals(escapeHtml("plain text"), "plain text");
});
