import { useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useStore } from "../../store/AppStore";
import { signIn, signInWithGoogle, signUp } from "../account";
import { ART, Painting } from "../journal";
import { btn, input, label } from "../theme";

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "that email and password don’t match. try again, or create an account.",
  USER_ALREADY_EXISTS: "there’s already an account with that email. sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "there’s already an account with that email. sign in instead.",
  account_not_linked: "that email already has a password account. sign in with your password instead.",
  access_denied: "google sign-in was cancelled.",
};
const explain = (code?: string | null) => MESSAGES[code ?? ""] ?? "that didn’t work. please try again.";

export function SignInPage() {
  const { account } = useStore();
  const [params] = useSearchParams();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(params.has("error") ? explain(params.get("error")) : "");
  if (account) return <Navigate to="/" replace />;

  const run = async (work: () => Promise<unknown>, done?: () => void) => {
    setBusy(true);
    setError("");
    try {
      await work();
      done?.();
    } catch (e) {
      setError(explain((e as { code?: string }).code));
      setBusy(false);
    }
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const [name, email, password] = ["name", "email", "password"].map((k) => String(f.get(k) ?? ""));
    // a full load, so everything on screen belongs to the new account
    void run(
      () => (creating ? signUp(name.trim(), email, password) : signIn(email, password)),
      () => window.location.assign("/"),
    );
  };

  return (
    <main className="lv-root grid min-h-dvh place-items-center bg-(--paper) px-5 py-10 font-sans text-(--ink) antialiased">
      <div className="w-full max-w-[380px]">
        <Painting piece={ART.cup} className="mx-auto w-36" />
        <h1 className="mt-4 text-center font-journal text-[38px] leading-none tracking-[-0.02em]">{creating ? "start a journal" : "welcome back"}</h1>
        <p className={`${label} mt-2 text-center`}>your cafes, lists and reviews, kept in one place</p>

        <button type="button" disabled={busy} onClick={() => run(signInWithGoogle)} className={`${btn.ghost} mt-8 h-12! w-full text-[15px]!`}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
            <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10.1 10.1 0 0 1-4.4 6.6v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.1z" />
            <path fill="#34A853" d="M24 46c6 0 11-2 14.6-5.4l-7.1-5.5a13.3 13.3 0 0 1-19.8-7H4.3v5.7A22 22 0 0 0 24 46z" />
            <path fill="#FBBC05" d="M11.7 28.1a13.2 13.2 0 0 1 0-8.4V14H4.3a22 22 0 0 0 0 19.8z" />
            <path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.3 14l7.4 5.7A13.1 13.1 0 0 1 24 10.8z" />
          </svg>
          continue with google
        </button>

        <p className="my-6 flex items-center gap-3 text-[13px] text-(--muted) before:h-px before:flex-1 before:bg-(--rule) after:h-px after:flex-1 after:bg-(--rule)">or use email</p>

        <form onSubmit={submit} className="grid gap-4">
          {creating && (
            <label className="grid gap-1.5 text-[14px]">
              your name
              <input name="name" required maxLength={60} autoComplete="name" className={`${input} text-[16px]!`} />
            </label>
          )}
          <label className="grid gap-1.5 text-[14px]">
            email
            <input name="email" type="email" required autoComplete="email" className={`${input} text-[16px]! normal-case`} />
          </label>
          <label className="grid gap-1.5 text-[14px]">
            password
            <input name="password" type="password" required minLength={creating ? 8 : undefined} maxLength={128} autoComplete={creating ? "new-password" : "current-password"} className={`${input} text-[16px]! normal-case`} />
            {creating && <span className="text-[13px] text-(--muted)">at least 8 characters</span>}
          </label>
          <p role="alert" className="text-[14px] text-(--danger) empty:hidden">
            {error}
          </p>
          <button type="submit" disabled={busy} className={`${btn.accent} h-12! w-full text-[15px]!`}>
            {busy ? "one moment…" : creating ? "create account" : "sign in"}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-x-2 text-[14px] text-(--muted)">
          <span>{creating ? "already have an account?" : "new here?"}</span>
          <button
            type="button"
            className="font-medium text-(--seal) underline underline-offset-4"
            onClick={() => {
              setCreating(!creating);
              setError("");
            }}
          >
            {creating ? "sign in" : "create an account"}
          </button>
        </div>
        <Link to="/" className="mt-4 block text-center text-[14px] text-(--muted) underline underline-offset-4">
          look around the demo
        </Link>
      </div>
    </main>
  );
}
