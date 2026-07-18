"use client";

import { Suspense } from "react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import StarRating from "@/components/StarRating";

function LeaveReviewPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") || "";

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    setSaving(true);
    setError("");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, rating, comment }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setSubmitted(true);
  }

  if (!bookingId) return <div className="p-6 text-red-600">Missing bookingId in URL.</div>;

  if (submitted) {
    return (
      <div className="max-w-md mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Thank You! 🙏</h1>
        <p className="text-gray-600">Your review helps other customers find great vendors.</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Rate Your Experience</h1>

      <div className="mb-6 flex justify-center">
        <StarRating value={rating} onChange={setRating} size={36} />
      </div>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">Comments (optional)</label>
        <textarea
          className="w-full border rounded-md px-3 py-2 text-sm"
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How was your moving experience?"
        />
      </div>

      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={saving}
        className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Submitting..." : "Submit Review"}
      </button>
    </div>
  );
}


export default function LeaveReviewPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <LeaveReviewPage />
    </Suspense>
  );
}
