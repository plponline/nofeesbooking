"use client";

import { Suspense } from "react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";

const DOC_TYPES = ["AADHAAR", "PAN", "GST", "VEHICLE_RC", "DRIVING_LICENSE"] as const;

function VendorKycUploadPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";
  const [uploaded, setUploaded] = useState<Record<string, boolean>>({});
  const [uploading, setUploading] = useState<string | null>(null);

  async function handleFileSelect(docType: string, file: File) {
    setUploading(docType);

    // Step 1: get presigned URL
    const presignRes = await fetch("/api/vendor/upload-document", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendorId,
        type: docType,
        filename: file.name,
        contentType: file.type,
      }),
    });
    const { uploadUrl, publicUrl } = await presignRes.json();

    // Step 2: upload file directly to S3/R2
    await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });

    // Step 3: confirm + save record
    await fetch("/api/vendor/upload-document", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vendorId, type: docType, publicUrl }),
    });

    setUploaded((prev) => ({ ...prev, [docType]: true }));
    setUploading(null);
  }

  if (!vendorId) {
    return <div className="p-6 text-red-600">Missing vendorId in URL.</div>;
  }

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Upload KYC Documents</h1>
      <p className="text-sm text-gray-500 mb-6">
        Aadhaar and PAN are required. Vehicle documents are needed only if you own transport
        vehicles.
      </p>

      <div className="space-y-4">
        {DOC_TYPES.map((docType) => (
          <div key={docType} className="border rounded-lg p-4 flex items-center justify-between">
            <span className="text-sm font-medium">{docType.replace("_", " ")}</span>
            {uploaded[docType] ? (
              <span className="text-green-600 text-sm">✓ Uploaded</span>
            ) : (
              <label className="text-sm text-blue-600 cursor-pointer">
                {uploading === docType ? "Uploading..." : "Choose File"}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*,.pdf"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(docType, e.target.files[0])}
                />
              </label>
            )}
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-400 mt-6">
        Once Aadhaar and PAN are uploaded, our team will review your KYC within 24-48 hours.
      </p>
    </div>
  );
}


export default function VendorKycUploadPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorKycUploadPage />
    </Suspense>
  );
}
