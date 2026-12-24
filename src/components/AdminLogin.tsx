
import { useState } from "react";
import { signIn } from "../lib/auth";

interface Props {
  onLogin: () => void;
  lang: "ar" | "fr";
}

export default function AdminLogin({ onLogin, lang }: Props) {
  const [email, setEmail] = useState("cabinetamarkhoja@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isArabic = lang === "ar";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signIn(email.trim(), password);
      onLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg"
      >
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🦷</div>
          <h1 className="text-2xl font-bold text-slate-800">
            {isArabic ? "دخول الطبيب" : "Connexion médecin"}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isArabic ? "يرجى إدخال بيانات الدخول" : "Veuillez saisir vos identifiants"}
          </p>
        </div>

        <label className="block mb-2 text-sm font-medium text-slate-700">
          {isArabic ? "البريد الإلكتروني" : "Adresse e-mail"}
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="username"
          className="w-full rounded-lg border border-slate-300 p-3 mb-5"
          dir="ltr"
        />

        <label className="block mb-2 text-sm font-medium text-slate-700">
          {isArabic ? "كلمة المرور" : "Mot de passe"}
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          className="w-full rounded-lg border border-slate-300 p-3 mb-5"
          dir="ltr"
        />

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading
            ? (isArabic ? "جارٍ الدخول..." : "Connexion...")
            : (isArabic ? "تسجيل الدخول" : "Se connecter")}
        </button>
      </form>
    </main>
  );
}
