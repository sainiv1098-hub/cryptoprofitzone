"use client";
import HistoryPage from "@/components/HistoryPage";

export default function WithdrawalRequestsPage() {
  return (
    <HistoryPage
      title="Withdrawal Requests"
      endpoint="/history/withdrawal-requests"
      defaultStatus="all"
    />
  );
}
