
import { useEffect, useState } from "react";
import AdminPanel from "./components/AdminPanel";
import AdminLogin from "./components/AdminLogin";
import Booking from "./components/Booking";
import Clinic from "./components/Clinic";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Services from "./components/Services";
import type { Lang } from "./i18n";
import { getValidAccessToken, signOut } from "./lib/auth";

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? "").replace(/\/+$/, "");
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

const isAdmin = () =>
  new URLSearchParams(window.location.search).get("admin") === "1";

function initialLang(): Lang {
  const saved = localStorage.getItem("lang");
  if (saved === "ar" || saved === "fr") return saved;
  return navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "fr";
}

function PasswordRecovery() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const hash = new URLSearchParams(window.location.hash.slice(1));
  const token = hash.get("access_token");
  const type = hash.get("type");
  const recoveryError = hash.get("error_description");

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!token || type !== "recovery") {
      setMessage("رابط الاستعادة غير صالح أو انتهت صلاحيته. أرسل رسالة جديدة.");
      return;
    }

    if (password.length < 8) {
      setMessage("كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.");
      return;
    }

    if (password !== confirm) {
      setMessage("كلمتا المرور غير متطابقتين.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.msg || "تعذر تغيير كلمة المرور.");
      }

      window.history.replaceState({}, document.title, window.location.pathname);
      setMessage("تم تغيير كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.");
      setTimeout(() => {
        window.location.href = `${window.location.pathname}?admin=1`;
      }, 1800);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "حدث خطأ.");
    } finally {
      setLoading(false);
    }
  }

  if (recoveryError) {
    return (
      <div className="mx-auto mt-20 max-w-md rounded-2xl bg-white p-8 text-center shadow">
        <h2 className="mb-4 text-xl font-bold">تعذر فتح رابط الاستعادة</h2>
        <p className="text-red-600">{decodeURIComponent(recoveryError.replace(/\+/g, " "))}</p>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 px-5 py-16">
      <form onSubmit={savePassword} className="mx-auto max-w-md space-y-5 rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-slate-800">تغيير كلمة المرور</h1>
        <p className="text-sm text-slate-500">أدخل كلمة المرور الجديدة لحساب الطبيب.</p>

        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="كلمة المرور الجديدة"
          className="w-full rounded-lg border p-3"
        />

        <input
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="أعد كتابة كلمة المرور"
          className="w-full rounded-lg border p-3"
        />

        {message && <p className="text-sm text-center text-red-600">{message}</p>}

        <button
          type="submit"
          disabled={loading || !token || type !== "recovery"}
          className="w-full rounded-lg bg-sky-700 p-3 font-bold text-white disabled:opacity-50"
        >
          {loading ? "جارٍ الحفظ..." : "حفظ كلمة المرور"}
        </button>
      </form>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(isAdmin());

  const isRecovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery"
    || window.location.hash.includes("error_description");

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("lang", lang);
  }, [lang]);

  useEffect(() => {
    if (!isAdmin() || isRecovery) return;

    getValidAccessToken()
      .then((token) => setAuthenticated(Boolean(token)))
      .catch(() => setAuthenticated(false))
      .finally(() => setChecking(false));
  }, [isRecovery]);

  const toggle = () => setLang((l) => (l === "ar" ? "fr" : "ar"));

  if (isRecovery) {
    return <PasswordRecovery />;
  }

  if (isAdmin()) {
    if (checking) {
      return <div className="p-8 text-center">جارٍ التحقق...</div>;
    }

    if (!authenticated) {
      return (
        <AdminLogin
          lang={lang}
          onLogin={() => setAuthenticated(true)}
        />
      );
    }

    return (
      <div>
        <div className="flex justify-end bg-slate-100 p-3">
          <button
            onClick={() => {
              signOut();
              setAuthenticated(false);
            }}
            className="rounded-lg bg-red-600 px-4 py-2 text-white"
          >
            تسجيل الخروج
          </button>
        </div>
        <AdminPanel lang={lang} onToggle={toggle} />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Header lang={lang} onToggle={toggle} />
      <main>
        <Hero lang={lang} />
        <Clinic lang={lang} />
        <Services lang={lang} />
        <Booking lang={lang} />
      </main>
      <Footer lang={lang} />
    </div>
  );
}
