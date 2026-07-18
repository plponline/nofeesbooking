"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function VendorWalletPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";

  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [withdrawAmount, setWithdrawAmount] = useState(0);
  const [bankAccountNo, setBankAccountNo] = useState("");
  const [bankIfsc, setBankIfsc] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    if (!vendorId) return;
    const res = await fetch(`/api/vendor/wallet?vendorId=${vendorId}`);
    const data = await res.json();
    setBalance(data.balance);
    setTransactions(data.transactions);
  }

  useEffect(() => {
    load();
  }, [vendorId]);

  async function handleWithdraw() {
    setSaving(true);
    setError("");
    const res = await fetch("/api/vendor/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vendorId, amount: withdrawAmount, bankAccountNo, bankIfsc }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setWithdrawAmount(0);
    load();
  }

  if (!vendorId) return <div className="p-6 text-red-600">Missing vendorId in URL.</div>;

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Wallet</h1>
      <div className="border rounded-xl p-6 bg-white mb-6 text-center">
        <p className="text-sm text-gray-500">Available Balance</p>
        <p className="text-3xl font-bold">₹{balance.toLocaleString()}</p>
      </div>

      <div className="border rounded-lg p-4 mb-6">
        <h2 className="font-semibold mb-3">Withdraw to Bank</h2>
        <div className="space-y-3">
          <input
            type="number"
            placeholder="Amount"
            className="w-full border rounded-md px-3 py-2 text-sm"
            value={withdrawAmount || ""}
            onChange={(e) => setWithdrawAmount(Number(e.target.value))}
          />
          <input
            placeholder="Bank Account Number"
            className="w-full border rounded-md px-3 py-2 text-sm"
            value={bankAccountNo}
            onChange={(e) => setBankAccountNo(e.target.value)}
          />
          <input
            placeholder="IFSC Code"
            className="w-full border rounded-md px-3 py-2 text-sm"
            value={bankIfsc}
            onChange={(e) => setBankIfsc(e.target.value)}
          />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            onClick={handleWithdraw}
            disabled={saving || withdrawAmount <= 0 || !bankAccountNo || !bankIfsc}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
          >
            {saving ? "Requesting..." : "Request Withdrawal"}
          </button>
        </div>
      </div>

      <h2 className="font-semibold mb-3">Transaction History</h2>
      <div className="space-y-2">
        {transactions.map((t) => (
          <div key={t.id} className="flex justify-between text-sm border-b pb-2">
            <div>
              <p>{t.reason}</p>
              <p className="text-xs text-gray-400">{new Date(t.createdAt).toLocaleString()}</p>
            </div>
            <span className={t.type === "CREDIT" ? "text-green-600" : "text-red-600"}>
              {t.type === "CREDIT" ? "+" : "-"}₹{t.amount}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}


export default function VendorWalletPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorWalletPage />
    </Suspense>
  );
}
