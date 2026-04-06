"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { FiMenu, FiSearch, FiRefreshCw, FiCalendar } from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface UTR {
  id: string;
  utrNumber: string;
  amount: string;
  status: string;
  bankName: string | null;
  createdAt: string;
}

export default function UTRDetailsPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [utrs, setUtrs] = useState<UTR[]>([]);
  const [fetching, setFetching] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (token) fetchUtrs();
  }, [token, statusFilter]);

  async function fetchUtrs() {
    setFetching(true);
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search) params.set("search", search);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);

    try {
      const res = await fetch(`${API_URL}/utr/list?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setUtrs(data.utrs);
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  }

  function handleSearch() {
    fetchUtrs();
  }

  function handleClear() {
    setSearch("");
    setFromDate("");
    setToDate("");
    setStatusFilter("all");
    setShowDatePicker(false);
  }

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
      <header className="flex items-center gap-4 px-4 py-4 border-b border-card-border shrink-0">
        <button className="text-white p-1" onClick={() => setSidebarOpen(true)}>
          <FiMenu size={22} />
        </button>
        <h1 className="text-white text-lg font-semibold">UTR Details</h1>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
        {/* Filter card */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-4 mb-4">
          <p className="text-white font-bold text-xs uppercase tracking-wider mb-3 border-b border-card-border pb-2">
            Filter
          </p>

          <div className="grid grid-cols-2 gap-2 mb-3">
            {/* Status dropdown */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-white text-black rounded-full px-4 py-2.5 text-sm appearance-none font-medium select-light"
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-black pointer-events-none">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            {/* Search */}
            <div className="flex items-center bg-white rounded-full overflow-hidden">
              <FiSearch size={16} className="ml-3 text-gray-500 shrink-0" />
              <input
                type="text"
                placeholder="Search UTR"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="flex-1 text-black text-sm px-2 py-2.5 placeholder:text-gray-400 !bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* Clear */}
            <button
              onClick={handleClear}
              className="flex items-center justify-center gap-2 bg-card-border text-white rounded-full py-2.5 text-sm font-medium active:scale-[0.98] transition-transform"
            >
              <FiRefreshCw size={14} />
              CLEAR
            </button>

            {/* Date */}
            <button
              onClick={() => setShowDatePicker(!showDatePicker)}
              className="flex items-center justify-center gap-2 bg-card-border text-white rounded-full py-2.5 text-sm font-medium active:scale-[0.98] transition-transform"
            >
              <FiCalendar size={14} />
              DATE
            </button>
          </div>

          {/* Date pickers */}
          {showDatePicker && (
            <div className="grid grid-cols-2 gap-2 mt-3">
              <div>
                <label className="text-muted text-[10px] mb-1 block">From</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full bg-[#1a2744] border border-card-border rounded-lg px-3 py-2 text-white text-xs"
                />
              </div>
              <div>
                <label className="text-muted text-[10px] mb-1 block">To</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full bg-[#1a2744] border border-card-border rounded-lg px-3 py-2 text-white text-xs"
                />
              </div>
              <button
                onClick={handleSearch}
                className="col-span-2 bg-primary text-white rounded-lg py-2 text-xs font-medium mt-1"
              >
                Apply Date Filter
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {fetching ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : utrs.length === 0 ? (
          <div className="bg-card-bg border border-card-border rounded-2xl p-4">
            <p className="text-white font-bold text-sm">No Data Exists.</p>
            <p className="text-muted text-xs mt-1">Please change the date range.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {utrs.map((utr) => (
              <div
                key={utr.id}
                className="bg-card-bg border border-card-border rounded-2xl p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-semibold text-sm">{utr.utrNumber}</span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      utr.status === "approved"
                        ? "bg-green-600 text-white"
                        : utr.status === "pending"
                        ? "bg-yellow-500 text-black"
                        : "bg-red-500 text-white"
                    }`}
                  >
                    {utr.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">{utr.bankName || "No bank"}</span>
                  <span className="text-white font-bold">
                    {parseFloat(utr.amount).toLocaleString()}
                  </span>
                </div>
                <p className="text-muted text-[10px] mt-1">
                  {new Date(utr.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
