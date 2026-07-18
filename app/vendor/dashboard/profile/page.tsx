"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function VendorProfilePage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get("vendorId") || "";

  const [vendor, setVendor] = useState<any>(null);
  const [allCategories, setAllCategories] = useState<any[]>([]);
  const [allCities, setAllCities] = useState<any[]>([]);
  const [form, setForm] = useState({ businessName: "", ownerName: "", altPhone: "", email: "" });
  const [categoryIds, setCategoryIds] = useState<Set<string>>(new Set());
  const [locationIds, setLocationIds] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!vendorId) return;
    fetch(`/api/vendor/profile?vendorId=${vendorId}`)
      .then((r) => r.json())
      .then((data) => {
        setVendor(data);
        setForm({
          businessName: data.businessName,
          ownerName: data.ownerName,
          altPhone: data.altPhone || "",
          email: data.email || "",
        });
        setCategoryIds(new Set(data.categories.map((c: any) => c.categoryId)));
        setLocationIds(new Set(data.serviceAreas.map((a: any) => a.locationId)));
      });
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((data) => setAllCategories(data.map((c: any) => ({ id: c.id, name: c.name }))));
    fetch("/api/admin/locations")
      .then((r) => r.json())
      .then((data) => setAllCities(data.map((c: any) => ({ id: c.id, name: c.name }))));
  }, [vendorId]);

  function toggle(set: Set<string>, setFn: (s: Set<string>) => void, id: string) {
    const next = new Set(set);
    next.has(id) ? next.delete(id) : next.add(id);
    setFn(next);
  }

  async function handleSave() {
    setSaving(true);
    await fetch("/api/vendor/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendorId,
        ...form,
        categoryIds: Array.from(categoryIds),
        locationIds: Array.from(locationIds),
      }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (!vendorId) return <div className="p-6 text-red-600">Missing vendorId in URL.</div>;
  if (!vendor) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-2xl font-bold mb-6">Business Profile</h1>

      {["businessName", "ownerName", "altPhone", "email"].map((field) => (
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
      ))}

      <div className="mb-4">
        <label className="text-sm font-medium block mb-2">Service Categories</label>
        <div className="flex flex-wrap gap-2">
          {allCategories.map((c) => (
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
        <label className="text-sm font-medium block mb-2">Service Areas</label>
        <div className="flex flex-wrap gap-2">
          {allCities.map((c) => (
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

      {saved && <p className="text-green-600 text-sm mb-3">Profile updated!</p>}

      <button
        onClick={handleSave}
        disabled={saving}
        className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}


export default function VendorProfilePageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <VendorProfilePage />
    </Suspense>
  );
}
