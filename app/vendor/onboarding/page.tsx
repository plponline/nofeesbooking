"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Option {
  id: string;
  name: string;
}

export default function VendorOnboardingPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Option[]>([]);
  const [cities, setCities] = useState<Option[]>([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    businessName: "",
    ownerName: "",
    gstNumber: "",
    panNumber: "",
  });
  const [categoryIds, setCategoryIds] = useState<Set<string>>(new Set());
  const [locationIds, setLocationIds] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [vendorId, setVendorId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((data) => setCategories(data.map((c: any) => ({ id: c.id, name: c.name }))));
    fetch("/api/admin/locations")
      .then((r) => r.json())
      .then((data) => setCities(data.map((c: any) => ({ id: c.id, name: c.name }))));
  }, []);

  function toggle(set: Set<string>, setFn: (s: Set<string>) => void, id: string) {
    const next = new Set(set);
    next.has(id) ? next.delete(id) : next.add(id);
    setFn(next);
  }

  async function handleSubmit() {
    setSaving(true);
    setError("");
    const res = await fetch("/api/vendor/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        categoryIds: Array.from(categoryIds),
        locationIds: Array.from(locationIds),
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setVendorId(data.vendorId);
  }

  if (vendorId) {
    return (
      <div className="max-w-lg mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Registration Received 🎉</h1>
        <p className="text-gray-600 mb-4">
          Your vendor ID is <strong>{vendorId}</strong>. Please upload your Aadhaar and PAN to
          complete KYC verification.
        </p>
        <button
          onClick={() => router.push(`/vendor/kyc-upload?vendorId=${vendorId}`)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm"
        >
          Upload KYC Documents
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Become a Verified Vendor</h1>

      {["name", "phone", "email", "businessName", "ownerName", "gstNumber", "panNumber"].map(
        (field) => (
          <div key={field} className="mb-4">
            <label className="text-sm font-medium block mb-1 capitalize">
              {field.replace(/([A-Z])/g, " $1")}
            </label>
            <input
              className="w-full border rounded-md px-3 py-2 text-sm"
              value={(form as any)[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            />
          </div>
        )
      )}

      <div className="mb-4">
        <label className="text-sm font-medium block mb-2">Services you offer</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <label key={c.id} className="flex items-center gap-1 text-sm border rounded-full px-3 py-1">
              <input
                type="checkbox"
                checked={categoryIds.has(c.id)}
                onChange={() => toggle(categoryIds, setCategoryIds, c.id)}
              />
              {c.name}
            </label>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <label className="text-sm font-medium block mb-2">Cities you serve</label>
        <div className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <label key={c.id} className="flex items-center gap-1 text-sm border rounded-full px-3 py-1">
              <input
                type="checkbox"
                checked={locationIds.has(c.id)}
                onChange={() => toggle(locationIds, setLocationIds, c.id)}
              />
              {c.name}
            </label>
          ))}
        </div>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={saving || !form.name || !form.phone || !form.businessName}
        className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Submitting..." : "Register as Vendor"}
      </button>
    </div>
  );
}
