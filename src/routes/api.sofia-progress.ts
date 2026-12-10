import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getProfile, profileResponse, sameOrigin } from "@/lib/profileSession.server";
import { emptyState, mergeState } from "@/features/student/state";
import { examItems, lessons, questions } from "@/features/student/content";

const id = z.string().min(1).max(100);
const answer = z.string().max(12000);
const validQuestions = new Set(questions.map((q) => q.id));
const validLessons = new Set(lessons.map((l) => l.id));
const validItems = new Set(examItems.map((i) => i.id));
const itemKeys = <T>(record: Record<string, T>) =>
  Object.keys(record).every((k) => validItems.has(k));
const stateSchema = z.object({
  attempts: z
    .array(
      z.object({
        id,
        questionId: z.string().refine((v) => validQuestions.has(v)),
        correct: z.boolean(),
        at: z.number().int().nonnegative(),
      }),
    )
    .max(2000),
  drafts: z
    .array(
      z.object({
        id,
        gradingVersion: z.literal(2).optional(),
        choices: z
          .record(z.array(z.number().int().min(-1).max(2)).max(2))
          .refine(itemKeys)
          .optional(),
        answers: z.record(answer).refine(itemKeys),
        marked: z.record(z.array(z.number().int().nonnegative().max(9)).max(10)).refine(itemKeys),
        submitted: z.boolean(),
        at: z.number().int().nonnegative(),
        section: z.number().int().min(0).max(7),
      }),
    )
    .max(30),
  reviewed: z.array(z.string().refine((v) => validLessons.has(v))).max(100),
});
function database() {
  const url = process.env["SUPABASE_URL"],
    secret = process.env["SUPABASE_SECRET_KEY"];
  if (!url || !secret) throw Error("Database unavailable");
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}
export const Route = createFileRoute("/api/sofia-progress")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (getProfile(request) !== "Sofia")
          return profileResponse({ error: "Ei käyttöoikeutta." }, 403);
        try {
          const { data, error } = await database()
            .from("student_profile_progress")
            .select("state")
            .eq("student_id", "sofia")
            .maybeSingle();
          if (error) throw error;
          return profileResponse({ state: data ? stateSchema.parse(data.state) : emptyState() });
        } catch {
          return profileResponse({ error: "Synkronointi ei ole juuri nyt käytettävissä." }, 503);
        }
      },
      POST: async ({ request }) => {
        if (getProfile(request) !== "Sofia" || !sameOrigin(request))
          return profileResponse({ error: "Ei käyttöoikeutta." }, 403);
        const raw = await request.text();
        if (raw.length > 2_000_000)
          return profileResponse({ error: "Tallennus on liian suuri." }, 413);
        let parsed: unknown;
        try {
          parsed = JSON.parse(raw);
        } catch {
          return profileResponse({ error: "Virheellinen tallennus." }, 400);
        }
        const incoming = stateSchema.safeParse(parsed);
        if (!incoming.success) return profileResponse({ error: "Virheellinen tallennus." }, 400);
        try {
          const db = database();
          for (let attempt = 0; attempt < 3; attempt++) {
            const { data, error } = await db
              .from("student_profile_progress")
              .select("state,revision")
              .eq("student_id", "sofia")
              .maybeSingle();
            if (error) throw error;
            const previous = data ? stateSchema.parse(data.state) : emptyState();
            const state = mergeState(previous, incoming.data);
            if (data && JSON.stringify(state) === JSON.stringify(previous))
              return profileResponse({ state });
            if (!data) {
              const { error: insertError } = await db
                .from("student_profile_progress")
                .insert({ student_id: "sofia", state, revision: 1 });
              if (!insertError) return profileResponse({ state });
              if (insertError.code === "23505") continue;
              throw insertError;
            }
            const { data: updated, error: updateError } = await db
              .from("student_profile_progress")
              .update({ state, revision: Number(data.revision) + 1 })
              .eq("student_id", "sofia")
              .eq("revision", data.revision)
              .select("revision");
            if (updateError) throw updateError;
            if (updated?.length) return profileResponse({ state });
          }
          return profileResponse(
            { error: "Tallennus muuttui toisella laitteella. Yritä uudelleen." },
            409,
          );
        } catch {
          return profileResponse({ error: "Synkronointi ei ole juuri nyt käytettävissä." }, 503);
        }
      },
    },
  },
});
