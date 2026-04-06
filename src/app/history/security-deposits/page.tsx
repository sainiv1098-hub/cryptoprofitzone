"use client";
import HistoryPage from "@/components/HistoryPage";

export default function SecurityDepositsPage() {
  return (
    <HistoryPage
      title="Security Deposits"
      endpoint="/history/security-deposits"
      defaultStatus="all"
      showType
    />
  );
}
