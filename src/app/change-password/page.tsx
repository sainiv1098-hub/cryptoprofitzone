"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu, FiEye, FiEyeOff } from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ChangePasswordPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (currentPassword.length < 6) {
      setError("Current password must be at least 6 characters");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Password changed successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setError(data.message || "Failed to change password");
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#0b1120] w-full overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Header */}
      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
          <FiMenu size={22} />
        </button>
        <h1 className="text-white text-lg font-semibold">Reset Password</h1>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 flex items-center justify-center">
        <form onSubmit={handleSubmit} className="w-full">
          <div className="bg-card-bg border border-card-border rounded-2xl p-5">
            <p className="text-white font-bold text-sm uppercase tracking-wider mb-1">
              Change Password
            </p>
            <p className="text-muted text-xs mb-4 border-b border-card-border pb-4">
              Use a strong password with uppercase, lowercase, and a number.
            </p>

            <div className="flex flex-col gap-4 mb-5">
              {/* Current Password */}
              <div className="flex items-center border border-card-border rounded-xl overflow-hidden">
                <input
                  type={showCurrent ? "text" : "password"}
                  placeholder="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="flex-1 text-white text-sm px-4 py-3.5 placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="px-3 text-muted shrink-0"
                >
                  {showCurrent ? <FiEye size={18} /> : <FiEyeOff size={18} />}
                </button>
              </div>

              {/* New Password */}
              <div className="flex items-center border border-card-border rounded-xl overflow-hidden">
                <input
                  type={showNew ? "text" : "password"}
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="flex-1 text-white text-sm px-4 py-3.5 placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="px-3 text-muted shrink-0"
                >
                  {showNew ? <FiEye size={18} /> : <FiEyeOff size={18} />}
                </button>
              </div>

              {/* Confirm Password */}
              <div className="flex items-center border border-card-border rounded-xl overflow-hidden">
                <input
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="flex-1 text-white text-sm px-4 py-3.5 placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="px-3 text-muted shrink-0"
                >
                  {showConfirm ? <FiEye size={18} /> : <FiEyeOff size={18} />}
                </button>
              </div>
            </div>

            {error && <p className="text-danger text-xs text-center mb-3">{error}</p>}
            {success && <p className="text-success text-xs text-center mb-3">{success}</p>}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-card-border text-white font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform mb-3"
            >
              {submitting ? "Changing..." : "Change Password"}
            </button>

            {/* Cancel */}
            <button
              type="button"
              onClick={() => router.back()}
              className="w-full py-3.5 rounded-xl bg-red-500 text-white font-semibold text-sm active:scale-[0.98] transition-transform"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
