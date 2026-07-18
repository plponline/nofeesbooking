interface DashboardStatCardProps {
  label: string;
  value: string | number;
  accent?: "default" | "green" | "yellow" | "red";
}

const ACCENT_CLASSES: Record<string, string> = {
  default: "text-gray-900",
  green: "text-green-600",
  yellow: "text-yellow-600",
  red: "text-red-600",
};

export default function DashboardStatCard({ label, value, accent = "default" }: DashboardStatCardProps) {
  return (
    <div className="border rounded-lg p-4 bg-white">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${ACCENT_CLASSES[accent]}`}>{value}</p>
    </div>
  );
}
