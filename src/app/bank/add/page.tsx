"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { FiArrowLeft } from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function AddBankPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(false);

  const [form, setForm] = useState({
    accountNo: "",
    upiId: "",
    accountHolderName: "",
    ifscCode: "",
    bankName: "",
    bankBranch: "",
    bankAddress: "",
    maxWithdrawalAmount: "",
    phone: "",
  });

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.accountNo || !form.accountHolderName || !form.ifscCode || !form.bankName) {
      setError("Please fill all required fields");
      return;
    }
    if (!agreed) {
      setError("Please agree to the terms");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/bank/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        router.replace("/bank");
      } else {
        setError(data.message || "Failed to add bank");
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
      {/* Header */}
      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => router.back()}>
          <FiArrowLeft size={22} />
        </button>
        <h1 className="text-white text-lg font-semibold">Add Bank</h1>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        <div className="bg-card-bg border border-card-border rounded-2xl p-4">
          <p className="text-white font-bold text-xs uppercase tracking-wider mb-4">
            Add Bank Account
          </p>

          <div className="flex flex-col gap-3">
            <FormInput
              placeholder="Account No."
              value={form.accountNo}
              onChange={(v) => updateField("accountNo", v.replace(/\D/g, ""))}
              inputMode="numeric"
            />
            <FormInput
              placeholder="UPI ID"
              value={form.upiId}
              onChange={(v) => updateField("upiId", v)}
            />
            <FormInput
              placeholder="Account Holder Name"
              value={form.accountHolderName}
              onChange={(v) => updateField("accountHolderName", v)}
            />
            <FormInput
              placeholder="IFSC Code"
              value={form.ifscCode}
              onChange={(v) => updateField("ifscCode", v.toUpperCase())}
            />
            <FormInput
              placeholder="Bank Name"
              value={form.bankName}
              onChange={(v) => updateField("bankName", v)}
            />
            <FormInput
              placeholder="Bank Branch"
              value={form.bankBranch}
              onChange={(v) => updateField("bankBranch", v)}
            />
            <FormInput
              placeholder="Bank Address"
              value={form.bankAddress}
              onChange={(v) => updateField("bankAddress", v)}
            />
            <FormInput
              placeholder="Max Withdrawal Amount"
              value={form.maxWithdrawalAmount}
              onChange={(v) => updateField("maxWithdrawalAmount", v.replace(/\D/g, ""))}
              inputMode="numeric"
            />
            <div className="flex items-center border border-card-border rounded-xl overflow-hidden">
              <span className="text-muted text-sm px-3 shrink-0 border-r border-card-border py-3">
                +91
              </span>
              <input
                type="tel"
                placeholder="Phone No."
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                inputMode="numeric"
                className="flex-1 text-white text-sm px-3 py-3 placeholder:text-muted"
              />
            </div>
          </div>

          {/* Checkbox */}
          <label className="flex items-start gap-3 mt-5">
            <button
              type="button"
              onClick={() => setAgreed(!agreed)}
              className={`w-5 h-5 shrink-0 mt-0.5 rounded border-2 flex items-center justify-center ${
                agreed
                  ? "bg-yellow-500 border-yellow-500"
                  : "border-card-border"
              }`}
            >
              {agreed && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
            <span className="text-xs leading-relaxed">
              <span className="text-yellow-400 font-semibold">IMPORTANT: </span>
              <span className="text-muted">
                To ensure successful activation, use the SIM associated with the provided phone number in the same device.
              </span>
            </span>
          </label>

          {error && <p className="text-danger text-xs text-center mt-3">{error}</p>}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-5 py-3 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform"
          >
            {submitting ? "Adding..." : "Verify & Add Bank Account"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FormInput({
  placeholder,
  value,
  onChange,
  inputMode,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  inputMode?: "numeric" | "text";
}) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      inputMode={inputMode || "text"}
      className="w-full border border-card-border rounded-xl px-4 py-3 text-white text-sm placeholder:text-muted"
    />
  );
}
