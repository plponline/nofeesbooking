"use client";

import { Suspense } from "react";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function NewLocationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const parentCityIdFromQuery = searchParams.get("parentCityId") || "";

  const [name, setName] = useState("");
  const [type, setType] = useState(parentCityIdFromQuery ? "LOCALITY" : "CITY");
  const [state, setState] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    const res = await fetch("/api/admin/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        type,
        state,
        parentCityId: type === "LOCALITY" ? parentCityIdFromQuery : undefined,
      }),
    });
    setSaving(false);
    if (res.ok) router.push("/admin/locations");
  }

  return (
    <div className="p-6 max-w-md">
      <h1 className="text-2xl font-bold mb-6">
        {type === "LOCALITY" ? "New Locality" : "New City"}
      </h1>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">Type</label>
        <select
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="CITY">City</option>
          <option value="LOCALITY">Locality (sub-area)</option>
        </select>
      </div>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">Name</label>
        <input
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={type === "LOCALITY" ? "e.g. BTM Layout" : "e.g. Bangalore"}
        />
      </div>

      <div className="mb-6">
        <label className="text-sm font-medium block mb-1">State</label>
        <input
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={state}
          onChange={(e) => setState(e.target.value)}
          placeholder="e.g. Karnataka"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={!name || saving}
        className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
}


export default function NewLocationPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
      <NewLocationPage />
    </Suspense>
  );
}
