export default function KPICard({
  title,
  value,
  change,
  color,
}) {
  const colors = {
    green: "bg-green-100 text-green-700",
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
    teal: "bg-teal-100 text-teal-700",
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-lg transition-all duration-300">
      <div
        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${colors[color]}`}
      >
        {title}
      </div>

      <h2 className="text-3xl font-bold mt-5 text-gray-800">
        {value}
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        {change}
      </p>
    </div>
  );
}