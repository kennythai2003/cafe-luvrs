// who is using the app: loads the account before the first screen, and signs people in and out.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { fetchMe, send, type AccountData } from "../lib/api";
import { AppStoreProvider } from "../store/AppStore";
import { useToasts } from "../store/Toasts";

export function AccountGate({ children }: { children: ReactNode }) {
  const { toast } = useToasts();
  // undefined while loading, null when signed out
  const [account, setAccount] = useState<AccountData | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    fetchMe()
      .then((me) => alive && setAccount(me))
      .catch((error) => {
        if (!alive) return;
        console.warn("could not load your account", error);
        toast("couldn’t reach the server, so this is the demo", { tone: "error" });
        setAccount(null);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSyncError = useCallback(() => {
    toast("that didn’t save to your account. please try again", { tone: "error" });
    fetchMe()
      .then((me) => (me ? setAccount(me) : window.location.assign("/sign-in")))
      .catch(() => {});
  }, [toast]);

  if (account === undefined) return <div className="lv-root min-h-screen bg-(--paper)" aria-busy="true" />;
  return (
    <AppStoreProvider key={account?.user.id ?? "demo"} account={account ?? undefined} onSyncError={onSyncError}>
      {children}
    </AppStoreProvider>
  );
}

export const signIn = (email: string, password: string) => send("POST", "/api/auth/sign-in/email", { email, password });
export const signUp = (name: string, email: string, password: string) => send("POST", "/api/auth/sign-up/email", { name, email, password });

export async function signInWithGoogle() {
  const { url } = (await send("POST", "/api/auth/sign-in/social", { provider: "google", callbackURL: "/", errorCallbackURL: "/sign-in" })) as { url: string };
  window.location.assign(url);
}

export async function signOut() {
  await send("POST", "/api/auth/sign-out", {});
  window.location.assign("/");
}
