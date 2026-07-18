"use client";

import { useEffect, useState } from "react";

interface Row {
  categoryId: string;
  categoryName: string;
  commissionPct: number;
  isDefault: boolean;
}

export default function CommissionSettingsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [edits, setEdits] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/commission-settings");
    setRows(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(categoryId: string) {
    const commissionPct = edits[categoryId];
    if (commissionPct == null) return;
    setSaving(categoryId);
    await fetch("/api/admin/commission-settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, commissionPct }),
    });
    setSaving(null);
    load();
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Commission Settings</h1>
      <p className="text-sm text-gray-500 mb-6">
        This percentage is deducted from every completed booking's payment before crediting the
        vendor's wallet. Categories without a custom rate use the 10% platform default.
      </p>

      <table className="w-full border-collapse bg-white rounded-lg overflow-hidden">
        <thead className="bg-gray-50 text-left text-sm">
          <tr>
            <th className="p-3">Category</th>
            <th className="p-3">Commission %</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.categoryId} className="border-t text-sm">
              <td className="p-3">
                {r.categoryName}
                {r.isDefault && <span className="text-xs text-gray-400 ml-2">(default)</span>}
              </td>
              <td className="p-3">
                <input
                  type="number"
                  className="w-20 border rounded-md px-2 py-1 text-sm"
                  defaultValue={r.commissionPct}
                  onChange={(e) =>
                    setEdits({ ...edits, [r.categoryId]: Number(e.target.value) })
                  }
                />
                %
              </td>
              <td className="p-3">
                <button
                  onClick={() => handleSave(r.categoryId)}
                  disabled={saving === r.categoryId}
                  className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-xs disabled:opacity-50"
                >
                  Save
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
