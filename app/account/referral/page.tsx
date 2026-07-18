"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function ReferralPage() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId") || "";
  const [data, setData] = useState<{ code: string; completedReferrals: number } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!userId) return;
    fetch(`/api/referral?userId=${userId}`)
      .then((r) => r.json())
      .then(setData);
  }, [userId]);

  function handleCopy() {
    if (!data) return;
    navigator.clipboard.writeText(
      `Use my referral code ${data.code} on No Fees Booking and get a discount on your first packers & movers booking!`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!userId) return <div className="p-6 text-red-600">Missing userId in URL.</div>;
  if (!data) return <div className="p-6">Loading...</div>;

  return (
    <div className="max-w-sm mx-auto p-6 text-center">
      <h1 className="text-2xl font-bold mb-2">Refer & Earn</h1>
      <p className="text-sm text-gray-500 mb-6">
        Share your code with friends. When they complete their first booking, you both get
        rewarded.
      </p>

      <div className="border-2 border-dashed rounded-lg p-6 mb-4">
        <p className="text-3xl font-bold tracking-wider">{data.code}</p>
      </div>

      <button
        onClick={handleCopy}
        className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm mb-4"
      >
        {copied ? "Copied!" : "Copy & Share"}
      </button>

      <p className="text-sm text-gray-600">
        Successful referrals so far: <strong>{data.completedReferrals}</strong>
      </p>
    </div>
  );
}


export default function ReferralPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <ReferralPage />
    </Suspense>
  );
}
