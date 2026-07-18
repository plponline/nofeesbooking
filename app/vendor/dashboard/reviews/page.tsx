"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import StarRating from "@/components/StarRating";

interface ReviewRow {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

function VendorReviewsPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";
  const [reviews, setReviews] = useState<ReviewRow[]>([]);

  useEffect(() => {
    if (!vendorId) return;
    fetch(`/api/reviews?vendorId=${vendorId}`)
      .then((r) => r.json())
      .then(setReviews);
  }, [vendorId]);

  if (!vendorId) return <div className="p-6 text-red-600">Missing vendorId in URL.</div>;

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Customer Reviews</h1>

      {reviews.length === 0 ? (
        <p className="text-gray-500 text-sm">No reviews yet.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="border rounded-lg p-4">
              <StarRating value={r.rating} readOnly size={16} />
              {r.comment && <p className="text-sm text-gray-600 mt-2">{r.comment}</p>}
              <p className="text-xs text-gray-400 mt-1">
                {new Date(r.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


export default function VendorReviewsPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorReviewsPage />
    </Suspense>
  );
}
