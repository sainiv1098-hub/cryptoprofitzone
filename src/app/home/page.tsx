"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import EmailVerifyModal from "@/components/EmailVerifyModal";
import Sidebar from "@/components/Sidebar";
import {
  FiMenu,
  FiArrowDownCircle,
  FiArrowUpCircle,
  FiDollarSign,
  FiClock,
  FiLock,
  FiAlertTriangle,
  FiChevronRight,
} from "react-icons/fi";
import { BsBank2 } from "react-icons/bs";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface RequestItem {
  id: string;
  amount: string;
  status: string;
  type?: string;
  createdAt: string;
}

export default function HomePage() {
  const { user, token, loading, refreshUser } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [totalBanks, setTotalBanks] = useState(0);
  const [activeBanks, setActiveBanks] = useState(0);
  const [depositRequests, setDepositRequests] = useState<RequestItem[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<RequestItem[]>([]);
  const [securityDeposits, setSecurityDeposits] = useState<RequestItem[]>([]);
  const [securityWithdrawals, setSecurityWithdrawals] = useState<RequestItem[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!token) return;
    const h = { Authorization: `Bearer ${token}` };

    fetch(`${API_URL}/bank/list`, { headers: h })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setTotalBanks(d.banks.length);
          setActiveBanks(d.banks.filter((b: any) => b.status === "active").length);
        }
      })
      .catch(() => {});

    fetch(`${API_URL}/history/deposit-requests`, { headers: h })
      .then((r) => r.json())
      .then((d) => { if (d.success) setDepositRequests(d.data); })
      .catch(() => {});

    fetch(`${API_URL}/history/withdrawal-requests`, { headers: h })
      .then((r) => r.json())
      .then((d) => { if (d.success) setWithdrawalRequests(d.data); })
      .catch(() => {});

    fetch(`${API_URL}/history/security-deposits`, { headers: h })
      .then((r) => r.json())
      .then((d) => { if (d.success) setSecurityDeposits(d.data); })
      .catch(() => {});

    fetch(`${API_URL}/history/security-withdrawals`, { headers: h })
      .then((r) => r.json())
      .then((d) => { if (d.success) setSecurityWithdrawals(d.data); })
      .catch(() => {});
  }, [token]);

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const pendingWdrCount = securityWithdrawals.filter((w) => w.status === "pending").length;
  const showEmailModal = !user.emailVerified;

  return (
    <div className="flex flex-col h-screen bg-[#0b1120] w-full overflow-hidden">
      {showEmailModal && token && (
        <EmailVerifyModal token={token} onVerified={refreshUser} />
      )}

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Header */}
      <header className="flex items-center justify-between px-3 py-3 border-b border-card-border shrink-0">
        <div className="flex items-center gap-2">
          <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
            <FiMenu size={20} />
          </button>
          <div className="flex items-center gap-1.5">
            <Image
              src="/cryptozonelogo.jpeg"
              alt="Crypto Profit Zone"
              width={28}
              height={28}
              className="w-7 h-7 rounded-md object-cover"
              priority
            />
            <span className="text-lg font-bold text-white">
              Crypto <span className="text-primary-light">Profit Zone</span>
            </span>
          </div>
        </div>
        <button
          onClick={() => router.push("/deposit")}
          className="flex items-center gap-1 bg-success/20 text-success px-2.5 py-1.5 rounded-full text-xs font-medium shrink-0"
        >
          <FiArrowDownCircle size={14} />
          Deposit
        </button>
      </header>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-4">
        {/* Overview chips */}
        <div className="flex items-center gap-2 mb-3 overflow-x-auto no-scrollbar">
          <span className="text-white font-semibold text-xs shrink-0">OVERVIEW</span>
          <button
            onClick={() => router.push("/history/deposit-requests")}
            className="bg-card-bg border border-card-border text-muted text-[10px] px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap"
          >
            Deposits ({depositRequests.length})
          </button>
          <button
            onClick={() => router.push("/history/withdrawal-requests")}
            className="bg-card-bg border border-card-border text-muted text-[10px] px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap"
          >
            Withdrawals ({withdrawalRequests.length})
          </button>
          <button
            onClick={() => router.push("/history/security-deposits")}
            className="bg-card-bg border border-card-border text-muted text-[10px] px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap"
          >
            Sec. Deposits ({securityDeposits.length})
          </button>
          <button
            onClick={() => router.push("/history/security-withdrawals")}
            className="bg-card-bg border border-card-border text-muted text-[10px] px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap"
          >
            Sec. Withdrawals ({securityWithdrawals.length})
          </button>
        </div>

        {/* Balance card */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <BalanceItem icon={<FiDollarSign size={18} />} label="Net Balance" value={parseFloat(user.balance).toFixed(2)} />
            <BalanceItem icon={<FiDollarSign size={18} />} label="Commission Earned" value={parseFloat(user.commissionEarned).toFixed(2)} />
            <BalanceItem icon={<FiLock size={18} />} label="Blocked Deposit" value={parseFloat(user.blockedDeposit).toFixed(2)} />
            <BalanceItem icon={<FiClock size={18} />} label={`WDR Hold(${pendingWdrCount})`} value={parseFloat(user.wdrHold).toFixed(2)} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <StatCard icon={<BsBank2 size={14} />} iconColor="text-warning" label="Total Banks" value={String(totalBanks)} />
            <StatCard icon={<BsBank2 size={14} />} iconColor="text-success" label="Active Banks" value={String(activeBanks)} />
            <StatCard icon={<FiAlertTriangle size={14} />} iconColor="text-danger" label="Disputed" value="0.00" />
          </div>
        </div>

        {/* Referral banner */}
        <button
          onClick={() => router.push("/referral")}
          className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 text-black font-semibold py-3.5 rounded-xl text-sm mb-4 active:scale-[0.98] transition-transform"
        >
          Click Here To Access Referral Program
        </button>

        {/* Quick Links */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <p className="text-white font-semibold text-sm mb-4">Quick Links</p>
          <div className="grid grid-cols-4 gap-2">
            <QuickLink icon={<BsBank2 size={20} />} label="Bank Accounts" color="text-success" onPress={() => router.push("/bank")} />
            <QuickLink icon={<FiArrowDownCircle size={20} />} label="Deposit History" color="text-amber-400" onPress={() => router.push("/history/deposit-requests")} />
            <QuickLink icon={<FiArrowUpCircle size={20} />} label="Withdrawal History" color="text-cyan-400" onPress={() => router.push("/history/withdrawal-requests")} />
            <QuickLink icon={<FiDollarSign size={20} />} label="Withdraw" color="text-rose-400" onPress={() => router.push("/withdraw")} />
          </div>
        </div>

        {/* Deposit Requests */}
        {/* <RequestSection
          title="DEPOSIT REQUESTS"
          items={depositRequests}
          onViewAll={() => router.push("/history/deposit-requests")}
        />

        Withdrawal Requests
        <RequestSection
          title="WITHDRAWAL REQUESTS"
          items={withdrawalRequests}
          onViewAll={() => router.push("/history/withdrawal-requests")}
        /> */}

        {/* Security Deposits */}
        <RequestSection
          title="SECURITY DEPOSITS"
          items={securityDeposits}
          onViewAll={() => router.push("/history/security-deposits")}
          showType
        />

        {/* Security Withdrawals */}
        <RequestSection
          title="SECURITY WITHDRAWALS"
          items={securityWithdrawals}
          onViewAll={() => router.push("/history/security-withdrawals")}
          showType
        />
      </div>
    </div>
  );
}

function statusBadge(status: string) {
  switch (status) {
    case "approved": return "bg-green-600 text-white";
    case "pending": return "bg-yellow-500 text-black";
    case "rejected": return "bg-red-500/20 text-red-400";
    default: return "bg-muted/20 text-muted";
  }
}

function RequestSection({
  title,
  items,
  onViewAll,
  showType = false,
}: {
  title: string;
  items: RequestItem[];
  onViewAll: () => void;
  showType?: boolean;
}) {
  const preview = items.slice(0, 5);

  return (
    <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-white font-bold text-sm">{title} ({items.length})</p>
        <button
          onClick={onViewAll}
          className="flex items-center gap-1 text-primary text-xs font-medium"
        >
          View All <FiChevronRight size={13} />
        </button>
      </div>

      {preview.length === 0 ? (
        <p className="text-muted text-sm">No data available</p>
      ) : (
        <div className="flex flex-col gap-2">
          {preview.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-2 border-b border-card-border/50 last:border-0">
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm">{"₹"}{parseFloat(item.amount).toLocaleString()}</p>
                <p className="text-muted text-[10px] mt-0.5">{new Date(item.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge(item.status)}`}>
                  {item.status.toUpperCase()}
                </span>
                {showType && item.type && (
                  <span className="text-[10px] font-bold border border-yellow-500/30 text-yellow-400 px-2 py-0.5 rounded-full">
                    {item.type.toUpperCase()}
                  </span>
                )}
              </div>
            </div>
          ))}
          {items.length > 5 && (
            <button onClick={onViewAll} className="text-primary text-xs text-center pt-1">
              +{items.length - 5} more
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function BalanceItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="text-muted shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-muted text-[11px] truncate">{label}</p>
        <p className="text-white font-bold text-base">{value}</p>
      </div>
    </div>
  );
}

function StatCard({ icon, iconColor, label, value }: { icon: React.ReactNode; iconColor: string; label: string; value: string }) {
  return (
    <div className="bg-[#1a2744] rounded-xl p-3">
      <div className="flex items-center gap-1.5 mb-1">
        <span className={`${iconColor} shrink-0`}>{icon}</span>
        <span className="text-muted text-[10px] truncate">{label}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-white font-bold text-sm">{value}</span>
        <span className="text-success text-xs">&rarr;</span>
      </div>
    </div>
  );
}

function QuickLink({ icon, label, color, onPress }: { icon: React.ReactNode; label: string; color: string; onPress?: () => void }) {
  return (
    <button onClick={onPress} className="flex flex-col items-center gap-2 p-1">
      <div className={`w-12 h-12 rounded-full bg-[#1a2744] flex items-center justify-center ${color}`}>
        {icon}
      </div>
      <span className="text-muted text-[10px] leading-tight text-center">{label}</span>
    </button>
  );
}
