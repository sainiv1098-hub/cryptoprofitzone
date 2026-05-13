"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu, FiCopy, FiShare2, FiHelpCircle, FiX } from "react-icons/fi";
import { BsWhatsapp } from "react-icons/bs";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface ReferredUser {
  id: string;
  phone: string;
  createdAt: string;
}

interface CommissionTx {
  id: string;
  amount: string;
  referredUserPhone: string;
  createdAt: string;
}

export default function ReferralPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showTnc, setShowTnc] = useState(false);
  const [activeTab, setActiveTab] = useState<"referred" | "commission">("referred");

  const [referredList, setReferredList] = useState<ReferredUser[]>([]);
  const [commissionTxs, setCommissionTxs] = useState<CommissionTx[]>([]);
  const [totalEarned, setTotalEarned] = useState("0.00");
  const [weekEarnings, setWeekEarnings] = useState("0.00");
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!token) return;
    const h = { Authorization: `Bearer ${token}` };
    setDataLoading(true);

    Promise.all([
      fetch(`${API_URL}/referral/referred-list`, { headers: h }).then((r) => r.json()),
      fetch(`${API_URL}/referral/stats`, { headers: h }).then((r) => r.json()),
    ])
      .then(([listData, statsData]) => {
        if (listData.success) setReferredList(listData.data);
        if (statsData.success) {
          setCommissionTxs(statsData.transactions);
          setTotalEarned(parseFloat(statsData.totalEarned).toFixed(2));
          setWeekEarnings(parseFloat(statsData.weekEarnings).toFixed(2));
        }
      })
      .catch(() => {})
      .finally(() => setDataLoading(false));
  }, [token]);

  function handleCopy() {
    if (user) {
      navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleShare() {
    const text = `💰 Join Crypto Profit Zone & start earning daily!\n\nUse my referral code: *${user?.referralCode}*\n\n✅ Earn real money every day\n✅ Fast withdrawals\n✅ Trusted platform\n\n👉 Sign up now: https://app.cpzone.website`;
    if (navigator.share) {
      navigator.share({ title: "Join Crypto Profit Zone", text });
    } else {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Current commission cycle dates (Mon–Sun)
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() + diffToMon);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  const formatDate = (d: Date) =>
    `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;

  function maskPhone(phone: string) {
    if (phone.length <= 4) return phone;
    return phone.slice(0, 2) + "****" + phone.slice(-4);
  }

  return (
    <div className="flex flex-col h-screen bg-[#0b1120] w-full overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* T&C Modal */}
      {showTnc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md bg-card-bg border border-card-border rounded-2xl p-5 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h3 className="text-yellow-400 font-semibold text-base">Terms And Conditions:</h3>
              <button onClick={() => setShowTnc(false)} className="text-muted">
                <FiX size={22} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto text-white text-sm leading-relaxed pr-1">
              <h4 className="font-bold text-base mb-2">1. Acceptance of Terms</h4>
              <p className="text-muted mb-4">
                By registering, accessing, or using the Crypto Profit Zone platform, the user agrees to comply with and be bound by these Terms & Conditions, including all policies related to referral bonuses, commissions, and rewards.
              </p>
              <p className="text-muted mb-4">
                Crypto Profit Zone reserves the right to modify, update, suspend, or terminate any part of these terms at its sole discretion without prior notice.
              </p>

              <h4 className="font-bold text-base mb-2">2. Referral System Overview</h4>
              <p className="text-muted mb-2">
                &bull; Each user is assigned a unique referral code upon registration.
              </p>
              <p className="text-muted mb-2">
                &bull; Referral bonuses are earned only when new users register using this code and engage in valid, approved, and compliant transactions.
              </p>
              <p className="text-muted mb-4">
                Crypto Profit Zone maintains a multi-level referral structure, which is used solely for tracking and calculating referral-based incentives.
              </p>

              <h4 className="font-bold text-base mb-2">3. Nature of Referral Bonuses</h4>
              <p className="text-muted mb-2">Referral bonuses are incentives, not guaranteed income.</p>
              <p className="text-muted mb-2">Bonuses are calculated based on user earnings, not on deposits alone.</p>
              <p className="text-muted mb-2">All referral bonuses are performance-based and subject to:</p>
              <p className="text-muted mb-2">&bull; System rules</p>
              <p className="text-muted mb-2">&bull; Anti-fraud checks</p>
              <p className="text-muted mb-4">&bull; Administrative approval</p>

              <h4 className="font-bold text-base mb-2">4. Commission Cycles</h4>
              <p className="text-muted mb-2">Commissions are calculated on a weekly cycle basis.</p>
              <p className="text-muted mb-2">Earnings will be credited after cycle completion and verification by the admin team.</p>
              <p className="text-muted mb-4">Pending payouts are subject to review and may be adjusted if discrepancies are found.</p>

              <h4 className="font-bold text-base mb-2">5. Prohibited Activities</h4>
              <p className="text-muted mb-2">&bull; Self-referrals or creating fake accounts</p>
              <p className="text-muted mb-2">&bull; Manipulating referral codes or transactions</p>
              <p className="text-muted mb-4">&bull; Any form of fraudulent activity will result in immediate suspension and forfeiture of all bonuses</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-4 border-b border-card-border shrink-0">
        <div className="flex items-center gap-4">
          <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
            <FiMenu size={22} />
          </button>
          <h1 className="text-white text-lg font-semibold">Referral Info</h1>
        </div>
        <button onClick={() => setShowTnc(true)} className="text-yellow-400 font-semibold text-sm">
          T&C
        </button>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Hero section */}
        <div className="bg-gradient-to-b from-[#1a2744] via-[#0f1e38] to-cyan-900/30 px-4 pt-6 pb-8 text-center">
          <p className="text-white text-base font-medium mb-1">Your Lifetime Referral Earnings</p>
          <p className="text-yellow-400 text-3xl font-bold mb-3">&#8377;{totalEarned}</p>
          <p className="text-muted text-xs mb-5 px-4">
            Invite &amp; Refer your circle, share the benefits, and enjoy rewards together.
          </p>

          {/* Referral code */}
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-3 bg-yellow-400 text-black font-bold px-6 py-3 rounded-full text-base mx-auto active:scale-[0.97] transition-transform"
          >
            {copied ? "Copied!" : user.referralCode}
            <FiCopy size={18} />
          </button>
          <p className="text-cyan-400 text-xs mt-3">Tap above to copy your referral code</p>
        </div>

        <div className="px-4 pb-6">
          {/* Commission cycle card */}
          <div className="bg-gradient-to-br from-yellow-400 to-amber-500 rounded-2xl p-4 mb-4 -mt-2">
            <div className="inline-block bg-black/10 text-black text-[10px] font-bold px-3 py-1 rounded-full mb-2">
              Current Commission Cycle
            </div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-black font-semibold text-sm">
                {formatDate(startOfWeek)} - {formatDate(endOfWeek)}
              </p>
              <p className="text-black font-bold text-xl">&#8377;{weekEarnings}</p>
            </div>
            <div className="border-t border-black/20 pt-2">
              <p className="text-black font-bold text-xs">PENDING PAYOUT</p>
              <p className="text-black/70 text-[10px]">
                Earnings will be credited after cycle completion and verification
              </p>
            </div>
          </div>

          {/* Share buttons */}
          <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => {
                  const msg = encodeURIComponent(`💰 Join Crypto Profit Zone & start earning daily!\n\nUse my referral code: *${user.referralCode}*\n\n✅ Earn real money every day\n✅ Fast withdrawals\n✅ Trusted platform\n\n👉 Sign up now: https://app.cpzone.website`);
                  window.open(`https://wa.me/?text=${msg}`, "_blank");
                }}
                className="flex flex-col items-center gap-2"
              >
                <div className="w-12 h-12 rounded-full bg-[#1a2744] flex items-center justify-center text-green-400">
                  <BsWhatsapp size={22} />
                </div>
                <span className="text-muted text-[10px]">WhatsApp</span>
              </button>
              <button onClick={handleShare} className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-[#1a2744] flex items-center justify-center text-white">
                  <FiShare2 size={22} />
                </div>
                <span className="text-muted text-[10px]">Share</span>
              </button>
              <button className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-[#1a2744] flex items-center justify-center text-white">
                  <FiHelpCircle size={22} />
                </div>
                <span className="text-muted text-[10px]">FAQ</span>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-card-bg border border-card-border rounded-2xl overflow-hidden mb-4">
            <div className="grid grid-cols-2">
              <button
                onClick={() => setActiveTab("referred")}
                className={`py-3 text-sm font-semibold text-center transition-colors ${
                  activeTab === "referred" ? "bg-yellow-400 text-black" : "text-muted"
                }`}
              >
                Referred List ({referredList.length})
              </button>
              <button
                onClick={() => setActiveTab("commission")}
                className={`py-3 text-sm font-semibold text-center transition-colors ${
                  activeTab === "commission" ? "bg-yellow-400 text-black" : "text-muted"
                }`}
              >
                Commission Details
              </button>
            </div>
          </div>

          {/* Tab content */}
          {dataLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : activeTab === "referred" ? (
            referredList.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-muted text-sm">No referrals yet!</p>
                <p className="text-muted text-xs mt-1">Share your code to start earning.</p>
              </div>
            ) : (
              <div className="bg-card-bg border border-card-border rounded-2xl overflow-hidden">
                {referredList.map((r, i) => (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between px-4 py-3 ${
                      i < referredList.length - 1 ? "border-b border-card-border/50" : ""
                    }`}
                  >
                    <div>
                      <p className="text-white font-semibold text-sm">{maskPhone(r.phone)}</p>
                      <p className="text-muted text-[10px] mt-0.5">
                        Joined {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-xs font-bold bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : (
            commissionTxs.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-muted text-sm">No commission earned yet.</p>
                <p className="text-muted text-xs mt-1">You earn when your referred users make their first deposit.</p>
              </div>
            ) : (
              <div className="bg-card-bg border border-card-border rounded-2xl overflow-hidden">
                {commissionTxs.map((tx, i) => (
                  <div
                    key={tx.id}
                    className={`flex items-center justify-between px-4 py-3 ${
                      i < commissionTxs.length - 1 ? "border-b border-card-border/50" : ""
                    }`}
                  >
                    <div>
                      <p className="text-white font-semibold text-sm">{maskPhone(tx.referredUserPhone)}</p>
                      <p className="text-muted text-[10px] mt-0.5">
                        {new Date(tx.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <p className="text-yellow-400 font-bold text-sm">+&#8377;{parseFloat(tx.amount).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
