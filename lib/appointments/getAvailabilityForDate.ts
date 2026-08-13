import { createClient } from "@/lib/supabase/server";

export async function getAvailabilityForDate(
  businessId: string,
  date: Date
) {
  const supabase = await createClient();

  const dayOfWeek = date.getDay() === 0
    ? 7
    : date.getDay();

  const { data, error } = await supabase
    .from("availability")
    .select("id, day_of_week, start_time, end_time")
    .eq("business_id", businessId)
    .eq("day_of_week", dayOfWeek)
    .order("start_time");

  if (error) {
    throw new Error(
      `Error cargando disponibilidad: ${error.message}`
    );
  }

  return data;
}