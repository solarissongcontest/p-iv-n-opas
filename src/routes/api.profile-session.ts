import { createFileRoute } from "@tanstack/react-router";
import {
  createProfileToken,
  getProfile,
  normalizeProfile,
  profileCookie,
  profileResponse,
  sameOrigin,
  verifySetupCode,
} from "@/lib/profileSession.server";

export const Route = createFileRoute("/api/profile-session")({
  server: {
    handlers: {
      GET: async ({ request }) => profileResponse({ profile: getProfile(request) }),
      POST: async ({ request }) => {
        if (!sameOrigin(request)) return profileResponse({ error: "Virheellinen pyyntö." }, 403);
        const body = (await request.json().catch(() => ({}))) as {
          username?: unknown;
          setupCode?: unknown;
        };
        const profile = normalizeProfile(body.username);
        if (!profile) return profileResponse({ error: "Käyttäjänimeä ei tunnistettu." }, 401);
        const current = getProfile(request);
        if (current === profile) return profileResponse({ profile });
        if (current)
          return profileResponse({ error: "Kirjaudu ensin ulos nykyiseltä profiililta." }, 409);
        const secret = process.env["SUPABASE_JWT_SECRET"];
        if (!secret)
          return profileResponse(
            { error: "Laitteen käyttöönotto ei ole vielä käytettävissä." },
            503,
          );
        if (!verifySetupCode(profile, body.setupCode))
          return profileResponse(
            { needsSetup: true, error: "Uusi laite tarvitsee kerran käyttöönottoavaimen." },
            401,
          );
        return profileResponse(
          { profile },
          200,
          profileCookie(request, createProfileToken(profile, secret)),
        );
      },
      DELETE: async ({ request }) => {
        if (!sameOrigin(request)) return profileResponse({ error: "Virheellinen pyyntö." }, 403);
        return profileResponse({ profile: null }, 200, profileCookie(request, null));
      },
    },
  },
});
