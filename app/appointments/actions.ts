"use server";

import { createClient } from "@/lib/supabase/server";
import { getAvailableSlotsForDate } from "@/lib/appointments/getAvailableSlotsForDate";
import { fromZonedTime } from "date-fns-tz";

async function getBusinessForUser() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("No estás autenticado.");
  }

  const { data: memberships, error } = await supabase
    .from("business_members")
    .select(`
      role,
      business:businesses (
        id,
        name,
        slug,
        timezone
      )
    `)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(
      `Error cargando el negocio: ${error.message}`
    );
  }

  const business = Array.isArray(memberships?.[0]?.business)
    ? memberships?.[0]?.business[0]
    : memberships?.[0]?.business;

  if (!business) {
    throw new Error("No tienes un negocio asociado.");
  }

  return {
    supabase,
    business,
    user,
  };
}

export async function getAppointmentSlots(
  serviceId: string,
  date: string
) {
  const { supabase, business } = await getBusinessForUser();

  const { data: service, error } = await supabase
    .from("services")
    .select("id, duration_minutes, active")
    .eq("id", serviceId)
    .eq("business_id", business.id)
    .single();

  if (error) {
    throw new Error(
      `Error cargando el servicio: ${error.message}`
    );
  }

  if (!service.active) {
    throw new Error("El servicio seleccionado está desactivado.");
  }

  const slots = await getAvailableSlotsForDate(
    business.id,
    date,
    service.duration_minutes,
    business.timezone
  );

  return slots;
}

export async function createAppointment(
  customerId: string,
  serviceId: string,
  date: string,
  time: string
) {
  const { supabase, business } = await getBusinessForUser();

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: business.timezone,
  }).format(new Date());

  if (date < today) {
    throw new Error(
      "No puedes crear una cita en una fecha que ya pasó."
    );
  }

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select("id")
    .eq("id", customerId)
    .eq("business_id", business.id)
    .single();

  if (customerError || !customer) {
    throw new Error("El cliente seleccionado no es válido.");
  }

  const { data: service, error: serviceError } = await supabase
    .from("services")
    .select("id, duration_minutes, active")
    .eq("id", serviceId)
    .eq("business_id", business.id)
    .single();

  if (serviceError || !service) {
    throw new Error("El servicio seleccionado no es válido.");
  }

  if (!service.active) {
    throw new Error(
      "El servicio seleccionado está desactivado."
    );
  }

  const slots = await getAvailableSlotsForDate(
    business.id,
    date,
    service.duration_minutes,
    business.timezone
  );

  if (!slots.includes(time)) {
    throw new Error(
      "El horario seleccionado ya no está disponible."
    );
  }

  const startAt = fromZonedTime(
    `${date}T${time}:00`,
    business.timezone
  );

  const endAt = new Date(
    startAt.getTime() +
      service.duration_minutes * 60 * 1000
  );

  const { error: appointmentError } = await supabase
    .from("appointments")
    .insert({
      business_id: business.id,
      customer_id: customer.id,
      service_id: service.id,
      start_at: startAt.toISOString(),
      end_at: endAt.toISOString(),
      status: "pending",
    });

  if (appointmentError) {
    throw new Error(
      `Error creando la cita: ${appointmentError.message}`
    );
  }

  return {
    success: true,
  };
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status:
    | "pending"
    | "confirmed"
    | "completed"
    | "cancelled"
    | "no_show"
) {
  const { supabase, business } = await getBusinessForUser();

  const { data: appointment, error: appointmentError } =
    await supabase
      .from("appointments")
      .select("id")
      .eq("id", appointmentId)
      .eq("business_id", business.id)
      .single();

  if (appointmentError || !appointment) {
    throw new Error("La cita seleccionada no es válida.");
  }

  const { error } = await supabase
    .from("appointments")
    .update({
      status,
    })
    .eq("id", appointment.id)
    .eq("business_id", business.id);

  if (error) {
    throw new Error(
      `Error actualizando la cita: ${error.message}`
    );
  }

  return {
    success: true,
  };
}