"use client";
import HistoryPage from "@/components/HistoryPage";

export default function DepositRequestsPage() {
  return (
    <HistoryPage
      title="Deposit Requests"
      endpoint="/history/deposit-requests"
      defaultStatus="pending"
      statusOptions={[
        { value: "all", label: "All" },
        { value: "pending", label: "Approval Pending" },
        { value: "approved", label: "Approved" },
        { value: "rejected", label: "Rejected" },
      ]}
    />
  );
}
