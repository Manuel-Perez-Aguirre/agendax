"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    name: "Calendario",
    href: "/appointments/calendar",
  },
  {
    name: "Citas",
    href: "/appointments",
  },
  {
    name: "Clientes",
    href: "/clients",
  },
  {
    name: "Servicios",
    href: "/services",
  },
  {
    name: "Disponibilidad",
    href: "/availability",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-64 border-r border-gray-200 bg-white">
      <div className="flex h-full flex-col">
        <div className="border-b border-gray-200 px-6 py-5">
          <h1 className="text-xl font-bold text-gray-900">
            AgendaX
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Administración
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-black text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}