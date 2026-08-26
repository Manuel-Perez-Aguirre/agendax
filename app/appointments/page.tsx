import { createClient } from "@/lib/supabase/server";
import NewAppointmentForm from "./NewAppointmentForm";
import UpdateAppointmentStatus from "./UpdateAppointmentStatus";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  completed: "Completada",
  cancelled: "Cancelada",
  no_show: "No se presentó",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500",
  confirmed: "bg-green-500",
  completed: "bg-blue-500",
  cancelled: "bg-red-500",
  no_show: "bg-gray-500",
};

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    date?: string;
    time?: string;
  }>;
}) {
  const { date: initialDate, time: initialSlot } =
    await searchParams;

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

  const { data: memberships, error: membershipError } =
    await supabase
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
          Error cargando el negocio:{" "}
          {membershipError.message}
        </p>
      </main>
    );
  }

  const business = Array.isArray(
    memberships?.[0]?.business
  )
    ? memberships?.[0]?.business[0]
    : memberships?.[0]?.business;

  if (!business) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>No tienes un negocio asociado.</p>
      </main>
    );
  }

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
          Citas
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
          Citas
        </h1>

        <p className="mt-4 text-red-600">
          Error cargando servicios:{" "}
          {servicesError.message}
        </p>
      </main>
    );
  }

  const { data: appointments, error } =
    await supabase
      .from("appointments")
      .select(`
        id,
        start_at,
        end_at,
        status,
        customer:customers!appointments_customer_id_fkey (
          id,
          name
        ),
        service:services!appointments_service_id_fkey (
          id,
          name,
          duration_minutes,
          price
        )
      `)
      .eq("business_id", business.id)
      .order("start_at");

  if (error) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="text-2xl font-bold">
          Citas
        </h1>

        <p className="mt-4 text-red-600">
          Error cargando citas: {error.message}
        </p>
      </main>
    );
  }

  const hasInitialAppointmentTime =
    Boolean(initialDate && initialSlot);

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Citas
          </h1>

          <p className="mt-2 text-gray-600">
            Administra las citas de tu negocio.
          </p>
        </div>

        <details
          className="mt-6"
          open={hasInitialAppointmentTime}
        >
          <summary className="cursor-pointer rounded-lg bg-black px-4 py-3 font-medium text-white">
            + Nueva cita
          </summary>

          <NewAppointmentForm
            customers={customers ?? []}
            services={services ?? []}
            initialDate={initialDate}
            initialSlot={initialSlot}
          />
        </details>

        <div className="mt-8 space-y-4">
          {appointments?.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow">
              <p className="text-gray-600">
                Todavía no tienes citas registradas.
              </p>
            </div>
          ) : (
            appointments?.map((appointment) => {
              const service = Array.isArray(
                appointment.service
              )
                ? appointment.service[0]
                : appointment.service;

              const customer = Array.isArray(
                appointment.customer
              )
                ? appointment.customer[0]
                : appointment.customer;

              return (
                <div
                  key={appointment.id}
                  className="rounded-xl bg-white p-6 shadow"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">
                        {customer?.name}
                      </h2>

                      <p className="mt-1 text-gray-600">
                        {service?.name}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`h-3 w-3 rounded-full ${
                          STATUS_COLORS[
                            appointment.status
                          ] ?? "bg-gray-500"
                        }`}
                        aria-label={
                          STATUS_LABELS[
                            appointment.status
                          ] ?? appointment.status
                        }
                      />

                      <span className="text-sm font-medium text-gray-700">
                        {STATUS_LABELS[
                          appointment.status
                        ] ?? appointment.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1 text-gray-600">
                    <p>
                      {new Date(
                        appointment.start_at
                      ).toLocaleString("es-MX", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>

                    <p>
                      Duración:{" "}
                      {service?.duration_minutes} minutos
                    </p>

                    {service?.price !== null &&
                      service?.price !== undefined && (
                        <p>
                          Precio: ${service.price}
                        </p>
                      )}
                  </div>

                  <UpdateAppointmentStatus
                    appointmentId={appointment.id}
                    currentStatus={
                      appointment.status
                    }
                  />
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}