import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { clearDeviceSession, forgetProfileDevice, PROFILE_HINT_KEY } from "@/lib/deviceSession";

type Profile = "Arthur" | "Sofia";
const hint = PROFILE_HINT_KEY;
const SofiaPortal = lazy(() =>
  import("@/features/student/SofiaPortal").then((m) => ({ default: m.SofiaPortal })),
);
function remembered(): Profile | null {
  const value = localStorage.getItem(hint);
  return value === "Arthur" || value === "Sofia" ? value : null;
}
export function ProfileGate({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [profile, setProfile] = useState<Profile | null | undefined>();
  const [name, setName] = useState("");
  const [setupCode, setSetupCode] = useState("");
  const [needsSetup, setNeedsSetup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const apply = useCallback(
    (next: Profile | null) => {
      if (next !== remembered()) qc.clear();
      if (next === "Sofia") clearDeviceSession();
      if (next) localStorage.setItem(hint, next);
      else localStorage.removeItem(hint);
      setProfile(next);
    },
    [qc],
  );
  useEffect(() => {
    let active = true;
    async function verify() {
      try {
        const response = await fetch("/api/profile-session", { cache: "no-store" });
        if (!response.ok) throw Error("Session unavailable");
        const data = (await response.json()) as { profile: Profile | null };
        if (active)
          apply(data.profile === "Arthur" || data.profile === "Sofia" ? data.profile : null);
      } catch {
        if (!active) return;
        // Only previously verified devices can use local snapshots offline.
        // Never allow a name supplied by the UI to create an offline profile.
        if (!navigator.onLine) {
          setProfile(remembered());
          return;
        }
        setMessage("Laitetunnistusta ei voitu varmistaa. Tarkista yhteys ja yritä uudelleen.");
        setProfile(null);
      }
    }
    void verify();
    function onVisibility() {
      if (document.visibilityState === "visible") void verify();
    }
    function storage(e: StorageEvent) {
      if (e.key === hint) void verify();
    }
    window.addEventListener("online", verify);
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.removeEventListener("online", verify);
      window.removeEventListener("storage", storage);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [apply]);
  async function login() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/profile-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name, setupCode: needsSetup ? setupCode : undefined }),
      });
      const data = (await response.json()) as {
        profile?: Profile;
        needsSetup?: boolean;
        error?: string;
      };
      if (!response.ok || !data.profile) {
        setNeedsSetup(Boolean(data.needsSetup));
        setMessage(data.error ?? "Kirjautuminen epäonnistui.");
        return;
      }
      setNeedsSetup(false);
      setSetupCode("");
      apply(data.profile);
    } catch {
      setMessage("Yhteys ei onnistunut. Yritä uudelleen.");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    try {
      await forgetProfileDevice();
      qc.clear();
      setProfile(null);
      setName("");
      setMessage("");
    } catch {
      setMessage("Kirjaudu ulos verkkoyhteyden ollessa käytössä.");
    }
  }
  if (profile === undefined)
    return (
      <main id="main-content" className="grid min-h-screen place-items-center">
        Avataan opintopäiväkirjaa…
      </main>
    );
  if (profile === "Arthur") return <>{children}</>;
  if (profile === "Sofia")
    return (
      <Suspense
        fallback={
          <main className="grid min-h-screen place-items-center">Avataan oppimistilaa…</main>
        }
      >
        <SofiaPortal onSignOut={() => void logout()} signOutError={message} />
      </Suspense>
    );
  return (
    <main id="main-content" className="grid min-h-screen place-items-center p-4">
      <section className="panel w-full max-w-md space-y-5 p-8">
        <div className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <BookOpen />
        </div>
        <h1 className="text-3xl font-semibold">Opintopäiväkirja</h1>
        <p className="text-muted-foreground">
          Avaa oma oppimistilasi nimelläsi. Uusi laite hyväksytään vain ensimmäisellä
          käyttökerralla.
        </p>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void login();
          }}
        >
          <label className="block text-sm font-medium" htmlFor="profile-name">
            Käyttäjänimi
          </label>
          <input
            id="profile-name"
            type="text"
            autoComplete="username"
            placeholder="Oma nimi"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNeedsSetup(false);
              setSetupCode("");
              setMessage("");
            }}
            required
            className="w-full rounded-xl border bg-surface px-3 py-3"
          />
          {needsSetup && (
            <>
              <label className="block text-sm font-medium" htmlFor="device-setup">
                Laitteen käyttöönottoavain (vain ensimmäisellä kerralla)
              </label>
              <input
                id="device-setup"
                type="password"
                autoComplete="off"
                value={setupCode}
                onChange={(e) => setSetupCode(e.target.value)}
                required
                className="w-full rounded-xl border bg-surface px-3 py-3"
              />
            </>
          )}
          {message && (
            <p role="alert" className="text-sm text-destructive">
              {message}
            </p>
          )}
          <button
            disabled={busy}
            className="min-h-11 w-full rounded-xl bg-primary px-4 text-primary-foreground"
          >
            {busy ? "Avataan…" : "Jatka"}
          </button>
        </form>
      </section>
    </main>
  );
}
