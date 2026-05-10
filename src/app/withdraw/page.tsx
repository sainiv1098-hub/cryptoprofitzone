"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu, FiAlertCircle, FiX, FiInfo } from "react-icons/fi";
import { BsBank2, BsCreditCard2Back } from "react-icons/bs";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface BankAccount {
  id: string;
  bankName: string;
  accountNo: string;
}

export default function WithdrawPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [withdrawType, setWithdrawType] = useState<"normal" | "crypto">("normal");
  const [amount, setAmount] = useState("");
  const [banks, setBanks] = useState<BankAccount[]>([]);
  const [selectedBank, setSelectedBank] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [exchangeRate, setExchangeRate] = useState("102.00");
  const [showBlockedModal, setShowBlockedModal] = useState(false);
  const [blockedInfo, setBlockedInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (token) {
      fetch(`${API_URL}/bank/list`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((d) => { if (d.success) setBanks(d.banks); })
        .catch(console.error);

      fetch(`${API_URL}/withdrawal/blocked-info`)
        .then((r) => r.json())
        .then((d) => { if (d.success) setBlockedInfo(d.info); })
        .catch(console.error);
    }
  }, [token]);

  useEffect(() => {
    if (withdrawType === "crypto") {
      fetch(`${API_URL}/deposit/exchange-rate`)
        .then((r) => r.json())
        .then((d) => { if (d.success) setExchangeRate(d.rate); })
        .catch(console.error);
    }
  }, [withdrawType]);

  async function handleSubmit() {
    setError("");
    if (!amount || parseFloat(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    if (withdrawType === "normal" && !selectedBank) {
      setError("Please select a bank");
      return;
    }
    if (withdrawType === "crypto" && !walletAddress) {
      setError("Please enter wallet address");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/withdrawal/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          type: withdrawType,
          amount,
          bankAccountId: withdrawType === "normal" ? selectedBank : undefined,
          walletAddress: withdrawType === "crypto" ? walletAddress : undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        router.replace("/home");
      } else {
        setError(data.message || "Failed to create withdrawal");
      }
    } catch {
      setError("Network error");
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

      {/* Blocked withdrawal info modal */}
      {showBlockedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6">
          <div className="w-full bg-card-bg border border-card-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <FiAlertCircle size={22} className="text-yellow-500" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">Note!</p>
                  <p className="text-muted text-[10px]">Security withdrawal info</p>
                </div>
              </div>
              <button onClick={() => setShowBlockedModal(false)} className="text-muted bg-card-border rounded-full p-1">
                <FiX size={18} />
              </button>
            </div>
            <p className="text-white text-sm leading-relaxed mb-5">{blockedInfo}</p>
            <button
              onClick={() => setShowBlockedModal(false)}
              className="w-full py-3 rounded-xl bg-green-500 text-white font-semibold text-sm active:scale-[0.98] transition-transform"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}

      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
          <FiMenu size={22} />
        </button>
        <h1 className="text-white text-lg font-semibold">Security Withdrawal</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        {/* Balance cards */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-card-bg border border-card-border rounded-2xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <BsCreditCard2Back size={16} className="text-green-400" />
              <span className="text-muted text-[10px]">Available Withdrawal</span>
            </div>
            <p className="text-white font-bold text-lg">{parseFloat(user.balance).toFixed(2)}</p>
          </div>
          <div className="bg-card-bg border border-card-border rounded-2xl p-3">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <FiAlertCircle size={16} className="text-red-500" />
                <span className="text-muted text-[10px]">Blocked Withdrawal</span>
              </div>
              <button onClick={() => setShowBlockedModal(true)}>
                <FiInfo size={16} className="text-red-500" />
              </button>
            </div>
            <p className="text-white font-bold text-lg">{parseFloat(user.wdrHold).toFixed(2)}</p>
          </div>
        </div>

        {/* Step 1: Withdrawal Type */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BsBank2 size={14} className="text-muted" />
              <p className="text-white font-bold text-xs uppercase tracking-wider">Select Withdrawal Type</p>
            </div>
            <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">STEP 1</span>
          </div>
          <div className="grid grid-cols-2 gap-0 border border-card-border rounded-xl overflow-hidden">
            <button
              onClick={() => setWithdrawType("normal")}
              className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold ${withdrawType === "normal" ? "bg-green-600 text-white" : "text-muted"}`}
            >
              <BsBank2 size={14} /> NORMAL
            </button>
            <button
              onClick={() => setWithdrawType("crypto")}
              className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold ${withdrawType === "crypto" ? "bg-green-600 text-white" : "text-muted"}`}
            >
              $ CRYPTO
            </button>
          </div>
        </div>

        {/* Step 2: Amount */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white font-bold text-xs uppercase tracking-wider">Enter Amount</p>
            <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">STEP 2</span>
          </div>
          <div className="flex items-center border border-card-border rounded-xl overflow-hidden mb-3">
            <span className="text-muted font-bold px-3 text-lg">{"\u20B9"}</span>
            <input
              type="text"
              placeholder="Enter Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              className="flex-1 text-white text-sm px-2 py-3.5 placeholder:text-muted"
            />
          </div>

          {withdrawType === "crypto" && (
            <div className="bg-[#1a2744] border border-card-border rounded-xl p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-white text-sm font-medium">Exchange</span>
              </div>
              <p className="text-green-400 text-xs">
                1 USDT = &#8377;{exchangeRate} &middot; updated at {new Date().toLocaleTimeString()}
              </p>
            </div>
          )}
        </div>

        {/* Step 3: Bank or Wallet */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white font-bold text-xs uppercase tracking-wider">
              {withdrawType === "crypto" ? "Enter Wallet Details" : "Enter Bank Details"}
            </p>
            <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">STEP 3</span>
          </div>

          {withdrawType === "normal" ? (
            <div className="relative">
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="w-full bg-transparent border border-card-border rounded-xl px-4 py-3.5 text-white text-sm appearance-none"
              >
                <option value="" className="bg-[#0d1526]">Select Bank</option>
                {banks.map((b) => (
                  <option key={b.id} value={b.id} className="bg-[#0d1526]">
                    {b.bankName} (****{b.accountNo.slice(-4)})
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center border border-card-border rounded-xl overflow-hidden mb-3">
                <div className="px-3 text-muted">
                  <BsCreditCard2Back size={18} />
                </div>
                <input
                  type="text"
                  placeholder="Crypto Wallet Address"
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  className="flex-1 text-white text-sm px-2 py-3.5 placeholder:text-muted"
                />
              </div>
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 flex items-start gap-2">
                <FiAlertCircle size={16} className="text-yellow-500 shrink-0 mt-0.5" />
                <p className="text-muted text-[10px] leading-relaxed">
                  Double-check chain/network before proceeding. Funds sent to the wrong address can&apos;t be recovered.
                </p>
              </div>
            </>
          )}
        </div>

        {error && <p className="text-danger text-xs text-center mb-3">{error}</p>}

        {/* Proceed */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-3.5 rounded-xl bg-card-border text-white font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform mb-2"
        >
          {submitting ? "Processing..." : "Proceed"}
        </button>

        <p className="text-muted text-[10px] text-center">
          Don&apos;t close the app during withdrawal processing. You can track status in History.
        </p>
      </div>
    </div>
  );
}
