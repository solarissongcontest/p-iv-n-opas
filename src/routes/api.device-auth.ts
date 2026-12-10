import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { resolveCanonicalArthurOwner } from "@/lib/canonicalOwner.server";
import { getProfile } from "@/lib/profileSession.server";

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error("Palvelimen kirjautumisasetus puuttuu.");
  return value;
}

export const Route = createFileRoute("/api/device-auth")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const origin = request.headers.get("origin");
          const requestUrl = new URL(request.url);
          if (origin && new URL(origin).host !== requestUrl.host) {
            return Response.json({ error: "Virheellinen alkuperä." }, { status: 403 });
          }

          const body = (await request.json().catch(() => ({}))) as {
            username?: string;
          };
          if (body.username?.trim().toLowerCase() !== "arthur" || getProfile(request) !== "Arthur") {
            return Response.json({ error: "Käyttäjänimeä ei tunnistettu." }, { status: 401 });
          }

          const supabaseUrl = required("SUPABASE_URL");
          const secretKey = required("SUPABASE_SECRET_KEY");
          const jwtSecret = required("SUPABASE_JWT_SECRET");
          const admin = createClient(supabaseUrl, secretKey, {
            auth: { persistSession: false, autoRefreshToken: false },
          });

          // Resolve a stable canonical owner before the client is allowed to
          // initialize owner-scoped defaults. Newer provisional device rows must
          // not become canonical simply because they were written most recently.
          let ownerId = await resolveCanonicalArthurOwner(admin);

          if (!ownerId) {
            const { data: users, error: usersError } = await admin.auth.admin.listUsers({
              page: 1,
              perPage: 1000,
            });
            if (usersError) throw usersError;
            const arthur = users.users.find(
              (candidate) =>
                candidate.email?.toLowerCase() === "arthur@opintopaivakirja.invalid",
            );
            ownerId = arthur?.id ?? null;
          }

          if (!ownerId) return Response.json({ error: "Arthur-profiilin omistajaa ei löytynyt. Ota yhteys ylläpitäjään." }, { status: 409 });

          const { signArthurDeviceToken } = await import("@/lib/deviceAuth.server");
          const signed = signArthurDeviceToken({ ownerId, supabaseUrl, jwtSecret });

          return Response.json({
            access_token: signed.token,
            user_id: ownerId,
            expires_at: signed.expiresAt,
          }, { headers: { "Cache-Control": "no-store" } });
        } catch (error) {
          console.error("[Opintopäiväkirja] device auth failed", error);
          return Response.json(
            { error: "Laitetunnistusta ei voitu juuri nyt luoda. Yritä uudelleen." },
            { status: 500 },
          );
        }
      },
    },
  },
});
