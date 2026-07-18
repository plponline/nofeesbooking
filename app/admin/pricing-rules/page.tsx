"use client";

import { useEffect, useState } from "react";

interface Category {
  id: string;
  name: string;
}

interface Rule {
  id: string;
  label: string;
  vehicleType: string;
  baseFare: number;
  perKmRate: number;
  perKgRate: number | null;
  minCharge: number;
  includedKm: number;
  status: string;
}

const VEHICLE_TYPES = [
  "MINI_TRUCK",
  "TATA_ACE",
  "LCV_14FT",
  "LCV_17FT",
  "TRUCK_19FT",
  "TRUCK_22FT",
  "BIKE",
  "CUSTOM",
];

export default function PricingRulesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [rules, setRules] = useState<Rule[]>([]);
  const [form, setForm] = useState({
    vehicleType: VEHICLE_TYPES[0],
    label: "",
    baseFare: 500,
    perKmRate: 15,
    perKgRate: 0,
    minCharge: 1000,
    includedKm: 5,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((data) => setCategories(data.map((c: any) => ({ id: c.id, name: c.name }))));
  }, []);

  async function loadRules(catId: string) {
    if (!catId) return setRules([]);
    const res = await fetch(`/api/admin/pricing-rules?categoryId=${catId}`);
    setRules(await res.json());
  }

  useEffect(() => {
    loadRules(categoryId);
  }, [categoryId]);

  async function handleAddRule() {
    setSaving(true);
    await fetch("/api/admin/pricing-rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, ...form }),
    });
    setSaving(false);
    loadRules(categoryId);
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/pricing-rules/${id}`, { method: "DELETE" });
    loadRules(categoryId);
  }

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Pricing Rules</h1>

      <div className="mb-6">
        <label className="text-sm font-medium block mb-1">Category</label>
        <select
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Select a category...</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {categoryId && (
        <>
          <table className="w-full border-collapse bg-white rounded-lg overflow-hidden mb-6">
            <thead className="bg-gray-50 text-left text-sm">
              <tr>
                <th className="p-3">Label</th>
                <th className="p-3">Vehicle</th>
                <th className="p-3">Base Fare</th>
                <th className="p-3">Per KM</th>
                <th className="p-3">Min Charge</th>
                <th className="p-3">Included KM</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.id} className="border-t text-sm">
                  <td className="p-3">{r.label}</td>
                  <td className="p-3">{r.vehicleType}</td>
                  <td className="p-3">₹{r.baseFare}</td>
                  <td className="p-3">₹{r.perKmRate}/km</td>
                  <td className="p-3">₹{r.minCharge}</td>
                  <td className="p-3">{r.includedKm} km</td>
                  <td className="p-3">
                    <button onClick={() => handleDelete(r.id)} className="text-red-600">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border rounded-lg p-4">
            <h2 className="font-semibold mb-3">Add New Pricing Rule</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Vehicle Type</label>
                <select
                  className="w-full border rounded-md px-2 py-1.5 text-sm"
                  value={form.vehicleType}
                  onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                >
                  {VEHICLE_TYPES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Label</label>
                <input
                  className="w-full border rounded-md px-2 py-1.5 text-sm"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="e.g. Tata Ace (750kg)"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Base Fare (₹)</label>
                <input
                  type="number"
                  className="w-full border rounded-md px-2 py-1.5 text-sm"
                  value={form.baseFare}
                  onChange={(e) => setForm({ ...form, baseFare: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Per KM Rate (₹)</label>
                <input
                  type="number"
                  className="w-full border rounded-md px-2 py-1.5 text-sm"
                  value={form.perKmRate}
                  onChange={(e) => setForm({ ...form, perKmRate: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Min Charge (₹)</label>
                <input
                  type="number"
                  className="w-full border rounded-md px-2 py-1.5 text-sm"
                  value={form.minCharge}
                  onChange={(e) => setForm({ ...form, minCharge: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Included KM</label>
                <input
                  type="number"
                  className="w-full border rounded-md px-2 py-1.5 text-sm"
                  value={form.includedKm}
                  onChange={(e) => setForm({ ...form, includedKm: Number(e.target.value) })}
                />
              </div>
            </div>
            <button
              onClick={handleAddRule}
              disabled={!form.label || saving}
              className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : "Add Rule"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
