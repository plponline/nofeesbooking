"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface City {
  id: string;
  name: string;
}

export default function BulkAddLocationsPage() {
  const router = useRouter();
  const [cities, setCities] = useState<City[]>([]);
  const [parentCityId, setParentCityId] = useState("");
  const [rawList, setRawList] = useState("");
  const [result, setResult] = useState<{ createdCount: number; skipped: string[] } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/locations")
      .then((r) => r.json())
      .then((data) => setCities(data));
  }, []);

  async function handleSubmit() {
    setSaving(true);
    const res = await fetch("/api/admin/locations/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentCityId, rawList }),
    });
    const data = await res.json();
    setResult(data);
    setSaving(false);
  }

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold mb-6">Bulk Add Localities</h1>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">Parent City</label>
        <select
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={parentCityId}
          onChange={(e) => setParentCityId(e.target.value)}
        >
          <option value="">Select a city...</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">
          Paste one locality per line (optionally "Name, State")
        </label>
        <textarea
          className="w-full border rounded-md px-3 py-2 text-sm font-mono"
          rows={10}
          placeholder={"BTM Layout, Bangalore\nWhitefield, Bangalore\nKoramangala, Bangalore"}
          value={rawList}
          onChange={(e) => setRawList(e.target.value)}
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!parentCityId || !rawList || saving}
        className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Adding..." : "Add All"}
      </button>

      {result && (
        <div className="mt-4 text-sm">
          <p className="text-green-700">Created {result.createdCount} localities.</p>
          {result.skipped.length > 0 && (
            <p className="text-gray-500">
              Skipped (already exist): {result.skipped.join(", ")}
            </p>
          )}
          <button onClick={() => router.push("/admin/locations")} className="text-blue-600 mt-2">
            Back to Locations
          </button>
        </div>
      )}
    </div>
  );
}
