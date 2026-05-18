import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="grid md:grid-cols-2">
          <div className="p-8 sm:p-10">
            <Suspense
              fallback={
                <div className="rounded-lg border bg-white p-6">Loading...</div>
              }
            >
              <LoginForm />
            </Suspense>
          </div>

          {/* Right illustration panel */}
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
                  id="grid"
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
              <rect width="800" height="800" fill="url(#grid)" />
            </svg>

            <div className="relative flex h-full flex-col justify-end p-10 text-white">
              <div className="max-w-sm">
                <div className="text-2xl font-semibold leading-snug">
                  Safety Reporting Portal
                </div>
                <div className="mt-2 text-sm/6 text-white/90">
                  Submit PDF reports and access admin documents securely.
                </div>
              </div>

              <div className="mt-10 flex gap-2">
                <span className="h-2 w-2 rounded-full bg-white/90" />
                <span className="h-2 w-2 rounded-full bg-white/50" />
                <span className="h-2 w-2 rounded-full bg-white/30" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
