"use client";
import HistoryPage from "@/components/HistoryPage";

export default function SecurityWithdrawalsPage() {
  return (
    <HistoryPage
      title="Security Withdrawals"
      endpoint="/history/security-withdrawals"
      defaultStatus="pending"
      statusOptions={[
        { value: "all", label: "All" },
        { value: "pending", label: "Pending" },
        { value: "approved", label: "Approved" },
        { value: "rejected", label: "Rejected" },
      ]}
      showType
    />
  );
}
