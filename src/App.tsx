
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
import { getValidAccessToken } from "./lib/auth";

const isAdmin = () =>
  new URLSearchParams(window.location.search).get("admin") === "1";

function initialLang(): Lang {
  const saved = localStorage.getItem("lang");
  if (saved === "ar" || saved === "fr") return saved;
  return navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "fr";
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(isAdmin());

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("lang", lang);
  }, [lang]);

  useEffect(() => {
    if (!isAdmin()) return;

    getValidAccessToken()
      .then((token) => setAuthenticated(Boolean(token)))
      .catch(() => setAuthenticated(false))
      .finally(() => setChecking(false));
  }, []);

  const toggle = () => setLang((l) => (l === "ar" ? "fr" : "ar"));

  if (isAdmin()) {
    if (checking) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          جارٍ التحقق من تسجيل الدخول...
        </div>
      );
    }

    if (!authenticated) {
      return (
        <AdminLogin
          lang={lang}
          onLogin={() => setAuthenticated(true)}
        />
      );
    }

    return <AdminPanel lang={lang} onToggle={toggle} />;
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
