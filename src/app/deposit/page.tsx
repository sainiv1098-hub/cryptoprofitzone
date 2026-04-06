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
  upiId: string | null;
  qrCodeUrl: string | null;
  bankAccountNo: string | null;
  bankIfsc: string | null;
  bankName: string | null;
  bankHolderName: string | null;
  walletAddress: string | null;
}

export default function DepositPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [depositType, setDepositType] = useState<"normal" | "crypto">("normal");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "bank">("upi");
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string>("");
  const [exchangeRate, setExchangeRate] = useState("102.00");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  // Fetch channels when type or payment method changes
  useEffect(() => {
    const type = depositType === "crypto" ? "crypto" : paymentMethod;
    fetch(`${API_URL}/deposit/channels?type=${type}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setChannels(d.channels);
          if (d.channels.length > 0) setSelectedChannel(d.channels[0].id);
          else setSelectedChannel("");
        }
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

  async function handleSubmit() {
    setError("");
    if (!amount || parseFloat(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    const ch = channels.find((c) => c.id === selectedChannel);
    if (ch && (parseFloat(amount) < ch.minAmount || parseFloat(amount) > ch.maxAmount)) {
      setError(`Amount must be between ${ch.minAmount.toLocaleString()} and ${ch.maxAmount.toLocaleString()}`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/deposit/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          type: depositType,
          amount,
          channelId: selectedChannel || undefined,
          paymentMethod: depositType === "normal" ? paymentMethod : "crypto",
        }),
      });
      const data = await res.json();
      if (data.success) {
        router.replace("/home");
      } else {
        setError(data.message || "Failed to create deposit");
      }
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  }

  const quickAmounts = depositType === "normal" ? ["10K", "20K", "40K", "80K"] : ["100", "200", "500", "1K"];
  const quickValues = depositType === "normal" ? [10000, 20000, 40000, 80000] : [100, 200, 500, 1000];
  const selectedCh = channels.find((c) => c.id === selectedChannel);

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
            (Min Amount: {selectedCh?.minAmount?.toLocaleString() || "500"} | Max Amount: {selectedCh?.maxAmount?.toLocaleString() || "200000"})
          </p>
        </div>

        {/* Step 3: Payment Method (Normal only) */}
        {depositType === "normal" && (
          <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-white font-bold text-xs uppercase tracking-wider">Select Payment Options</p>
              <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">STEP 3</span>
            </div>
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
          </div>
        )}

        {/* Step 4 (Normal): Show UPI QR or Bank details */}
        {depositType === "normal" && (
          <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-white font-bold text-xs uppercase tracking-wider">
                {paymentMethod === "upi" ? "Payment QR" : "Bank Details"}
              </p>
              <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">STEP 4</span>
            </div>

            {channels.length === 0 ? (
              <p className="text-muted text-xs">No payment details available. Contact admin.</p>
            ) : paymentMethod === "upi" ? (
              /* UPI: show QR and UPI ID from admin */
              <div className="flex flex-col items-center gap-3">
                {channels[0]?.qrCodeUrl ? (
                  <img
                    src={channels[0].qrCodeUrl}
                    alt="UPI QR Code"
                    className="w-48 h-48 rounded-xl bg-white p-2 object-contain"
                  />
                ) : (
                  <div className="w-48 h-48 rounded-xl bg-[#1a2744] border border-card-border flex items-center justify-center">
                    <BsQrCodeScan size={60} className="text-muted" />
                  </div>
                )}
                {channels[0]?.upiId && (
                  <div className="bg-[#1a2744] border border-card-border rounded-xl px-4 py-2.5 w-full text-center">
                    <p className="text-muted text-[10px] mb-0.5">UPI ID</p>
                    <p className="text-white font-semibold text-sm">{channels[0].upiId}</p>
                  </div>
                )}
                <p className="text-muted text-[10px] text-center">Scan the QR or use the UPI ID to make payment</p>
              </div>
            ) : (
              /* Bank: show bank details from admin */
              <div className="flex flex-col gap-3">
                {channels.map((ch) => (
                  <div key={ch.id} className="bg-[#1a2744] border border-card-border rounded-xl p-4">
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-muted text-[10px]">Bank Name</span>
                        <span className="text-white text-xs font-medium">{ch.bankName || "-"}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted text-[10px]">Account No.</span>
                        <span className="text-white text-xs font-medium">{ch.bankAccountNo || "-"}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted text-[10px]">IFSC Code</span>
                        <span className="text-white text-xs font-medium">{ch.bankIfsc || "-"}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted text-[10px]">Account Holder</span>
                        <span className="text-white text-xs font-medium">{ch.bankHolderName || "-"}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <p className="text-muted text-[10px] text-center">Transfer the amount to the above bank account</p>
              </div>
            )}
          </div>
        )}

        {/* Step 3 (Crypto): Select Channel */}
        {depositType === "crypto" && (
          <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-white font-bold text-xs uppercase tracking-wider">Select Channel</p>
              <span className="text-muted text-[10px] border border-card-border rounded-full px-2.5 py-0.5">STEP 3</span>
            </div>

            {channels.length === 0 ? (
              <p className="text-muted text-xs">No channels available</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {channels.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setSelectedChannel(ch.id)}
                    className={`text-left border rounded-xl p-3 ${
                      selectedChannel === ch.id ? "border-green-500 bg-green-500/10" : "border-card-border"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedChannel === ch.id ? "border-green-500" : "border-muted"}`}>
                        {selectedChannel === ch.id && <div className="w-2 h-2 rounded-full bg-green-500" />}
                      </div>
                      <span className="text-white font-semibold text-sm">{ch.name}</span>
                    </div>
                    <p className="text-muted text-[10px] ml-6">
                      Min {ch.minAmount.toLocaleString()} | Max {ch.maxAmount.toLocaleString()}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {error && <p className="text-danger text-xs text-center mb-3">{error}</p>}

        {/* Proceed button */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-3.5 rounded-xl bg-card-border text-white font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform mb-2"
        >
          {submitting ? "Processing..." : `Proceed with ${depositType === "crypto" ? "CRYPTO" : paymentMethod.toUpperCase()}`}
        </button>

        <p className="text-muted text-[10px] text-center">
          Don&apos;t close the app during payment. You&apos;ll be redirected to the payment page.
        </p>
      </div>
    </div>
  );
}
