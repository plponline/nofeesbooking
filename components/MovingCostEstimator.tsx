"use client";

import { useState } from "react";

interface VehicleOption {
  value: string;
  label: string;
}

const VEHICLE_OPTIONS: VehicleOption[] = [
  { value: "TATA_ACE", label: "Tata Ace (750kg) — 1BHK" },
  { value: "LCV_14FT", label: "14ft Truck — 2BHK" },
  { value: "LCV_17FT", label: "17ft Truck — 3BHK" },
  { value: "TRUCK_19FT", label: "19ft Truck — 4BHK+" },
];

export default function MovingCostEstimator({ categoryId }: { categoryId: string }) {
  const [vehicleType, setVehicleType] = useState(VEHICLE_OPTIONS[0].value);
  const [distanceKm, setDistanceKm] = useState(10);
  const [laborCount, setLaborCount] = useState(2);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleEstimate() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/pricing/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, vehicleType, distanceKm, laborCount }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setResult(data);
  }

  return (
    <section className="max-w-lg border rounded-xl p-6 bg-white shadow-sm">
      <h3 className="text-lg font-semibold mb-4">Get an Instant Moving Cost Estimate</h3>

      <div className="mb-3">
        <label className="text-sm font-medium block mb-1">Home Size / Vehicle Needed</label>
        <select
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={vehicleType}
          onChange={(e) => setVehicleType(e.target.value)}
        >
          {VEHICLE_OPTIONS.map((v) => (
            <option key={v.value} value={v.value}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="text-sm font-medium block mb-1">Distance (km)</label>
        <input
          type="number"
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={distanceKm}
          onChange={(e) => setDistanceKm(Number(e.target.value))}
        />
      </div>

      <div className="mb-4">
        <label className="text-sm font-medium block mb-1">Labor Helpers</label>
        <input
          type="number"
          className="w-full border rounded-md px-3 py-2 text-sm"
          value={laborCount}
          onChange={(e) => setLaborCount(Number(e.target.value))}
        />
      </div>

      <button
        onClick={handleEstimate}
        disabled={loading}
        className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {loading ? "Calculating..." : "Get Estimate"}
      </button>

      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}

      {result && (
        <div className="mt-4 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <span>Base Fare</span>
            <span>₹{result.baseFare.toFixed(0)}</span>
          </div>
          <div className="flex justify-between">
            <span>Distance Charge</span>
            <span>₹{result.distanceCharge.toFixed(0)}</span>
          </div>
          <div className="flex justify-between">
            <span>Labor Charge</span>
            <span>₹{result.laborCharge.toFixed(0)}</span>
          </div>
          <div className="flex justify-between font-semibold text-base mt-2 pt-2 border-t">
            <span>Estimated Total</span>
            <span>₹{result.total.toFixed(0)}</span>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            This is an estimate. Final price may vary based on actual items and vendor quotation.
          </p>
        </div>
      )}
    </section>
  );
}
