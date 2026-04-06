"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu, FiHash, FiCamera } from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface BankAccount {
  id: string;
  bankName: string;
  accountNo: string;
}

export default function CreateUTRPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [banks, setBanks] = useState<BankAccount[]>([]);
  const [selectedBank, setSelectedBank] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (token) {
      fetch(`${API_URL}/bank/list`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) setBanks(data.banks);
        })
        .catch(console.error);
    }
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!utrNumber) {
      setError("Please enter UTR number");
      return;
    }
    if (!amount) {
      setError("Please enter amount");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/utr/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bankAccountId: selectedBank || undefined,
          utrNumber,
          amount,
        }),
      });
      const data = await res.json();
      if (data.success) {
        router.replace("/utr/details");
      } else {
        setError(data.message || "Failed to create UTR");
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
        <h1 className="text-white text-lg font-semibold">Create UTR</h1>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        <form onSubmit={handleSubmit}>
          <div className="bg-card-bg border border-card-border rounded-2xl p-4">
            {/* Select Bank */}
            <p className="text-white font-bold text-xs uppercase tracking-wider mb-3">Select Bank</p>
            <div className="relative mb-5">
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="w-full bg-transparent border border-card-border rounded-xl px-4 py-3 text-white text-sm appearance-none"
              >
                <option value="" className="bg-[#0d1526]">Choose bank</option>
                {banks.map((bank) => (
                  <option key={bank.id} value={bank.id} className="bg-[#0d1526]">
                    {bank.bankName} (****{bank.accountNo.slice(-4)})
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            {/* UTR Number */}
            <p className="text-white font-bold text-xs uppercase tracking-wider mb-3">Enter UTR</p>
            <div className="flex items-center border border-card-border rounded-xl mb-5 overflow-hidden">
              <input
                type="text"
                placeholder="UTR Number"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                className="flex-1 text-white text-sm px-4 py-3 placeholder:text-muted"
              />
              <div className="px-3 text-muted">
                <FiHash size={18} />
              </div>
            </div>

            {/* Amount */}
            <p className="text-white font-bold text-xs uppercase tracking-wider mb-3">Enter Amount</p>
            <div className="flex items-center border border-card-border rounded-xl mb-5 overflow-hidden">
              <input
                type="text"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                inputMode="numeric"
                className="flex-1 text-white text-sm px-4 py-3 placeholder:text-muted"
              />
              <div className="px-3 text-muted">
                <FiCamera size={18} />
              </div>
            </div>

            {error && <p className="text-danger text-xs text-center mb-3">{error}</p>}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-card-border text-white font-semibold text-sm uppercase tracking-wider disabled:opacity-50 active:scale-[0.98] transition-transform mb-3"
            >
              {submitting ? "Submitting..." : "Submit UTR"}
            </button>

            {/* Cancel */}
            <button
              type="button"
              onClick={() => router.back()}
              className="w-full py-3 rounded-xl bg-red-500 text-white font-semibold text-sm active:scale-[0.98] transition-transform"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
