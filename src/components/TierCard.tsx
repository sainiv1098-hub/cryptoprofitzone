"use client";

import { useState } from "react";
import Image from "next/image";
import { FiChevronRight, FiChevronLeft, FiStar } from "react-icons/fi";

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

const colorMap: Record<string, { border: string; badge: string; badgeText: string; glow: string; btnBg: string; btnText: string }> = {
  cyan: { border: "border-cyan-500/30", badge: "bg-cyan-500", badgeText: "text-white", glow: "from-cyan-400 via-blue-500 to-cyan-400", btnBg: "bg-gradient-to-r from-cyan-100 to-cyan-200", btnText: "text-gray-800" },
  gray: { border: "border-gray-400/30", badge: "bg-gray-500", badgeText: "text-white", glow: "from-gray-400 via-gray-500 to-gray-400", btnBg: "bg-gradient-to-r from-gray-200 to-gray-300", btnText: "text-gray-800" },
  yellow: { border: "border-yellow-500/30", badge: "bg-yellow-500", badgeText: "text-black", glow: "from-yellow-400 via-yellow-500 to-yellow-400", btnBg: "bg-gradient-to-r from-yellow-400 to-yellow-500", btnText: "text-black" },
  platinum: { border: "border-gray-300/30", badge: "bg-gray-300", badgeText: "text-black", glow: "from-gray-300 via-gray-400 to-gray-300", btnBg: "bg-gradient-to-r from-gray-200 to-gray-300", btnText: "text-gray-800" },
};

export default function TierCard({ tier }: { tier: Tier }) {
  const [flipped, setFlipped] = useState(false);
  const colors = colorMap[tier.color] || colorMap.cyan;

  return (
    <div className="w-full" style={{ perspective: "1000px" }}>
      <div
        className="relative w-full transition-all duration-600"
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transition: "transform 0.6s ease-in-out",
        }}
      >
        {/* FRONT */}
        <div
          className={`w-full bg-card-bg ${colors.border} border rounded-2xl p-5 relative overflow-hidden`}
          style={{ backfaceVisibility: "hidden" }}
        >
          <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${colors.glow}`} />

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-400" />
              <span className="text-white font-semibold text-base">{tier.name} Tier</span>
              <div className="flex items-center gap-0.5 ml-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FiStar
                    key={i}
                    size={13}
                    className={i < tier.stars ? "text-yellow-400 fill-yellow-400" : "text-yellow-400/30"}
                  />
                ))}
              </div>
            </div>
            <span className={`${colors.badge} ${colors.badgeText} text-[10px] font-bold px-3 py-1 rounded-full`}>
              {tier.label}
            </span>
          </div>

          <div className="flex items-center gap-2 mb-1">
            <Image
              src="/cryptozonelogo.jpeg"
              alt="Crypto Profit Zone"
              width={28}
              height={28}
              className="w-7 h-7 rounded-md object-cover"
            />
            <span className="text-lg font-bold text-white">Crypto <span className="text-primary-light">Profit Zone</span></span>
          </div>
          <p className="text-yellow-400 text-xs font-semibold italic mb-4">{tier.subtitle}</p>

          <div className="grid grid-cols-2 gap-px bg-card-border rounded-xl overflow-hidden mb-4">
            <div className="bg-[#1a2744] p-3">
              <p className="text-muted text-[10px]">Deposit Turnover</p>
              <p className="text-white font-bold text-sm">{tier.depositTurnover.toLocaleString()}</p>
            </div>
            <div className="bg-[#1a2744] p-3">
              <p className="text-muted text-[10px]">Withdrawal Turnover</p>
              <p className="text-white font-bold text-sm">{tier.withdrawalTurnover.toLocaleString()}</p>
            </div>
          </div>

          <p className="text-muted text-xs mb-4">{tier.eligibility}</p>

          <button
            onClick={() => setFlipped(true)}
            className={`w-full flex items-center justify-between ${colors.btnBg} ${colors.btnText} rounded-xl px-4 py-3 text-sm font-medium border border-black/10`}
          >
            Learn About {tier.label} TIER Benefits
            <FiChevronRight size={18} />
          </button>
        </div>

        {/* BACK */}
        <div
          className={`w-full h-full bg-card-bg ${colors.border} border rounded-2xl pt-6 px-5 pb-5 absolute top-0 left-0 flex flex-col`}
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${colors.glow}`} />

          <div className="flex items-center justify-between mb-4 shrink-0">
            <h3 className="text-white font-bold text-base">Tier Benefits</h3>
            <span className={`${colors.badge} ${colors.badgeText} text-[10px] font-bold px-3 py-1 rounded-full`}>
              {tier.label}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 mb-4">
            <div>
              <p className="text-muted text-xs">Daily Withdrawal Limit</p>
              <p className="text-white font-bold text-sm">{tier.dailyWithdrawalLimit.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted text-xs">Withdrawal Hold Settlement Time</p>
              <p className="text-white font-bold text-sm">{tier.withdrawalHoldTime}</p>
            </div>
            <div>
              <p className="text-muted text-xs">Withdrawal Commission Value</p>
              <p className="text-white font-bold text-sm">{tier.withdrawalCommission} %</p>
            </div>
            <div>
              <p className="text-muted text-xs">Deposit Commission Value</p>
              <p className="text-white font-bold text-sm">{tier.depositCommission} %</p>
            </div>
          </div>

          <button
            onClick={() => setFlipped(false)}
            className={`w-full flex items-center justify-between ${colors.btnBg} ${colors.btnText} rounded-xl px-4 py-3 text-sm font-medium border border-black/10 shrink-0`}
          >
            Go Back
            <FiChevronLeft size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
