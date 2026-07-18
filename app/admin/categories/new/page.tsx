"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TemplateForm from "@/components/admin/TemplateForm";

interface TemplateOption {
  id: string;
  name: string;
  fieldsSchema: any[];
}

export default function NewCategoryPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<TemplateOption[]>([]);
  const [templateId, setTemplateId] = useState("");
  const [name, setName] = useState("");
  const [templateData, setTemplateData] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/templates")
      .then((r) => r.json())
      .then(setTemplates);
  }, []);

  const selectedTemplate = templates.find((t) => t.id === templateId);

  async function handleSave() {
    setSaving(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, templateId, templateData }),
    });
    setSaving(false);
    if (res.ok) router.push("/admin/categories");
  }

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">New Category</h1>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">Category Name</label>
        <input
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Packers and Movers"
        />
      </div>

      <div className="mb-6">
        <label className="text-sm font-medium block mb-1">Template</label>
        <select
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={templateId}
          onChange={(e) => {
            setTemplateId(e.target.value);
            setTemplateData({});
          }}
        >
          <option value="">Select a template...</option>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {selectedTemplate && (
        <TemplateForm
          fieldsSchema={selectedTemplate.fieldsSchema}
          data={templateData}
          onChange={(key, val) => setTemplateData((prev) => ({ ...prev, [key]: val }))}
        />
      )}

      <button
        onClick={handleSave}
        disabled={!name || !templateId || saving}
        className="mt-6 bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Category"}
      </button>
    </div>
  );
}
