"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  status: string;
  _count: { pages: number };
  template: { name: string };
}

export default function CategoriesListPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((data) => {
        setCategories(data);
        setLoading(false);
      });
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this category and all its location pages?")) return;
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Categories</h1>
        <Link
          href="/admin/categories/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm"
        >
          + New Category
        </Link>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="w-full border-collapse bg-white rounded-lg overflow-hidden">
          <thead className="bg-gray-50 text-left text-sm">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Template</th>
              <th className="p-3">Pages</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="border-t text-sm">
                <td className="p-3">{c.name}</td>
                <td className="p-3 text-gray-500">{c.slug}</td>
                <td className="p-3">{c.template?.name}</td>
                <td className="p-3">{c._count?.pages ?? 0}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      c.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="p-3 space-x-3">
                  <Link href={`/admin/categories/${c.id}/edit`} className="text-blue-600">
                    Edit
                  </Link>
                  <Link href={`/admin/categories/${c.id}/location-mapping`} className="text-blue-600">
                    Map Locations
                  </Link>
                  <button onClick={() => handleDelete(c.id)} className="text-red-600">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
