import { Bell, Search, UserCircle2 } from "lucide-react";

export default function Navbar() {
  return (
    <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Welcome Back 👋
        </h2>

        <p className="text-gray-500">
          Manage your business with confidence.
        </p>
      </div>

      <div className="flex items-center gap-6">
        <Search
          className="text-gray-500 cursor-pointer"
          size={22}
        />

        <Bell
          className="text-gray-500 cursor-pointer"
          size={22}
        />

        <UserCircle2
          className="text-teal-700"
          size={38}
        />
      </div>
    </header>
  );
}