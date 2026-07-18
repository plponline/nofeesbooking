"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface City {
  id: string;
  name: string;
  slug: string;
  status: string;
  localities: { id: string; name: string; slug: string; status: string }[];
}

export default function LocationsPage() {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/locations")
      .then((r) => r.json())
      .then((data) => {
        setCities(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Locations</h1>
        <div className="space-x-3">
          <Link href="/admin/locations/bulk-add" className="border px-4 py-2 rounded-md text-sm">
            Bulk Add Localities
          </Link>
          <Link href="/admin/locations/new" className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm">
            + New City
          </Link>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="space-y-4">
          {cities.map((city) => (
            <div key={city.id} className="bg-white border rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold">{city.name}</span>
                <Link
                  href={`/admin/locations/new?parentCityId=${city.id}`}
                  className="text-sm text-blue-600"
                >
                  + Add Locality
                </Link>
              </div>
              {city.localities.length > 0 && (
                <div className="mt-3 pl-4 border-l flex flex-wrap gap-2">
                  {city.localities.map((loc) => (
                    <span key={loc.id} className="text-xs bg-gray-100 px-2 py-1 rounded-full">
                      {loc.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
