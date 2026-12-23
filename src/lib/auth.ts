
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

function checkConfig() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("إعدادات Supabase غير موجودة. تحقق من متغيرات الاتصال.");
  }
}

function saveSession(session: AuthSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): AuthSession | null {
  try {
    const value = localStorage.getItem(SESSION_KEY);
    if (!value) return null;

    const session = JSON.parse(value) as AuthSession;

    if (!session.access_token || !session.refresh_token || !session.user?.id) {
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
  checkConfig();

  const response = await fetch(
    `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 400 || response.status === 401) {
      throw new Error("Supabase رفض البريد أو كلمة المرور. تحقق من بيانات الدخول والمشروع المتصل.");
    }

    throw new Error(
      data.msg ||
      data.message ||
      data.error_description ||
      `خطأ في تسجيل الدخول (${response.status})`
    );
  }

  if (!data.access_token || !data.refresh_token || !data.user?.id) {
    throw new Error("لم يرجع Supabase بيانات جلسة صحيحة.");
  }

  const session: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + data.expires_in,
    user: data.user,
  };

  saveSession(session);
  return session;
}

export async function getValidAccessToken(): Promise<string | null> {
  checkConfig();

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

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.access_token || !data.refresh_token) {
    signOut();
    return null;
  }

  const renewed: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + data.expires_in,
    user: data.user,
  };

  saveSession(renewed);
  return renewed.access_token;
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
}
