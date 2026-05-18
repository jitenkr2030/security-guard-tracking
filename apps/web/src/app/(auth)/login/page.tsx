"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/instant";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await db.auth.sendMagicCode({ email: email.trim() });
      setStep("code");
    } catch (err: any) {
      setError(err?.body?.message || "Failed to send code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await db.auth.signInWithMagicCode({
        email: email.trim(),
        code: code.trim(),
      });
      router.replace("/overview");
    } catch (err: any) {
      setError(err?.body?.message || "Invalid code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md px-8">
      {/* Logo */}
      <div className="mb-12">
        <h1 className="font-display text-4xl font-extrabold text-text-primary tracking-tight">
          GuardTrack
        </h1>
        <p className="text-text-muted text-sm tracking-widest uppercase mt-1">
          Control Room Dashboard
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-red-950/40 border border-red-900/50">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Email Step */}
      {step === "email" && (
        <form onSubmit={handleSendCode} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="supervisor@company.com"
              className="w-full bg-bg-surface border border-bg-elevated rounded-xl px-4 py-3.5 text-text-primary placeholder:text-text-disabled focus:outline-none focus:border-accent transition-colors"
              autoFocus
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="w-full bg-accent hover:bg-accent-hover text-bg font-bold py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Sending..." : "Send Code"}
          </button>
        </form>
      )}

      {/* Code Step */}
      {step === "code" && (
        <form onSubmit={handleVerifyCode} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
              Verification Code
            </label>
            <p className="text-text-muted text-sm mb-3">
              Sent to <span className="text-text-primary">{email}</span>
            </p>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              className="w-full bg-bg-surface border border-bg-elevated rounded-xl px-4 py-3.5 text-text-primary text-2xl font-bold tracking-[0.5em] text-center focus:outline-none focus:border-accent transition-colors"
              autoFocus
              maxLength={6}
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading || code.length < 6}
            className="w-full bg-accent hover:bg-accent-hover text-bg font-bold py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Verifying..." : "Sign In"}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setCode("");
              setError(null);
            }}
            className="w-full text-text-muted hover:text-text-secondary text-sm transition-colors"
          >
            Use a different email
          </button>
        </form>
      )}
    </div>
  );
}
