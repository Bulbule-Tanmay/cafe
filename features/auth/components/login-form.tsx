"use client";

import { useState } from "react";
import { ArrowRight, Loader2, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginAction, resetPasswordAction } from "@/features/auth/actions";

interface LoginFormProps {
  returnUrl?: string;
  initialError?: string;
}

export function LoginForm({ returnUrl = "", initialError }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(initialError || "");
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (mode === "reset") {
      if (!email) {
        setError("Please enter your registered email address.");
        return;
      }
      setIsLoading(true);
      const res = await resetPasswordAction({ email });
      setIsLoading(false);
      if (!res.success) {
        setError(res.error || "Failed to send reset link.");
      } else {
        setResetSuccess(true);
      }
      return;
    }

    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    const result = await loginAction({ email, password, returnUrl });
    if (!result.success) {
      setIsLoading(false);
      setError(result.error || "Authentication failed.");
      return;
    }

    // Redirect to authorized destination
    if (result.data?.returnUrl) {
      window.location.href = result.data.returnUrl;
    } else {
      window.location.href = "/";
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium text-center">
          {error === "unauthorized"
            ? "Access denied. Insufficient role permissions."
            : error}
        </div>
      )}

      {resetSuccess ? (
        <div className="p-4 rounded-[8px] bg-[#F0FDF4] border border-[#BBF7D0] text-center space-y-2">
          <KeyRound className="w-6 h-6 text-[#16A34A] mx-auto" />
          <p className="text-xs font-semibold text-[#166534]">
            Password reset instructions dispatched.
          </p>
          <p className="text-[11px] text-[#15803D]">
            If an account exists for {email}, a recovery link has been delivered to your inbox.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setMode("login");
              setResetSuccess(false);
            }}
            className="mt-2 text-xs"
          >
            Return to Sign In
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Email Address
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. staff@cafemocha.in"
              required
              disabled={isLoading}
              autoComplete="email"
            />
          </div>

          {mode === "login" && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-ink">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("reset");
                    setError("");
                  }}
                  className="text-xs text-primary hover:underline font-medium"
                >
                  Forgot?
                </button>
              </div>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={isLoading}
                autoComplete="current-password"
              />
            </div>
          )}

          <Button type="submit" disabled={isLoading} className="w-full mt-2">
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                <span>{mode === "login" ? "Verifying Station..." : "Sending Link..."}</span>
              </>
            ) : mode === "login" ? (
              <>
                <span>Sign In to Terminal</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </>
            ) : (
              <span>Send Recovery Link</span>
            )}
          </Button>

          {mode === "reset" && (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className="w-full text-center text-xs text-muted hover:text-ink pt-1"
            >
              Cancel and return to sign in
            </button>
          )}
        </form>
      )}
    </div>
  );
}
