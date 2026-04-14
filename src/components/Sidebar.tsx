"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  FiHome,
  FiClock,
  FiChevronDown,
  FiChevronUp,
  FiArrowDownCircle,
  FiArrowUpCircle,
  FiShield,
  FiLock,
  FiFileText,
  FiHelpCircle,
  FiUsers,
  FiLogOut,
} from "react-icons/fi";
import { BsBank2, BsHash } from "react-icons/bs";
import {
  MdOutlinePassword,
  MdOutlineCardGiftcard,
  MdHeadsetMic,
  MdOutlineQuestionAnswer,
  MdOutlineTune,
  MdBarChart,
} from "react-icons/md";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

type MenuAction = "telegram-support";

interface MenuSection {
  label: string;
  icon: React.ReactNode;
  expandable?: boolean;
  href?: string;
  children?: { label: string; icon: React.ReactNode; href?: string; action?: MenuAction }[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const menuItems: MenuSection[] = [
  { label: "Home", icon: <FiHome size={20} />, href: "/home" },
  {
    label: "History",
    icon: <FiClock size={20} />,
    expandable: true,
    children: [
      { label: "Deposit Requests", icon: <FiArrowDownCircle size={18} />, href: "/history/deposit-requests" },
      { label: "Withdrawal Requests", icon: <FiArrowUpCircle size={18} />, href: "/history/withdrawal-requests" },
      { label: "Security Deposits", icon: <FiShield size={18} />, href: "/history/security-deposits" },
      { label: "Security Withdrawals", icon: <FiLock size={18} />, href: "/history/security-withdrawals" },
    ],
  },
  { label: "Bank Details", icon: <BsBank2 size={20} />, href: "/bank" },
  { label: "Change Password", icon: <MdOutlinePassword size={20} />, href: "/change-password" },
  { label: "Performance Commission", icon: <MdOutlineCardGiftcard size={20} />, href: "/performance-commission" },
  {
    label: "UTR",
    icon: <BsHash size={20} className="font-bold" />,
    expandable: true,
    children: [
      { label: "Create UTR", icon: <MdOutlineTune size={18} />, href: "/utr/create" },
      { label: "UTR Details", icon: <FiFileText size={18} />, href: "/utr/details" },
    ],
  },
  // {
  //   label: "Reports",
  //   icon: <FiFileText size={20} />,
  //   expandable: true,
  //   children: [
  //     { label: "Finance Report", icon: <MdBarChart size={18} /> },
  //     { label: "Adjustments", icon: <MdOutlineTune size={18} /> },
  //   ],
  // },
  {
    label: "Help",
    icon: <FiHelpCircle size={20} />,
    expandable: true,
    children: [
      { label: "FAQ", icon: <MdOutlineQuestionAnswer size={18} />, href: "/faq" },
      // { label: "Tutorial", icon: <MdOutlineTune size={18} /> },
      { label: "Support", icon: <MdHeadsetMic size={18} />, action: "telegram-support" },
    ],
  },
  { label: "Refer & Earn", icon: <FiUsers size={20} />, href: "/referral" },
];

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [supportLoading, setSupportLoading] = useState(false);

  function toggleExpand(label: string) {
    setExpanded(expanded === label ? null : label);
  }

  async function openTelegramSupport() {
    if (supportLoading) return;
    setSupportLoading(true);
    try {
      const res = await fetch(`${API_URL}/superadmin/settings/public/telegram_support_url`);
      const data = await res.json();
      const url: string | null = data?.value ?? null;
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        onClose();
      } else {
        alert("Support is not configured yet. Please try again later.");
      }
    } catch {
      alert("Could not reach support. Check your connection and try again.");
    } finally {
      setSupportLoading(false);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 left-0 z-50 h-full w-[75vw] max-w-[320px] bg-gradient-to-b from-[#0d1526] via-[#0e1c38] to-[#313f64] flex flex-col transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Profile header */}
        <div className="px-5 pt-8 pb-5">
          <div className="flex items-center gap-3">
            {/* Avatar with repeating pop-up animation */}
            <div className="w-16 h-16 rounded-full bg-[#ffffff] relative overflow-hidden shrink-0">
              {open && (
                <Image
                  src="/profileavatar.png"
                  alt="Profile"
                  width={64}
                  height={64}
                  className="absolute bottom-0 left-0 w-full h-full object-cover object-top animate-avatar-pop"
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-white font-semibold text-base truncate">
                +91{user?.phone}
              </p>
              <button
                onClick={() => { onClose(); router.push("/profile"); }}
                className="text-primary-light text-xs underline text-left"
              >
                Click here for Profile
              </button>
            </div>
          </div>
        </div>

        {/* Menu items - scrollable with bottom fade */}
        <div className="flex-1 overflow-y-auto relative">
          <div className="pt-2 pb-20">
            {menuItems.map((item) => (
              <div key={item.label}>
                <button
                  onClick={() => {
                    if (item.expandable) {
                      toggleExpand(item.label);
                    } else if (item.href) {
                      onClose();
                      router.push(item.href);
                    }
                  }}
                  className={`flex items-center justify-between w-full text-left ${
                    expanded === item.label
                      ? "bg-white/10 rounded-xl mx-3 px-4 py-5"
                      : "px-6 py-5"
                  }`}
                >
                  <div className="flex items-center gap-5">
                    <span className="text-white/80">{item.icon}</span>
                    <span className="text-white text-[15px] font-medium">{item.label}</span>
                  </div>
                  {item.expandable && (
                    <span className="text-white/60">
                      {expanded === item.label ? (
                        <FiChevronUp size={18} />
                      ) : (
                        <FiChevronDown size={18} />
                      )}
                    </span>
                  )}
                </button>

                {/* Submenu */}
                {item.expandable && expanded === item.label && item.children && (
                  <div className="ml-6">
                    {item.children.map((child) => (
                      <button
                        key={child.label}
                        onClick={() => {
                          if (child.action === "telegram-support") {
                            openTelegramSupport();
                          } else if (child.href) {
                            onClose();
                            router.push(child.href);
                          }
                        }}
                        className="flex items-center gap-5 w-full px-6 py-4 text-left"
                      >
                        <span className="text-white/60">{child.icon}</span>
                        <span className="text-white/80 text-sm">{child.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>

        {/* Logout - fixed at bottom */}
        <div className="border-t border-card-border px-6 py-5">
          <button
            onClick={() => {
              logout();
              onClose();
            }}
            className="flex items-center gap-5 text-white/80"
          >
            <FiLogOut size={20} />
            <span className="text-[15px] font-medium">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}
