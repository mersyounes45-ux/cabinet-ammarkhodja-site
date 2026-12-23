
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? "").replace(/\/+$/, "");
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

const SESSION_KEY = "clinic_admin_session";

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: {
    id: string;
    email?: string;
  };
}

function saveSession(session: AuthSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const session = JSON.parse(raw) as AuthSession;

    if (
      !session.access_token ||
      !session.refresh_token ||
      !session.user?.id
    ) {
      signOut();
      return null;
    }

    return session;
  } catch {
    signOut();
    return null;
  }
}

export async function signIn(
  email: string,
  password: string
): Promise<AuthSession> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("إعدادات Supabase غير مكتملة.");
  }

  const response = await fetch(
    `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
      },
      body: JSON.stringify({
        email: email.trim(),
        password,
      }),
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.msg ||
      data?.message ||
      data?.error_description ||
      data?.error ||
      "تعذر تسجيل الدخول.";

    throw new Error(`Supabase (${response.status}): ${message}`);
  }

  if (!data?.access_token || !data?.refresh_token || !data?.user?.id) {
    throw new Error("بيانات الجلسة المستلمة غير مكتملة.");
  }

  const session: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
    user: data.user,
  };

  saveSession(session);
  return session;
}

export async function getValidAccessToken(): Promise<string | null> {
  const session = getSession();

  if (!session) return null;

  if (session.expires_at > Math.floor(Date.now() / 1000) + 60) {
    return session.access_token;
  }

  const response = await fetch(
    `${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
      },
      body: JSON.stringify({
        refresh_token: session.refresh_token,
      }),
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.access_token || !data?.refresh_token) {
    signOut();
    return null;
  }

  const renewed: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
    user: data.user,
  };

  saveSession(renewed);
  return renewed.access_token;
}

export function signOut(): void {
  localStorage.removeItem(SESSION_KEY);
}
