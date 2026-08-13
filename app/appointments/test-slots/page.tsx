import { getAvailableSlotsForDate } from "@/lib/appointments/getAvailableSlotsForDate";

export default async function TestSlotsPage() {
  const businessId = "dad8b036-f704-4345-8f32-76ad255c8319";

  const slots = await getAvailableSlotsForDate(
    businessId,
    "2026-08-17",
    50,
    "America/Mazatlan"
  );

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold text-gray-900">
          Prueba de horarios
        </h1>

        <p className="mt-2 text-gray-600">
          Lunes 17 de agosto · Servicio de 50 minutos
        </p>

        <div className="mt-6 space-y-2">
          {slots.length === 0 ? (
            <p className="text-gray-600">
              No hay horarios disponibles.
            </p>
          ) : (
            slots.map((slot) => (
              <div
                key={slot}
                className="rounded-lg border border-gray-200 px-4 py-3 text-gray-900"
              >
                {slot}
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}