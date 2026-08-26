import { createClient } from "@/lib/supabase/server";

export async function getAppointmentsForDate(
  businessId: string,
  startOfDay: string,
  endOfDay: string
) {
  const supabase = await createClient();

  const { data, error } = await supabase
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
    .eq("business_id", businessId)
    .lt("start_at", endOfDay)
    .gt("end_at", startOfDay)
    .neq("status", "cancelled")
    .order("start_at");

  if (error) {
    throw new Error(
      `Error cargando citas: ${error.message}`
    );
  }

  return data;
}