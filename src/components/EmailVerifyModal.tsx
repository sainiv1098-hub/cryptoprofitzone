"use client";

import { useState } from "react";
import { FiMail } from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Props {
  token: string;
  onVerified: () => void;
}

export default function EmailVerifyModal({ token, onVerified }: Props) {
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !email.includes("@")) {
      setError("Enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/send-email-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        setStep("otp");
      } else {
        setError(data.message || "Failed to send OTP");
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (otp.length !== 6) {
      setError("Enter the 6-digit code");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/verify-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ otp }),
      });
      const data = await res.json();
      if (data.success) {
        onVerified();
      } else {
        setError(data.message || "Invalid OTP");
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full bg-card-bg border-t border-card-border rounded-t-3xl p-5 pb-8 animate-slide-up">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <FiMail className="text-primary-light" size={18} />
          </div>
          <div>
            <h3 className="text-white font-semibold text-base">Verify Email</h3>
            <p className="text-muted text-[10px]">Required to use Crypto Profit Zone</p>
          </div>
        </div>

        {step === "email" ? (
          <form onSubmit={handleSendOtp} className="flex flex-col gap-3">
            <p className="text-muted text-xs">
              Enter your email address. We&apos;ll send a verification code.
            </p>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#1a2744] border border-card-border rounded-xl px-4 py-3 text-white text-sm placeholder:text-muted"
              autoFocus
            />
            {error && <p className="text-danger text-xs">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform"
            >
              {loading ? "Sending..." : "Send Verification Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-3">
            <p className="text-muted text-xs">
              Enter the 6-digit code sent to <span className="text-white">{email}</span>
            </p>
            <input
              type="text"
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="w-full bg-[#1a2744] border border-card-border rounded-xl px-4 py-3 text-white text-center text-xl tracking-[0.4em] placeholder:text-muted placeholder:text-sm placeholder:tracking-normal"
              inputMode="numeric"
              autoFocus
            />
            {error && <p className="text-danger text-xs">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform"
            >
              {loading ? "Verifying..." : "Verify"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setError("");
              }}
              className="text-muted text-xs text-center"
            >
              Change email address
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
