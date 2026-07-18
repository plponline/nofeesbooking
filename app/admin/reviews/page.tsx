"use client";

import { useEffect, useState } from "react";
import StarRating from "@/components/StarRating";

interface ReviewRow {
  id: string;
  rating: number;
  comment: string | null;
  isPublished: boolean;
  createdAt: string;
  vendor: { businessName: string };
  booking: { lead: { customerName: string } };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [filter, setFilter] = useState<"all" | "flagged">("all");

  async function load() {
    const query = filter === "flagged" ? "?filter=flagged" : "";
    const res = await fetch(`/api/admin/reviews${query}`);
    setReviews(await res.json());
  }

  useEffect(() => {
    load();
  }, [filter]);

  async function toggle(id: string, isPublished: boolean) {
    await fetch(`/api/admin/reviews/${id}/moderate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !isPublished }),
    });
    load();
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Reviews Moderation</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 rounded-full text-sm ${filter === "all" ? "bg-blue-600 text-white" : "bg-gray-100"}`}
        >
          All
        </button>
        <button
          onClick={() => setFilter("flagged")}
          className={`px-3 py-1.5 rounded-full text-sm ${filter === "flagged" ? "bg-blue-600 text-white" : "bg-gray-100"}`}
        >
          Low Rating (≤2★)
        </button>
      </div>

      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="border rounded-lg p-4 bg-white">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-medium text-sm">{r.vendor.businessName}</p>
                <p className="text-xs text-gray-400">by {r.booking.lead.customerName}</p>
              </div>
              <StarRating value={r.rating} readOnly size={16} />
            </div>
            {r.comment && <p className="text-sm text-gray-600 mb-2">{r.comment}</p>}
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">
                {new Date(r.createdAt).toLocaleDateString()}
              </span>
              <button
                onClick={() => toggle(r.id, r.isPublished)}
                className={`text-xs px-3 py-1 rounded-md ${
                  r.isPublished ? "border border-red-300 text-red-600" : "bg-green-600 text-white"
                }`}
              >
                {r.isPublished ? "Hide" : "Publish"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
