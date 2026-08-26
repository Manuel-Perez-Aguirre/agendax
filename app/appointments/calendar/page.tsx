import { createClient } from "@/lib/supabase/server";
import { getDayRange } from "@/lib/appointments/getDayRange";
import { getAppointmentsForDate } from "@/lib/appointments/getAppointmentsForDate";
import { addDays, format, parseISO } from "date-fns";
import CalendarDayView from "./CalendarDayView";


export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{
    date?: string;
  }>;
}) {
  const supabase = await createClient();
  const { date: requestedDate } = await searchParams;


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

  const { data: memberships, error: membershipError } =
    await supabase
      .from("business_members")
      .select(`
        role,
        business:businesses (
          id,
          name,
          timezone
        )
      `)
      .eq("user_id", user.id);

  if (membershipError) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>
          Error cargando el negocio:{" "}
          {membershipError.message}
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
const timezone = "America/Mazatlan";

const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: business.timezone,
}).format(new Date());

const { data: customers, error: customersError } =
  await supabase
    .from("customers")
    .select("id, name")
    .eq("business_id", business.id)
    .order("name");

if (customersError) {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-bold">
        Calendario
      </h1>

      <p className="mt-4 text-red-600">
        Error cargando clientes:{" "}
        {customersError.message}
      </p>
    </main>
  );
}

const { data: services, error: servicesError } =
  await supabase
    .from("services")
    .select(
      "id, name, duration_minutes, price"
    )
    .eq("business_id", business.id)
    .eq("active", true)
    .order("name");

if (servicesError) {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-bold">
        Calendario
      </h1>

      <p className="mt-4 text-red-600">
        Error cargando servicios:{" "}
        {servicesError.message}
      </p>
    </main>
  );
}

const selectedDate =
  requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate)
    ? requestedDate
    : today;

const previousDate = format(
  addDays(parseISO(selectedDate), -1),
  "yyyy-MM-dd"
);

const nextDate = format(
  addDays(parseISO(selectedDate), 1),
  "yyyy-MM-dd"
);

const isToday = selectedDate === today;

const { startOfDay, endOfDay } = getDayRange(
  selectedDate,
  business.timezone
);

  const appointments = await getAppointmentsForDate(
    business.id,
    startOfDay,
    endOfDay
  );

  const selectedDateDisplay = new Intl.DateTimeFormat(
  "es-MX",
  {
    dateStyle: "full",
    timeZone: business.timezone,
  }
).format(new Date(startOfDay));

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-4xl">
        <div>
  <h1 className="text-3xl font-bold text-gray-900">
    Calendario
  </h1>

  <div className="mt-4 flex items-center justify-between gap-4">
    {isToday ? (
      <span className="rounded-lg px-4 py-2 text-gray-400">
        ← Anterior
      </span>
    ) : (
      <a
        href={`/appointments/calendar?date=${previousDate}`}
        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 hover:bg-gray-50"
      >
        ← Anterior
      </a>
    )}

    <div className="text-center">
      <p className="font-semibold text-gray-900">
        {selectedDateDisplay}
      </p>

      {!isToday && (
        <a
          href="/appointments/calendar"
          className="mt-1 inline-block text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          Hoy
        </a>
      )}
    </div>

    <a
      href={`/appointments/calendar?date=${nextDate}`}
      className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 hover:bg-gray-50"
    >
      Siguiente →
    </a>
  </div>
</div>

        <CalendarDayView
  appointments={appointments ?? []}
  customers={customers ?? []}
  services={services ?? []}
  timezone={timezone}
  selectedDate={selectedDate}
/>
      </div>
    </main>
  );
}