"use client";

import { useEffect, useState } from "react";

const FIELDS = [
  { key: "site_name", label: "Site Name" },
  { key: "support_phone", label: "Support Phone" },
  { key: "support_email", label: "Support Email" },
  { key: "default_broadcast_radius_km", label: "Default Lead Broadcast Radius (km)" },
];

export default function AdminSettingsPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then(setValues);
  }, []);

  async function handleSave() {
    setSaving(true);
    await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-2xl font-bold mb-6">Platform Settings</h1>

      {FIELDS.map((f) => (
        <div key={f.key} className="mb-4">
          <label className="text-sm font-medium block mb-1">{f.label}</label>
          <input
            className="w-full border rounded-md px-3 py-2 text-sm"
            value={values[f.key] || ""}
            onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
          />
        </div>
      ))}

      {saved && <p className="text-green-600 text-sm mb-3">Settings saved!</p>}

      <button
        onClick={handleSave}
        disabled={saving}
        className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </div>
  );
}
