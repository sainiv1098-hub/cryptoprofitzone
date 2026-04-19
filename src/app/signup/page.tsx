"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { FiEye, FiEyeOff, FiTag, FiUsers } from "react-icons/fi";

export default function SignupPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { signup } = useAuth();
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
    const result = await signup(phone, password, referralCode || undefined);
    setSubmitting(false);

    if (result.success) {
      router.replace("/home");
    } else {
      setError(result.message || "Signup failed");
    }
  }

  return (
    <div className="flex flex-col min-h-screen w-full max-w-screen overflow-x-hidden bg-[#0b1120] px-5 pt-10 pb-6">
      {/* Back button */}
      <button onClick={() => router.back()} className="text-white text-xl mb-5 self-start">
        &larr;
      </button>

      {/* Logo */}
      <div className="flex flex-col items-center mb-5">
        <div className="flex items-center gap-2 mb-2">
          <Image
            src="/cryptozonelogo.jpeg"
            alt="Crypto Profit Zone"
            width={40}
            height={40}
            className="w-10 h-10 rounded-lg object-cover"
            priority
          />
          <h1 className="text-2xl font-bold text-white">
            Crypto <span className="text-primary-light">Profit Zone</span>
          </h1>
        </div>
        <p className="text-muted text-xs">Fast &bull; Secure &bull; Trusted Payments</p>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-2 mb-6">
        <div className="flex items-center gap-1.5">
          <span className="w-6 h-6 rounded-full bg-success text-white text-[10px] flex items-center justify-center font-bold">
            1
          </span>
          <span className="text-white text-xs font-medium">Phone</span>
        </div>
        <div className="w-6 h-px bg-muted" />
        <div className="flex items-center gap-1.5">
          <span className="w-6 h-6 rounded-full bg-muted/30 text-muted text-[10px] flex items-center justify-center font-bold">
            2
          </span>
          <span className="text-muted text-xs">Set Password</span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-1">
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

          {/* Referral banner */}
          <div className="flex items-center gap-3 bg-[#1a2744] rounded-xl p-2.5">
            <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <FiUsers className="text-primary-light" size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-medium">Got a referral code?</p>
              <p className="text-muted text-[10px]">Use it now if a friend invited you.</p>
            </div>
          </div>

          {/* Referral code */}
          <div className="flex items-center gap-3 border-b border-card-border pb-3">
            <input
              type="text"
              placeholder="Referral code (optional)"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              className="flex-1 text-white text-sm placeholder:text-muted"
            />
            <FiTag className="text-muted shrink-0" size={18} />
          </div>

          {error && <p className="text-danger text-xs text-center">{error}</p>}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform"
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>

          {/* Login link */}
          <p className="text-center text-muted text-xs">
            Already have an account?{" "}
            <Link href="/login" className="text-white underline font-medium">
              Login
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
