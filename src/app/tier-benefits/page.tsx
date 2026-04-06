"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import TierCard from "@/components/TierCard";
import { FiMenu } from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Tier {
  name: string;
  label: string;
  color: string;
  stars: number;
  subtitle: string;
  depositTurnover: number;
  withdrawalTurnover: number;
  eligibility: string;
  dailyWithdrawalLimit: number;
  withdrawalHoldTime: string;
  withdrawalCommission: string;
  depositCommission: string;
}

export default function TierBenefitsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/tiers`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setTiers(data.tiers);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#0b1120] w-full overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Header */}
      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
          <FiMenu size={22} />
        </button>
        <h1 className="text-white text-lg font-semibold">Tier Benefits</h1>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        <h2 className="text-white font-bold text-sm uppercase tracking-wider mb-1">Tiers</h2>
        <p className="text-muted text-xs mb-5">Flip each card to see benefits.</p>

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {tiers.map((tier) => (
              <TierCard key={tier.label} tier={tier} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
