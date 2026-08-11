import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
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

  const { data: customers, error: customersError } = await supabase
  .from("customers")
  .select("id, name, phone, email")
  .order("name");

  return (
  <main className="min-h-screen bg-gray-100 p-8">
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900">
        Dashboard
      </h1>

      <p className="mt-2 text-gray-600">
        Bienvenido, {user.email}
      </p>

      {/* Negocio */}
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          Mi negocio
        </h2>

        <div className="space-y-4">
          {memberships?.map((membership) => {
            const business = Array.isArray(membership.business)
              ? membership.business[0]
              : membership.business;

            return (
              <div
                key={business?.id}
                className="rounded-xl bg-white p-6 shadow"
              >
                <h3 className="text-xl font-semibold text-gray-900">
                  {business?.name}
                </h3>

                <p className="mt-1 text-gray-600">
                  Rol: {membership.role}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {business?.slug}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Clientes */}
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          Clientes
        </h2>

        {customersError ? (
          <p className="text-red-600">
            Error cargando clientes: {customersError.message}
          </p>
        ) : customers?.length === 0 ? (
          <p className="text-gray-600">
            No tienes clientes registrados.
          </p>
        ) : (
          <div className="space-y-4">
            {customers?.map((customer) => (
              <div
                key={customer.id}
                className="rounded-xl bg-white p-6 shadow"
              >
                <h3 className="text-lg font-semibold text-gray-900">
                  {customer.name}
                </h3>

                <p className="mt-1 text-gray-600">
                  {customer.email}
                </p>

                <p className="mt-1 text-gray-600">
                  {customer.phone}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  </main>
);
}