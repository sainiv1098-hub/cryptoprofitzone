"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu, FiChevronDown, FiChevronUp } from "react-icons/fi";

interface Faq {
  question: string;
  answer: string;
}

const FAQS: Faq[] = [
  {
    question: "What is the purpose of this app?",
    answer:
      "This app lets you manage your wallet balance — receive deposits, request withdrawals, track your transaction history, and earn commission on your activity.",
  },
  {
    question: "How do I add a net balance?",
    answer:
      "Open Home, tap Deposit, pick a deposit channel, pay to the shown UPI/bank/crypto address, and submit the UTR/transaction ID. Your balance updates once the deposit is approved.",
  },
  {
    question: "How do I add a bank account?",
    answer:
      "Go to Bank Details from the sidebar and tap Add Account. Enter your account number, IFSC, bank name, and holder name. New accounts stay pending until an admin activates them.",
  },
  {
    question: "Can I edit my bank account details?",
    answer:
      "For security reasons you cannot edit a saved account. You can add a new account and set it as your active one, or contact support to have the old account removed.",
  },
  {
    question: "How to receive deposit transactions?",
    answer:
      "After submitting a deposit request with a valid UTR, an admin verifies the transaction. Once approved the amount is credited to your wallet and shows up in History → Deposit Requests.",
  },
  {
    question: "How do I change my password?",
    answer:
      "Open Change Password from the sidebar. Enter your current password and your new password twice. Use at least 6 characters with a mix of letters and numbers.",
  },
  {
    question: "How to withdraw my net balance?",
    answer:
      "Tap Withdraw on Home, choose an active bank account, enter the amount (within your tier's daily limit), and submit. The request is processed after the withdrawal hold time for your tier.",
  },
  {
    question: "How to receive withdrawal transactions?",
    answer:
      "Approved withdrawals are sent to the bank account you selected. Settlement usually takes a few minutes to a few hours depending on your bank. Track status in History → Withdrawal Requests.",
  },
  {
    question: "How do I contact support?",
    answer:
      "Open the sidebar, expand Help, and tap Support. This opens our official Telegram support channel where our team can help you in real time.",
  },
];

export default function FaqPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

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

  return (
    <div className="flex flex-col h-screen bg-[#0b1120] w-full overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
          <FiMenu size={22} />
        </button>
        <div className="flex flex-col">
          <span className="text-muted text-[11px] uppercase tracking-wider">Help</span>
          <h1 className="text-white text-lg font-semibold">Frequently Asked Questions</h1>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="flex flex-col gap-3">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="bg-card-bg border border-card-border rounded-2xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex items-center justify-between w-full px-4 py-4 text-left"
                >
                  <span className="text-white text-sm font-medium pr-3">
                    {index + 1}. {faq.question}
                  </span>
                  <span className="text-muted shrink-0">
                    {isOpen ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 -mt-1">
                    <p className="text-muted text-sm leading-relaxed border-t border-card-border pt-3">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
