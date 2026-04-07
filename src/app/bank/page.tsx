"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu, FiPlus } from "react-icons/fi";
import { BsBank2, BsQrCodeScan } from "react-icons/bs";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface BankAccount {
  id: string;
  type: string;
  accountNo: string;
  upiId: string | null;
  accountHolderName: string;
  bankName: string;
  ifscCode: string;
  status: string;
}

export default function BankInfoPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [banks, setBanks] = useState<BankAccount[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (token) {
      fetch(`${API_URL}/bank/list`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) setBanks(data.banks);
        })
        .catch(console.error)
        .finally(() => setFetching(false));
    }
  }, [token]);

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

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-4 border-b border-card-border shrink-0">
        <div className="flex items-center gap-4">
          <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
            <FiMenu size={22} />
          </button>
          <h1 className="text-white text-lg font-semibold">Bank & UPI</h1>
        </div>
        <button
          onClick={() => router.push("/bank/add")}
          className="flex items-center gap-1.5 bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold active:scale-95 transition-transform"
        >
          <BsBank2 size={14} />
          <FiPlus size={14} />
          Add
        </button>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        {fetching ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : banks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <p className="text-muted text-sm text-center">
              No bank or UPI added. Click here to add one.
            </p>
            <button
              onClick={() => router.push("/bank/add")}
              className="bg-white text-black font-semibold px-8 py-3 rounded-xl text-sm active:scale-[0.98] transition-transform"
            >
              Add Bank / UPI
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {banks.map((bank) => (
              <div
                key={bank.id}
                className="bg-card-bg border border-card-border rounded-2xl p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    {bank.type === "upi" ? (
                      <BsQrCodeScan size={18} className="text-green-400" />
                    ) : (
                      <BsBank2 size={18} className="text-cyan-400" />
                    )}
                    <span className="text-white font-semibold text-sm">
                      {bank.type === "upi" ? "UPI" : bank.bankName}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      bank.type === "upi" ? "bg-green-500/20 text-green-400" : "bg-cyan-500/20 text-cyan-400"
                    }`}>
                      {bank.type === "upi" ? "UPI" : "BANK"}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      bank.status === "active"
                        ? "bg-green-600 text-white"
                        : bank.status === "pending"
                        ? "bg-yellow-500 text-black"
                        : "bg-red-500 text-white"
                    }`}
                  >
                    {bank.status.toUpperCase()}
                  </span>
                </div>

                {bank.type === "upi" ? (
                  <div>
                    <p className="text-white text-sm">{bank.upiId}</p>
                    <p className="text-muted text-[10px] mt-1">{bank.accountHolderName !== "-" ? bank.accountHolderName : ""}</p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted">{bank.accountHolderName}</span>
                      <span className="text-white">****{bank.accountNo.slice(-4)}</span>
                    </div>
                    <p className="text-muted text-[10px] mt-1">IFSC: {bank.ifscCode}</p>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
