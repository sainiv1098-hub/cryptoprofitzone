"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu, FiCopy, FiCheck, FiArrowLeft } from "react-icons/fi";
import { BsQrCodeScan } from "react-icons/bs";
import QRCode from "react-qr-code";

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

interface CryptoWallet {
  address: string;
  qrUrl: string;
}

export default function PaymentPageWrapper() {
  return (
    <Suspense fallback={<div className="flex flex-1 items-center justify-center min-h-screen"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
      <PaymentPage />
    </Suspense>
  );
}

function PaymentPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [cryptoWallets, setCryptoWallets] = useState<{ bep20: CryptoWallet; trc20: CryptoWallet } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [utrNumber, setUtrNumber] = useState("");

  const type = searchParams.get("type") || "normal";
  const amount = searchParams.get("amount") || "0";
  const method = searchParams.get("method") || "upi";

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  // Redirect if no params
  useEffect(() => {
    if (!searchParams.get("amount")) {
      router.replace("/deposit");
    }
  }, [searchParams, router]);

  // Fetch payment details
  const fetchDetails = useCallback(async () => {
    setFetching(true);
    try {
      if (method === "bep20" || method === "trc20") {
        const res = await fetch(`${API_URL}/deposit/crypto-wallets`);
        if (!res.ok) throw new Error("API not available");
        const d = await res.json();
        if (d.success) setCryptoWallets(d.wallets);
      } else {
        const res = await fetch(`${API_URL}/deposit/channels?type=${method}`);
        if (!res.ok) throw new Error("API not available");
        const d = await res.json();
        if (d.success) setChannels(d.channels);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  }, [method]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  async function copyToClipboard(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Fallback
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    }
  }

  const isCrypto = method === "bep20" || method === "trc20";
  const referenceLabel = isCrypto ? "Transaction ID" : "UTR Number";
  const amt = parseFloat(amount);
  const selectedChannel = channels.find(ch => amt >= ch.minAmount && amt <= ch.maxAmount) ?? channels[0] ?? null;

  async function handleContinue() {
    setError("");
    if (!utrNumber.trim()) {
      setError(`Please enter the ${referenceLabel}`);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/deposit/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          type: type === "crypto" ? "crypto" : "normal",
          amount,
          channelId: selectedChannel?.id || undefined,
          paymentMethod: method,
          utrNumber: utrNumber.trim(),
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

  function CopyButton({ text, label }: { text: string; label: string }) {
    return (
      <button
        onClick={() => copyToClipboard(text, label)}
        className="flex items-center gap-1 text-primary text-[10px] font-medium active:scale-95 transition-transform"
      >
        {copied === label ? <FiCheck size={12} /> : <FiCopy size={12} />}
        {copied === label ? "Copied!" : "Copy"}
      </button>
    );
  }

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const wallet = cryptoWallets?.[method as "bep20" | "trc20"];

  return (
    <div className="flex flex-col h-screen bg-[#0b1120] w-full overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
          <FiMenu size={22} />
        </button>
        <button className="text-muted p-1" onClick={() => router.back()}>
          <FiArrowLeft size={20} />
        </button>
        <h1 className="text-white text-lg font-semibold">Payment Details</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        {/* Amount summary */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted text-[10px] uppercase tracking-wider">Deposit Amount</p>
              <p className="text-white font-bold text-2xl mt-1">
                {type === "crypto" ? "$" : "\u20B9"}{parseFloat(amount).toLocaleString()}
              </p>
            </div>
            <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-green-500/20 text-green-400 uppercase">
              {method === "bep20" ? "USDT BEP20" : method === "trc20" ? "USDT TRC20" : method.toUpperCase()}
            </span>
          </div>
        </div>

        {fetching ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* UPI Payment Details */}
            {method === "upi" && (
              <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
                <p className="text-white font-bold text-xs uppercase tracking-wider mb-4">Scan & Pay via UPI</p>

                {!selectedChannel ? (
                  <p className="text-muted text-xs">No UPI details available. Contact admin.</p>
                ) : (
                  <div className="flex flex-col items-center gap-4">
                    {selectedChannel.qrCodeUrl ? (
                      <div className="w-52 h-52 rounded-xl bg-white p-3 flex items-center justify-center">
                        <img src={selectedChannel.qrCodeUrl} alt="UPI QR" className="w-full h-full object-contain" />
                      </div>
                    ) : selectedChannel.upiId ? (
                      <div className="w-52 h-52 rounded-xl bg-white p-3 flex items-center justify-center">
                        <QRCode value={`upi://pay?pa=${selectedChannel.upiId}&am=${amount}&cu=INR`} size={184} />
                      </div>
                    ) : (
                      <div className="w-52 h-52 rounded-xl bg-[#1a2744] border border-card-border flex items-center justify-center">
                        <BsQrCodeScan size={60} className="text-muted" />
                      </div>
                    )}

                    {selectedChannel.upiId && (
                      <div className="bg-[#1a2744] border border-card-border rounded-xl px-4 py-3 w-full">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-muted text-[10px] mb-0.5">UPI ID</p>
                            <p className="text-white font-semibold text-sm">{selectedChannel.upiId}</p>
                          </div>
                          <CopyButton text={selectedChannel.upiId} label="upi" />
                        </div>
                      </div>
                    )}

                    <p className="text-muted text-[10px] text-center">
                      Scan the QR code or copy the UPI ID to make payment
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Bank Payment Details */}
            {method === "bank" && (
              <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
                <p className="text-white font-bold text-xs uppercase tracking-wider mb-4">Bank Transfer Details</p>

                {!selectedChannel ? (
                  <p className="text-muted text-xs">No bank details available. Contact admin.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="bg-[#1a2744] border border-card-border rounded-xl p-4">
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-muted text-[10px]">Bank Name</p>
                            <p className="text-white text-xs font-medium">{selectedChannel.bankName || "-"}</p>
                          </div>
                          {selectedChannel.bankName && <CopyButton text={selectedChannel.bankName} label="bank" />}
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-muted text-[10px]">Account Number</p>
                            <p className="text-white text-xs font-medium">{selectedChannel.bankAccountNo || "-"}</p>
                          </div>
                          {selectedChannel.bankAccountNo && <CopyButton text={selectedChannel.bankAccountNo} label="acc" />}
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-muted text-[10px]">IFSC Code</p>
                            <p className="text-white text-xs font-medium">{selectedChannel.bankIfsc || "-"}</p>
                          </div>
                          {selectedChannel.bankIfsc && <CopyButton text={selectedChannel.bankIfsc} label="ifsc" />}
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-muted text-[10px]">Account Holder</p>
                            <p className="text-white text-xs font-medium">{selectedChannel.bankHolderName || "-"}</p>
                          </div>
                          {selectedChannel.bankHolderName && <CopyButton text={selectedChannel.bankHolderName} label="holder" />}
                        </div>
                      </div>
                    </div>
                    <p className="text-muted text-[10px] text-center">
                      Transfer the exact amount to the above bank account
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Crypto Payment Details (BEP20 / TRC20) */}
            {(method === "bep20" || method === "trc20") && (
              <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
                <p className="text-white font-bold text-xs uppercase tracking-wider mb-4">
                  {method === "bep20" ? "USDT BEP20" : "USDT TRC20"} Wallet
                </p>

                {!wallet?.address ? (
                  <p className="text-muted text-xs">No wallet address configured. Contact admin.</p>
                ) : (
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-52 h-52 rounded-xl bg-white p-3 flex items-center justify-center">
                      {wallet.qrUrl ? (
                        <img src={wallet.qrUrl} alt="Wallet QR" className="w-full h-full object-contain" />
                      ) : (
                        <QRCode value={wallet.address} size={184} />
                      )}
                    </div>

                    <div className="bg-[#1a2744] border border-card-border rounded-xl px-4 py-3 w-full">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-muted text-[10px] mb-0.5">Wallet Address</p>
                          <p className="text-white font-semibold text-xs break-all">{wallet.address}</p>
                        </div>
                        <CopyButton text={wallet.address} label="wallet" />
                      </div>
                    </div>

                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-2.5 w-full">
                      <p className="text-yellow-400 text-[10px] text-center font-medium">
                        Only send USDT on {method === "bep20" ? "BEP20 (BSC)" : "TRC20 (Tron)"} network. Sending on wrong network may result in loss of funds.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* UTR / Transaction ID Input */}
        {!fetching && (
          <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
            <p className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Enter {referenceLabel}
            </p>
            <div className="flex items-center border border-card-border rounded-xl overflow-hidden">
              <span className="text-muted font-bold px-3 text-sm">#</span>
              <input
                type="text"
                placeholder={isCrypto ? "Enter your transaction ID / hash" : "Enter UTR number"}
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                className="flex-1 text-white text-sm px-2 py-3.5 placeholder:text-muted"
              />
            </div>
            <p className="text-muted text-[10px] mt-2">
              {isCrypto
                ? "Enter the blockchain transaction ID after making the transfer"
                : "Enter the UTR/Reference number from your payment confirmation"}
            </p>
          </div>
        )}

        {error && <p className="text-danger text-xs text-center mb-3">{error}</p>}

        {/* Continue button */}
        <button
          onClick={handleContinue}
          disabled={submitting || !utrNumber.trim()}
          className="w-full py-3.5 rounded-xl bg-green-600 text-white font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform mb-2"
        >
          {submitting ? "Processing..." : "I have made the payment - Continue"}
        </button>

        <p className="text-muted text-[10px] text-center">
          Your deposit will be verified and credited to your account.
        </p>
      </div>
    </div>
  );
}
