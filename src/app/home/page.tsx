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
} from "react-icons/fi";
import { BsBank2 } from "react-icons/bs";

export default function HomePage() {
  const { user, token, loading, refreshUser } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const showEmailModal = !user.emailVerified;

  return (
    <div className="flex flex-col min-h-screen bg-[#0b1120] w-full max-w-screen overflow-x-hidden">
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
        {/* Tabs - scrollable row */}
        <div className="flex items-center gap-2 mb-3 overflow-x-auto no-scrollbar">
          <span className="text-white font-semibold text-xs shrink-0">OVERVIEW</span>
          <button className="bg-card-bg border border-card-border text-muted text-[10px] px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap">
            Deposit Requests (0)
          </button>
          <button className="bg-card-bg border border-card-border text-muted text-[10px] px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap">
            Withdrawals (0)
          </button>
        </div>

        {/* Balance card */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          {/* Balance grid */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <BalanceItem icon={<FiDollarSign size={18} />} label="Net Balance" value={parseFloat(user.balance).toFixed(2)} />
            <BalanceItem icon={<FiDollarSign size={18} />} label="Commission Earned" value="0.00" />
            <BalanceItem icon={<FiLock size={18} />} label="Blocked Deposit" value="0.00" />
            <BalanceItem icon={<FiClock size={18} />} label="WDR Hold(0)" value="0.00" />
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2">
            <StatCard icon={<BsBank2 size={14} />} iconColor="text-warning" label="Total Banks" value="0" />
            <StatCard icon={<BsBank2 size={14} />} iconColor="text-success" label="Active Banks" value="0" />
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
            <QuickLink icon={<FiArrowDownCircle size={20} />} label="Deposit Requests" color="text-amber-400" onPress={() => router.push("/deposit")} />
            <QuickLink icon={<FiArrowUpCircle size={20} />} label="Withdrawal Requests" color="text-cyan-400" onPress={() => router.push("/withdraw")} />
            <QuickLink icon={<FiDollarSign size={20} />} label="Withdraw" color="text-rose-400" onPress={() => router.push("/withdraw")} />
          </div>
        </div>

        {/* Deposit Requests */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <p className="text-white font-bold text-sm mb-2">DEPOSIT REQUESTS (0)</p>
          <p className="text-muted text-sm">No data available</p>
        </div>

        {/* Withdrawal Requests */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4">
          <p className="text-white font-bold text-sm mb-2">WITHDRAWAL REQUESTS (0)</p>
          <p className="text-muted text-sm text-center">No data available</p>
        </div>
      </div>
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
