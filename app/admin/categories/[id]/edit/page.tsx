"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import TemplateForm from "@/components/admin/TemplateForm";

export default function EditCategoryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [category, setCategory] = useState<any>(null);
  const [name, setName] = useState("");
  const [templateData, setTemplateData] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((all) => {
        const found = all.find((c: any) => c.id === id);
        setCategory(found);
        setName(found?.name ?? "");
        setTemplateData(found?.templateData ?? {});
      });
  }, [id]);

  async function handleSave() {
    setSaving(true);
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, templateData, status: category.status, sortOrder: category.sortOrder }),
    });
    setSaving(false);
    if (res.ok) router.push("/admin/categories");
  }

  if (!category) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Edit Category: {category.name}</h1>

      <div className="mb-6">
        <label className="text-sm font-medium block mb-1">Category Name</label>
        <input
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <TemplateForm
        fieldsSchema={category.template.fieldsSchema}
        data={templateData}
        onChange={(key, val) => setTemplateData((prev) => ({ ...prev, [key]: val }))}
      />

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
      <p className="text-xs text-gray-500 mt-2">
        Saving here updates the default content on every location page under this category
        (unless a location has overridden that specific field).
      </p>
    </div>
  );
}
