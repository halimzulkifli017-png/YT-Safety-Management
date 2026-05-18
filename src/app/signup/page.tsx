"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const supabase = supabaseBrowser();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }

    // If email confirmations are enabled, user may need to confirm first.
    if (!data.session) {
      setMessage(
        "Signup successful. Please check your email to confirm your account, then login.",
      );
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="grid md:grid-cols-2">
          {/* Left form panel */}
          <div className="p-8 sm:p-10">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                YT
              </div>
              <div className="text-sm font-semibold">
                Yuk Tung Safety Management
              </div>
            </div>

            <h1 className="mt-8 text-3xl font-semibold tracking-tight">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              Sign up with email and password
            </p>

            <form className="mt-6 space-y-4" onSubmit={onSubmit}>
              <div className="space-y-1">
                <label className="text-sm font-medium">Email address</label>
                <input
                  className="w-full rounded-md border px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Password</label>
                <input
                  className="w-full rounded-md border px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
                <div className="text-xs text-zinc-500">
                  Minimum 6 characters.
                </div>
              </div>

              {error ? (
                <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                  {error}
                </div>
              ) : null}

              {message ? (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                  {message}
                </div>
              ) : null}

              <button
                className="w-full rounded-md bg-emerald-600 px-3 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
                type="submit"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-zinc-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-emerald-700 underline-offset-4 hover:underline"
              >
                Login
              </Link>
            </div>
          </div>

          {/* Right illustration panel (same style as login) */}
          <div className="relative hidden md:block">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-green-600 to-lime-500" />
            <svg
              className="absolute inset-0 h-full w-full opacity-20"
              viewBox="0 0 800 800"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id="grid2"
                  width="64"
                  height="64"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 64 0 L 0 0 0 64"
                    stroke="white"
                    strokeWidth="1"
                    opacity="0.35"
                  />
                  <circle cx="8" cy="8" r="2" fill="white" opacity="0.35" />
                </pattern>
              </defs>
              <rect width="800" height="800" fill="url(#grid2)" />
            </svg>

            <div className="relative flex h-full flex-col justify-end p-10 text-white">
              <div className="max-w-sm">
                <div className="text-2xl font-semibold leading-snug">
                  Create an account
                </div>
                <div className="mt-2 text-sm/6 text-white/90">
                  Access your dashboard to submit reports and download safety
                  documents.
                </div>
              </div>

              <div className="mt-10 flex gap-2">
                <span className="h-2 w-2 rounded-full bg-white/50" />
                <span className="h-2 w-2 rounded-full bg-white/90" />
                <span className="h-2 w-2 rounded-full bg-white/30" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
