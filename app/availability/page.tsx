import { createClient } from "@/lib/supabase/server";
import NewAvailabilityForm from "./NewAvailabilityForm";
import DeleteAvailabilityButton from "./DeleteAvailabilityButton";
import EditAvailabilityForm from "./EditAvailabilityForm";


const DAYS = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 7, label: "Domingo" },
];

export default async function AvailabilityPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>No estás autenticado.</p>
      </main>
    );
  }

  const { data: memberships, error: membershipError } = await supabase
    .from("business_members")
    .select(`
      role,
      business:businesses (
        id,
        name,
        slug
      )
    `)
    .eq("user_id", user.id);

  if (membershipError) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>
          Error cargando el negocio: {membershipError.message}
        </p>
      </main>
    );
  }

  const business = Array.isArray(memberships?.[0]?.business)
    ? memberships?.[0]?.business[0]
    : memberships?.[0]?.business;

  if (!business) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>No tienes un negocio asociado.</p>
      </main>
    );
  }

  const { data: availability, error } = await supabase
    .from("availability")
    .select("id, day_of_week, start_time, end_time")
    .order("day_of_week")
    .order("start_time");

  if (error) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="text-2xl font-bold">
          Disponibilidad
        </h1>

        <p className="mt-4 text-red-600">
          Error cargando disponibilidad: {error.message}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Disponibilidad
          </h1>

          <p className="mt-2 text-gray-600">
            Configura los horarios en los que tu negocio está disponible.
          </p>
        </div>
              <details className="mt-6">
                  <summary className="cursor-pointer rounded-lg bg-black px-4 py-2 font-medium text-white">
                      + Agregar horario
                  </summary>

                  <div className="mt-4 rounded-xl bg-white p-6 shadow">
                      <NewAvailabilityForm businessId={business.id} />
                  </div>
              </details>
        <div className="mt-8 space-y-4">
          {DAYS.map((day) => {
            const dayAvailability =
              availability?.filter(
                (slot) => slot.day_of_week === day.value
              ) ?? [];

            return (
              <div
                key={day.value}
                className="rounded-xl bg-white p-6 shadow"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {day.label}
                  </h2>

                  <span
                    className={`h-3 w-3 rounded-full ${
                      dayAvailability.length > 0
                        ? "bg-green-500"
                        : "bg-red-500"
                    }`}
                    aria-label={
                      dayAvailability.length > 0
                        ? "Día disponible"
                        : "Día no disponible"
                    }
                  />
                </div>

                {dayAvailability.length === 0 ? (
                  <p className="mt-3 text-gray-500">
                    No disponible
                  </p>
                ) : (
                  <div className="mt-4 space-y-2">
                    {dayAvailability.map((slot) => (
                    <details
                            key={slot.id}
                            className="rounded-lg border border-gray-200"
                        >
                            <summary className="flex cursor-pointer items-center justify-between px-4 py-3">
                                <span className="text-gray-900">
                                    {slot.start_time.slice(0, 5)} —{" "}
                                    {slot.end_time.slice(0, 5)}
                                </span>

                                <span className="text-sm font-medium text-gray-500">
                                    Editar
                                </span>
                            </summary>

                            <div className="border-t border-gray-200 p-4">
                                <EditAvailabilityForm
                                    availabilityId={slot.id}
                                    initialDayOfWeek={slot.day_of_week}
                                    initialStartTime={slot.start_time}
                                    initialEndTime={slot.end_time}
                                />

                                <DeleteAvailabilityButton
                                    availabilityId={slot.id}
                                />
                            </div>
                        </details>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}