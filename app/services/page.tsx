import { createClient } from "@/lib/supabase/server";
import NewServiceForm from "./NewServiceForm";
import EditServiceForm from "./EditServiceForm";
import DeactivateServiceButton from "./DeactivateServiceButton";
import ActivateServiceButton from "./ActivateServiceButton";




export default async function ServicesPage() {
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
      <p>Error cargando el negocio: {membershipError.message}</p>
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

  const { data: services, error } = await supabase
  .from("services")
  .select(
    "id, name, description, duration_minutes, price, active"
  )
  .order("active", { ascending: false })
  .order("name");

  if (error) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="text-2xl font-bold">Servicios</h1>

        <p className="mt-4 text-red-600">
          Error cargando servicios: {error.message}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Servicios
            </h1>

            <p className="mt-2 text-gray-600">
              Administra los servicios que ofrece tu negocio.
            </p>
          </div>

                  <details>
                      <summary className="cursor-pointer rounded-lg bg-black px-4 py-2 font-medium text-white">
                          + Nuevo servicio
                      </summary>

                      <div className="mt-4 rounded-xl bg-white p-6 shadow">
                          <NewServiceForm businessId={business.id} />
                      </div>
                  </details>
        </div>

        <div className="mt-8 space-y-4">
          {services?.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow">
              <p className="text-gray-600">
                Todavía no tienes servicios registrados.
              </p>
            </div>
          ) : (
                          services?.map((service) => (
                              <details
                                  key={service.id}
                                  className="rounded-xl bg-white p-6 shadow"
                              >
                                  <summary className="cursor-pointer list-none">
                                      <div className="flex items-start justify-between">
                                          <div>
                                              <div className="flex items-center gap-3">
                                                  <span
                                                      className={`h-3 w-3 rounded-full ${service.active ? "bg-green-500" : "bg-red-500"
                                                          }`}
                                                      aria-label={service.active ? "Servicio activo" : "Servicio desactivado"}
                                                  />

                                                  <h2 className="text-lg font-semibold text-gray-900">
                                                      {service.name}
                                                  </h2>
                                              </div>

                                              {service.description && (
                                                  <p className="mt-1 text-gray-600">
                                                      {service.description}
                                                  </p>
                                              )}
                                          </div>

                                          <div className="text-right">
                                              <p className="font-semibold text-gray-900">
                                                  {service.price !== null
                                                      ? `$${service.price}`
                                                      : "Sin precio"}
                                              </p>

                                              <p className="text-sm text-gray-500">
                                                  {service.duration_minutes} minutos
                                              </p>
                                          </div>
                                      </div>

                                      <p className="mt-3 text-sm font-medium text-gray-500">
                                          Editar servicio
                                      </p>
                                  </summary>

                                  <EditServiceForm
                                      serviceId={service.id}
                                      initialName={service.name}
                                      initialDescription={service.description ?? ""}
                                      initialDurationMinutes={service.duration_minutes}
                                      initialPrice={service.price}
                                  />
                                  {service.active ? (
                                    <DeactivateServiceButton
                                    serviceId={service.id}
                                    serviceName={service.name}
                                    />
                                ) : (
                                    <ActivateServiceButton
                                    serviceId={service.id}
                                    serviceName={service.name}
                                    />
                                    )}
                              </details>
                          ))
          )}
        </div>
      </div>
    </main>
  );
}