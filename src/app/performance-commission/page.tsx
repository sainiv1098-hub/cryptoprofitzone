"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu, FiClock, FiChevronRight } from "react-icons/fi";
import { MdOutlineCardGiftcard } from "react-icons/md";

export default function PerformanceCommissionPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Last released date (previous Saturday)
  const now = new Date();
  const day = now.getDay();
  const lastSat = new Date(now);
  lastSat.setDate(now.getDate() - ((day + 1) % 7) - 1);
  const formatDate = (d: Date) =>
    `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;

  return (
    <div className="flex flex-col h-screen bg-[#0b1120] w-full overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
          <FiMenu size={22} />
        </button>
        <h1 className="text-white text-lg font-semibold">Performance Commission</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        {/* Earnings card */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-yellow-400 font-bold text-xs uppercase tracking-wider">
              Performance Commission
            </p>
            <span className="flex items-center gap-1.5 bg-green-500/20 text-green-400 text-[10px] font-bold px-3 py-1 rounded-full">
              Released
            </span>
          </div>
          <p className="text-white text-sm mb-3">You&apos;ve Earned It!</p>

          <p className="text-white font-bold text-4xl mb-4">
            <span className="text-muted text-2xl mr-1">{"\u20B9"}</span>
            0.00
          </p>

          <p className="text-muted text-xs mb-4 border-b border-card-border pb-4">
            Keep it up — your commissions are unlocking steadily.
          </p>

          <div className="flex items-center justify-between">
            <span className="text-muted text-xs">Unlocked so far</span>
            <button className="text-cyan-400 text-xs underline font-medium">
              View details &gt;
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-card-border mb-4" />

        {/* Active commission section */}
        <p className="text-white font-bold text-xs uppercase tracking-wider text-center mb-4">
          Active Performance Commission
        </p>

        <div className="bg-card-bg border border-card-border rounded-2xl p-4 max-w-[280px]">
          {/* Top row */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-500 flex items-center justify-center">
              <MdOutlineCardGiftcard size={22} className="text-black" />
            </div>
            <button className="flex items-center gap-1 bg-card-border text-white text-xs font-medium px-3 py-1.5 rounded-full">
              T&C <FiChevronRight size={12} />
            </button>
          </div>

          {/* Cycle info */}
          <div className="flex items-center gap-1.5 text-muted text-xs mb-1">
            <FiClock size={13} />
            <span>Every 7 days</span>
          </div>
          <p className="text-white font-bold text-sm mb-1">Performance Commission</p>
          <div className="flex items-center gap-2 text-xs mb-3">
            <span className="text-muted">Last Released</span>
            <span className="text-white font-semibold">{formatDate(lastSat)}</span>
          </div>

          {/* Bonus tracker */}
          <button className="flex items-center justify-between w-full bg-[#1a2744] text-white text-xs font-semibold px-4 py-3 rounded-xl active:scale-[0.98] transition-transform">
            BONUS TRACKER
            <FiChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
