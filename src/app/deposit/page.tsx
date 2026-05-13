"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu } from "react-icons/fi";
import { BsBank2, BsQrCodeScan } from "react-icons/bs";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Channel {
  id: string;
  name: string;
  type: string;
  minAmount: number;
  maxAmount: number;
}

export default function DepositPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [depositType, setDepositType] = useState<"normal" | "crypto">("normal");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "bank">("upi");
  const [cryptoType, setCryptoType] = useState<"bep20" | "trc20">("bep20");
  const [channels, setChannels] = useState<Channel[]>([]);
  const [exchangeRate, setExchangeRate] = useState("102.00");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  // Fetch channels for min/max display
  useEffect(() => {
    const type = depositType === "crypto" ? "crypto" : paymentMethod;
    fetch(`${API_URL}/deposit/channels?type=${type}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setChannels(d.channels);
      })
      .catch(console.error);
  }, [depositType, paymentMethod]);

  // Fetch exchange rate for crypto
  useEffect(() => {
    if (depositType === "crypto") {
      fetch(`${API_URL}/deposit/exchange-rate`)
        .then((r) => r.json())
        .then((d) => { if (d.success) setExchangeRate(d.rate); })
        .catch(console.error);
    }
  }, [depositType]);

  function handleProceed() {
    setError("");
    if (!amount || parseFloat(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    const amt = parseFloat(amount);
    if (channels.length > 0 && !channels.some(ch => amt >= ch.minAmount && amt <= ch.maxAmount)) {
      setError(`No channel available for this amount. Valid range: ${minAmount?.toLocaleString() ?? "500"} – ${maxAmount?.toLocaleString() ?? "200000"}`);
      return;
    }

    const method = depositType === "crypto" ? cryptoType : paymentMethod;
    const params = new URLSearchParams({
      type: depositType,
      amount,
      method,
    });

    router.push(`/deposit/payment?${params.toString()}`);
  }

  const quickAmounts = depositType === "normal" ? ["10K", "20K", "40K", "80K"] : ["100", "200", "500", "1K"];
  const quickValues = depositType === "normal" ? [10000, 20000, 40000, 80000] : [100, 200, 500, 1000];
  const minAmount = channels.length > 0 ? Math.min(...channels.map(c => c.minAmount)) : null;
  const maxAmount = channels.length > 0 ? Math.max(...channels.map(c => c.maxAmount)) : null;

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

      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
          <FiMenu size={22} />
        </button>
        <h1 className="text-white text-lg font-semibold">Add Security Deposit</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        {/* Step 1: Deposit Type */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white font-bold text-xs uppercase tracking-wider">Select Deposit Type</p>
            <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">STEP 1</span>
          </div>
          <div className="grid grid-cols-2 gap-0 border border-card-border rounded-xl overflow-hidden">
            <button
              onClick={() => { setDepositType("normal"); setPaymentMethod("upi"); }}
              className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold ${depositType === "normal" ? "bg-green-600 text-white" : "text-muted"}`}
            >
              <BsBank2 size={16} /> NORMAL
            </button>
            <button
              onClick={() => setDepositType("crypto")}
              className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold ${depositType === "crypto" ? "bg-green-600 text-white" : "text-muted"}`}
            >
              $ CRYPTO
            </button>
          </div>
        </div>

        {/* Step 2: Amount */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white font-bold text-xs uppercase tracking-wider">
              Enter Amount {depositType === "crypto" ? "(USDT)" : "(INR)"}
            </p>
            <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">STEP 2</span>
          </div>

          <div className="flex items-center border border-card-border rounded-xl overflow-hidden mb-3">
            <span className="text-muted font-bold px-3 text-lg">{depositType === "crypto" ? "$" : "\u20B9"}</span>
            <input
              type="text"
              placeholder={depositType === "crypto" ? "Enter USDT" : "Enter Amount"}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              className="flex-1 text-white text-sm px-2 py-3.5 placeholder:text-muted"
            />
          </div>

          <div className="grid grid-cols-4 gap-2 mb-3">
            {quickAmounts.map((label, i) => (
              <button
                key={label}
                onClick={() => setAmount(String(quickValues[i]))}
                className="border border-card-border rounded-xl py-2.5 text-white text-sm font-medium text-center active:bg-card-border"
              >
                {label}
              </button>
            ))}
          </div>

          {depositType === "crypto" && (
            <div className="bg-[#1a2744] border border-card-border rounded-xl p-3 mb-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-white text-sm font-medium">Exchange</span>
              </div>
              <p className="text-green-400 text-xs">
                1 USDT = &#8377;{exchangeRate} &middot; updated at {new Date().toLocaleTimeString()}
              </p>
            </div>
          )}

          <p className="text-muted text-xs text-center">
            (Min Amount: {minAmount?.toLocaleString() ?? "500"} | Max Amount: {maxAmount?.toLocaleString() ?? "200000"})
          </p>
        </div>

        {/* Step 3: Payment Option */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white font-bold text-xs uppercase tracking-wider">Select Payment Option</p>
            <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">STEP 3</span>
          </div>

          {depositType === "normal" ? (
            <div className="grid grid-cols-2 gap-0 border border-card-border rounded-xl overflow-hidden">
              <button
                onClick={() => setPaymentMethod("upi")}
                className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold ${paymentMethod === "upi" ? "bg-green-600 text-white" : "text-muted"}`}
              >
                <BsQrCodeScan size={16} /> UPI
              </button>
              <button
                onClick={() => setPaymentMethod("bank")}
                className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold ${paymentMethod === "bank" ? "bg-green-600 text-white" : "text-muted"}`}
              >
                <BsBank2 size={16} /> BANK
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setCryptoType("bep20")}
                className={`flex items-center gap-3 border rounded-xl p-3 ${
                  cryptoType === "bep20" ? "border-green-500 bg-green-500/10" : "border-card-border"
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${cryptoType === "bep20" ? "border-green-500" : "border-muted"}`}>
                  {cryptoType === "bep20" && <div className="w-2.5 h-2.5 rounded-full bg-green-500" />}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">USDT BEP20</p>
                  <p className="text-muted text-[10px]">Binance Smart Chain (BSC)</p>
                </div>
              </button>
              <button
                onClick={() => setCryptoType("trc20")}
                className={`flex items-center gap-3 border rounded-xl p-3 ${
                  cryptoType === "trc20" ? "border-green-500 bg-green-500/10" : "border-card-border"
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${cryptoType === "trc20" ? "border-green-500" : "border-muted"}`}>
                  {cryptoType === "trc20" && <div className="w-2.5 h-2.5 rounded-full bg-green-500" />}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">USDT TRC20</p>
                  <p className="text-muted text-[10px]">Tron Network</p>
                </div>
              </button>
            </div>
          )}
        </div>

        {error && <p className="text-danger text-xs text-center mb-3">{error}</p>}

        {/* Proceed button */}
        <button
          onClick={handleProceed}
          className="w-full py-3.5 rounded-xl bg-green-600 text-white font-semibold text-sm active:scale-[0.98] transition-transform mb-2"
        >
          Proceed
        </button>

        <p className="text-muted text-[10px] text-center">
          You&apos;ll see payment details on the next page.
        </p>
      </div>
    </div>
  );
}
