"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface City {
  id: string;
  name: string;
  slug: string;
  localities: { id: string; name: string; slug: string }[];
}

export default function LocationMappingPage() {
  const { id } = useParams<{ id: string }>();
  const [category, setCategory] = useState<{ name: string; slug: string } | null>(null);
  const [cities, setCities] = useState<City[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<{ generatedCount: number; generatedPaths: string[] } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((all) => setCategory(all.find((c: any) => c.id === id)));
    fetch("/api/admin/locations")
      .then((r) => r.json())
      .then(setCities);
  }, [id]);

  function toggle(locationId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(locationId) ? next.delete(locationId) : next.add(locationId);
      return next;
    });
  }

  function selectAllInCity(city: City) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.add(city.id);
      city.localities.forEach((l) => next.add(l.id));
      return next;
    });
  }

  async function handleGenerate() {
    setSaving(true);
    const res = await fetch(`/api/admin/categories/${id}/location-map`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locationIds: Array.from(selected) }),
    });
    const data = await res.json();
    setResult(data);
    setSaving(false);
  }

  if (!category) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-2">Map Locations: {category.name}</h1>
      <p className="text-sm text-gray-500 mb-6">
        Select cities/localities below. Each selection instantly generates a live SEO page at
        /{category.slug}/{"{location-slug}"}/
      </p>

      <div className="space-y-4 mb-6">
        {cities.map((city) => (
          <div key={city.id} className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={selected.has(city.id)}
                  onChange={() => toggle(city.id)}
                />
                {city.name}
                <span className="text-xs text-gray-400 font-normal">
                  /{category.slug}/{city.slug}
                </span>
              </label>
              <button onClick={() => selectAllInCity(city)} className="text-xs text-blue-600">
                Select all localities in {city.name}
              </button>
            </div>

            <div className="pl-6 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {city.localities.map((loc) => (
                <label key={loc.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.has(loc.id)}
                    onChange={() => toggle(loc.id)}
                  />
                  {loc.name}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleGenerate}
        disabled={selected.size === 0 || saving}
        className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Generating..." : `Generate ${selected.size} Page(s)`}
      </button>

      {result && (
        <div className="mt-6 text-sm bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-700 mb-2">
            {result.generatedCount} page(s) generated and made live instantly:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            {result.generatedPaths.map((p) => (
              <li key={p}>
                <a href={p} target="_blank" className="text-blue-600">
                  {p}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
