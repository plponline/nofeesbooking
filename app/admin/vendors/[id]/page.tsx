"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function VendorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [vendor, setVendor] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/admin/vendors/${id}`)
      .then((r) => r.json())
      .then(setVendor);
  }, [id]);

  async function handleApprove() {
    setSaving(true);
    setError("");
    const res = await fetch(`/api/admin/vendors/${id}/approve`, { method: "POST" });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    router.push("/admin/vendors");
  }

  async function handleReject(resubmitAllowed: boolean) {
    if (!rejectReason) return;
    setSaving(true);
    await fetch(`/api/admin/vendors/${id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: rejectReason, resubmitAllowed }),
    });
    setSaving(false);
    router.push("/admin/vendors");
  }

  if (!vendor) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-1">{vendor.businessName}</h1>
      <p className="text-sm text-gray-500 mb-6">
        {vendor.ownerName} · {vendor.phone} · {vendor.email}
      </p>

      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div className="border rounded-lg p-3">
          <p className="text-gray-500">GST Number</p>
          <p className="font-medium">{vendor.gstNumber || "—"}</p>
        </div>
        <div className="border rounded-lg p-3">
          <p className="text-gray-500">PAN Number</p>
          <p className="font-medium">{vendor.panNumber || "—"}</p>
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-2">Service Categories</h2>
      <div className="flex flex-wrap gap-2 mb-6">
        {vendor.categories.map((c: any) => (
          <span key={c.id} className="text-xs bg-gray-100 px-2 py-1 rounded-full">
            {c.category.name}
          </span>
        ))}
      </div>

      <h2 className="text-lg font-semibold mb-2">Service Areas</h2>
      <div className="flex flex-wrap gap-2 mb-6">
        {vendor.serviceAreas.map((a: any) => (
          <span key={a.id} className="text-xs bg-gray-100 px-2 py-1 rounded-full">
            {a.location.name}
          </span>
        ))}
      </div>

      <h2 className="text-lg font-semibold mb-2">KYC Documents</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        {vendor.documents.length === 0 && (
          <p className="text-sm text-gray-500">No documents uploaded yet.</p>
        )}
        {vendor.documents.map((d: any) => (
          <a
            key={d.id}
            href={d.fileUrl}
            target="_blank"
            className="border rounded-lg p-3 text-xs hover:bg-gray-50"
          >
            <p className="font-medium">{d.type}</p>
            <p className="text-blue-600 mt-1">View document</p>
          </a>
        ))}
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      {vendor.kycStatus === "PENDING" && (
        <div className="flex gap-3">
          <button
            onClick={handleApprove}
            disabled={saving}
            className="bg-green-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
          >
            Approve KYC
          </button>
          <button
            onClick={() => setShowRejectBox(true)}
            className="border border-red-300 text-red-600 px-4 py-2 rounded-md text-sm"
          >
            Reject / Request Resubmit
          </button>
        </div>
      )}

      {showRejectBox && (
        <div className="mt-4 border rounded-lg p-4">
          <label className="text-sm font-medium block mb-1">Reason</label>
          <textarea
            className="w-full border rounded-md px-3 py-2 text-sm mb-3"
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. PAN card image is blurry, please re-upload"
          />
          <div className="flex gap-3">
            <button
              onClick={() => handleReject(true)}
              disabled={!rejectReason || saving}
              className="bg-yellow-500 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
            >
              Ask to Resubmit
            </button>
            <button
              onClick={() => handleReject(false)}
              disabled={!rejectReason || saving}
              className="bg-red-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
            >
              Reject Permanently
            </button>
          </div>
        </div>
      )}

      {vendor.kycStatus !== "PENDING" && (
        <p className="text-sm text-gray-500">
          Current status: <strong>{vendor.kycStatus}</strong>
          {vendor.kycRejectReason && <> — {vendor.kycRejectReason}</>}
        </p>
      )}
    </div>
  );
}
