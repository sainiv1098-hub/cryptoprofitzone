"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { FiEye, FiEyeOff } from "react-icons/fi";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (phone.length < 10) {
      setError("Enter a valid 10-digit phone number");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setSubmitting(true);
    const result = await login(phone, password);
    setSubmitting(false);

    if (result.success) {
      router.replace("/home");
    } else {
      setError(result.message || "Login failed");
    }
  }

  return (
    <div className="flex flex-col min-h-screen w-full max-w-screen overflow-x-hidden bg-[#0b1120] px-5 pt-14 pb-6">
      {/* Logo */}
      <div className="flex flex-col items-center mb-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-cyan-400 rounded-lg flex items-center justify-center text-white font-bold text-base">
            F
          </div>
          <h1 className="text-2xl font-bold text-white">
            Abc<span className="text-primary-light">Pay</span>
          </h1>
        </div>
        <p className="text-muted text-xs">Fast &bull; Secure &bull; Trusted Payments</p>
        <h2 className="text-white text-xl font-bold mt-3">Login!</h2>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-1 mt-3">
        <div className="bg-card-bg border border-card-border rounded-2xl p-5 flex flex-col gap-4">
          {/* Phone */}
          <div className="flex items-center gap-3 border-b border-card-border pb-3">
            <span className="text-white font-semibold text-sm shrink-0">+91</span>
            <input
              type="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              className="flex-1 text-white text-sm placeholder:text-muted"
              inputMode="numeric"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3 border-b border-card-border pb-3">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 text-white text-sm placeholder:text-muted"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-muted shrink-0">
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
            <Link href="#" className="text-primary-light text-xs self-end">
              Forgot Password?
            </Link>
          </div>

          {error && <p className="text-danger text-xs text-center">{error}</p>}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform"
          >
            {submitting ? "Logging in..." : "Login"}
          </button>

          <div className="text-center text-muted text-xs">Or</div>

          {/* Signup link */}
          <p className="text-center text-muted text-xs">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-white underline font-medium">
              Signup
            </Link>
          </p>

          {/* Version */}
          <div className="flex justify-center">
            <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">
              2.0.1/PRD
            </span>
          </div>
        </div>
      </form>
    </div>
  );
}
