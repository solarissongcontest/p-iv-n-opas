import { useCallback, useEffect, useRef, useState } from "react";
import { emptyState, mergeState, type StudentState } from "./state";

const key = "opk.student.sofia.v1";
function load(): StudentState {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as StudentState) : emptyState();
  } catch {
    return emptyState();
  }
}
export function useStudentState() {
  const [state, setState] = useState<StudentState>(emptyState);
  const [status, setStatus] = useState<"local" | "syncing" | "saved">("local");
  const [loaded, setLoaded] = useState(false);
  const current = useRef(state);
  const active = useRef(false);
  const requestInFlight = useRef(false);
  const commit = useCallback((next: StudentState) => {
    current.current = next;
    setState(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* local storage may be unavailable */
    }
  }, []);
  const update = useCallback(
    (fn: (old: StudentState) => StudentState) => {
      commit(fn(current.current));
      setStatus("local");
    },
    [commit],
  );
  const sync = useCallback(async () => {
    if (!navigator.onLine || requestInFlight.current || !active.current) return;
    requestInFlight.current = true;
    setStatus("syncing");
    const snapshot = current.current;
    try {
      const response = await fetch("/api/sofia-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(snapshot),
      });
      if (!response.ok) throw Error("sync");
      const data = (await response.json()) as { state: StudentState };
      if (!active.current) return;
      const changed = current.current !== snapshot;
      commit(mergeState(current.current, data.state));
      setStatus(changed ? "local" : "saved");
    } catch {
      if (active.current) setStatus("local");
    } finally {
      requestInFlight.current = false;
    }
  }, [commit]);
  useEffect(() => {
    active.current = true;
    commit(load());
    setLoaded(true);
    void sync();
    const onOnline = () => void sync();
    window.addEventListener("online", onOnline);
    const interval = window.setInterval(onOnline, 15000);
    return () => {
      active.current = false;
      window.removeEventListener("online", onOnline);
      window.clearInterval(interval);
    };
  }, [commit, sync]);
  useEffect(() => {
    if (!loaded || status !== "local") return;
    const timeout = window.setTimeout(() => void sync(), 800);
    return () => window.clearTimeout(timeout);
  }, [state, loaded, status, sync]);
  return { state, update, status, loaded, sync };
}
