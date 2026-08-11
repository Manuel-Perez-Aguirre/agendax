import { createClient } from "@/lib/supabase/server";
import NewClientForm from "./NewClientForm";
import EditClientForm from "./EditClientForm";
import DeleteClientButton from "./DeleteClientButton";


export default async function ClientsPage() {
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

  const { data: customers, error } = await supabase
    .from("customers")
    .select("id, name, phone, email")
    .is("deleted_at", null)
    .order("name");
    

  if (error) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="text-2xl font-bold">Clientes</h1>

        <p className="mt-4 text-red-600">
          Error cargando clientes: {error.message}
        </p>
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

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Clientes
            </h1>

            <p className="mt-2 text-gray-600">
              Administra los clientes de tu negocio.
            </p>
          </div>

          <details>
            <summary className="cursor-pointer rounded-lg bg-black px-4 py-2 font-medium text-white">
            + Nuevo cliente
          </summary>

        <div className="mt-4 rounded-xl bg-white p-6 shadow">
            <NewClientForm businessId={business.id}/>
        </div>
        </details>
        </div>

        <div className="mt-8 space-y-4">
          {customers?.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow">
              <p className="text-gray-600">
                Todavía no tienes clientes registrados.
              </p>
            </div>
          ) : (
            customers?.map((customer) => (
              <details
                key={customer.id}
                className="rounded-xl bg-white p-6 shadow"
              >
                <summary className="cursor-pointer list-none">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {customer.name}
                    </h2>

                    <div className="mt-2 space-y-1 text-gray-600">
                      <p>{customer.email}</p>
                      <p>{customer.phone}</p>
                    </div>

                    <p className="mt-3 text-sm font-medium text-gray-500">
                      Editar cliente
                    </p>
                  </div>
                </summary>

                <EditClientForm
                  clientId={customer.id}
                  initialName={customer.name}
                  initialPhone={customer.phone ?? ""}
                  initialEmail={customer.email ?? ""}
                />
                <DeleteClientButton
                  clientId={customer.id}
                  clientName={customer.name}
                />
              </details>
              ))
          )}
        </div>
      </div>
    </main>
  );
}