"use client";

import { useEffect, useState } from "react";

export default function AdminUsersPage() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/admins");
    setAdmins(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate() {
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setForm({ name: "", phone: "", email: "", password: "" });
    load();
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Admin Team Members</h1>

      <table className="w-full border-collapse bg-white rounded-lg overflow-hidden mb-8">
        <thead className="bg-gray-50 text-left text-sm">
          <tr>
            <th className="p-3">Name</th>
            <th className="p-3">Phone</th>
            <th className="p-3">Email</th>
          </tr>
        </thead>
        <tbody>
          {admins.map((a) => (
            <tr key={a.id} className="border-t text-sm">
              <td className="p-3">{a.name}</td>
              <td className="p-3">{a.phone}</td>
              <td className="p-3">{a.email || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border rounded-lg p-4">
        <h2 className="font-semibold mb-3">Add New Admin</h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <input
            placeholder="Name"
            className="border rounded-md px-3 py-2 text-sm"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            placeholder="Phone"
            className="border rounded-md px-3 py-2 text-sm"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <input
            placeholder="Email (optional)"
            className="border rounded-md px-3 py-2 text-sm"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            className="border rounded-md px-3 py-2 text-sm"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        <button
          onClick={handleCreate}
          disabled={!form.name || !form.phone || !form.password || saving}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
        >
          {saving ? "Creating..." : "Add Admin"}
        </button>
      </div>
    </div>
  );
}
