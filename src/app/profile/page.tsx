"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import TierCard from "@/components/TierCard";
import {
  FiMenu,
  FiCheckCircle,
  FiCopy,
  FiMail,
} from "react-icons/fi";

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

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [userTier, setUserTier] = useState<Tier | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    fetch(`${API_URL}/tiers`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.tiers.length > 0) {
          setUserTier(data.tiers[0]);
        }
      })
      .catch(console.error);
  }, []);

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  function handleCopyReferral() {
    navigator.clipboard.writeText(user!.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-col h-screen bg-[#0b1120] w-full overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Header */}
      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
          <FiMenu size={22} />
        </button>
        <h1 className="text-white text-lg font-semibold">Profile</h1>
      </header>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">

        {/* Profile card */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#e8d5c4] relative overflow-hidden shrink-0">
              <Image
                src="/profileavatar.png"
                alt="Profile"
                width={64}
                height={64}
                className="absolute bottom-0 left-0 w-full h-full object-cover object-top animate-avatar-pop"
              />
            </div>
            <div>
              <p className="text-muted text-[10px] uppercase tracking-wider font-semibold">Profile</p>
              <p className="text-white font-bold text-lg">+91{user.phone}</p>
              <p className="text-muted text-xs">Starter Tier</p>
            </div>
          </div>
        </div>

        {/* Tier Card */}
        {userTier && (
          <div className="mb-2">
            <TierCard tier={userTier} />
            <Link href="/tier-benefits" className="block text-center mt-3 mb-4">
              <span className="text-cyan-400 text-xs underline">Click Here To See All Tier Benefits</span>
            </Link>
          </div>
        )}

        {/* Tier Progress */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <p className="text-white font-bold text-xs uppercase tracking-wider mb-2">Tier Progress</p>
          <p className="text-muted text-xs mb-3">Your Turnover (Last 30 Days)</p>

          <div className="flex items-center justify-between mb-1.5">
            <span className="text-cyan-400 text-xs font-bold">BLUE TIER</span>
            <span className="text-muted text-xs">Silver</span>
          </div>
          <div className="w-full h-2 bg-[#1a2744] rounded-full mb-4" />

          <div className="flex items-center justify-between mb-1.5">
            <span className="text-white font-bold text-xs">DEPOSIT</span>
            <span className="text-muted text-xs">0 / 1,000,000</span>
          </div>
          <div className="w-full h-2 bg-[#1a2744] rounded-full mb-4" />

          <div className="flex items-center justify-between mb-1.5">
            <span className="text-white font-bold text-xs">WITHDRAWAL</span>
            <span className="text-muted text-xs">0 / 800,000</span>
          </div>
          <div className="w-full h-2 bg-[#1a2744] rounded-full" />
        </div>

        {/* Details */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4">
          <p className="text-white font-bold text-xs uppercase tracking-wider mb-4">Details</p>

          <div className="flex items-center gap-3 mb-5">
            <FiCheckCircle size={22} className="text-green-500" />
            <div>
              <p className="text-muted text-xs">Status</p>
              <span className="inline-block mt-1 bg-green-600 text-white text-[10px] font-bold px-3 py-0.5 rounded-full">
                ACTIVE
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="text-cyan-400">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                </svg>
              </div>
              <div>
                <p className="text-muted text-xs">Referral Code</p>
                <p className="text-white font-bold text-sm">{user.referralCode}</p>
              </div>
            </div>
            <button onClick={handleCopyReferral} className="text-muted active:text-white p-2">
              {copied ? <FiCheckCircle size={20} className="text-green-500" /> : <FiCopy size={20} />}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <FiMail size={22} className="text-muted" />
            <div>
              <p className="text-muted text-xs">Email</p>
              <p className="text-white font-bold text-sm">{user.email || "N/A"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
