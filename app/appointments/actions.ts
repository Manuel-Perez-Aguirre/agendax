"use server";

import { createClient } from "@/lib/supabase/server";
import { getAvailableSlotsForDate } from "@/lib/appointments/getAvailableSlotsForDate";
import {
  fromZonedTime,
  formatInTimeZone,
} from "date-fns-tz";

async function getBusinessForUser() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("No estás autenticado.");
  }

  const { data: memberships, error } =
    await supabase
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

  const business = Array.isArray(
    memberships?.[0]?.business
  )
    ? memberships?.[0]?.business[0]
    : memberships?.[0]?.business;

  if (!business) {
    throw new Error(
      "No tienes un negocio asociado."
    );
  }

  return {
    supabase,
    business,
    user,
  };
}

export async function getAppointmentSlots(
  serviceId: string,
  date: string,
  excludeAppointmentId?: string
) {
  const {
    supabase,
    business,
  } = await getBusinessForUser();

  const {
    data: service,
    error: serviceError,
  } = await supabase
    .from("services")
    .select(
      "id, duration_minutes, active"
    )
    .eq("id", serviceId)
    .eq(
      "business_id",
      business.id
    )
    .single();

  if (serviceError) {
    throw new Error(
      `Error cargando el servicio: ${serviceError.message}`
    );
  }

  if (!service.active) {
    throw new Error(
      "El servicio seleccionado está desactivado."
    );
  }

  /*
   * Obtenemos los horarios disponibles normalmente.
   */
  const slots =
    await getAvailableSlotsForDate(
      business.id,
      date,
      service.duration_minutes,
      business.timezone
    );

  /*
   * Si no estamos editando una cita,
   * simplemente devolvemos los horarios normales.
   */
  if (!excludeAppointmentId) {
    return slots;
  }

  /*
   * Obtenemos la cita que estamos editando.
   */
  const {
    data: currentAppointment,
    error: appointmentError,
  } = await supabase
    .from("appointments")
    .select(
      "id, start_at, end_at, status"
    )
    .eq(
      "id",
      excludeAppointmentId
    )
    .eq(
      "business_id",
      business.id
    )
    .single();

  if (
    appointmentError ||
    !currentAppointment
  ) {
    throw new Error(
      "La cita que estás editando no es válida."
    );
  }

  /*
   * Convertimos el inicio de la cita a la
   * zona horaria del negocio.
   */
  const currentDate =
    formatInTimeZone(
      new Date(
        currentAppointment.start_at
      ),
      business.timezone,
      "yyyy-MM-dd"
    );

  const currentTime =
    formatInTimeZone(
      new Date(
        currentAppointment.start_at
      ),
      business.timezone,
      "HH:mm"
    );

  /*
   * Solo agregamos la hora actual si estamos
   * editando la cita en el mismo día.
   */
  if (currentDate !== date) {
    return slots;
  }

  /*
   * Calculamos el nuevo rango que tendría
   * la cita con el servicio seleccionado.
   */
  const startAt = fromZonedTime(
    `${date}T${currentTime}:00`,
    business.timezone
  );

  const endAt = new Date(
    startAt.getTime() +
      service.duration_minutes *
        60 *
        1000
  );

  /*
   * Buscamos conflictos con OTRAS citas.
   * La cita que estamos editando queda excluida.
   */
  const {
    data: conflictingAppointments,
    error: conflictError,
  } = await supabase
    .from("appointments")
    .select("id")
    .eq(
      "business_id",
      business.id
    )
    .neq(
      "id",
      excludeAppointmentId
    )
    .neq(
      "status",
      "cancelled"
    )
    .lt(
      "start_at",
      endAt.toISOString()
    )
    .gt(
      "end_at",
      startAt.toISOString()
    );

  if (conflictError) {
    throw new Error(
      `Error comprobando disponibilidad: ${conflictError.message}`
    );
  }

  /*
   * Si otra cita ocupa ese horario,
   * no podemos reutilizarlo.
   */
  if (
    conflictingAppointments &&
    conflictingAppointments.length > 0
  ) {
    return slots;
  }

  /*
   * La cita actual deja libre su propio horario,
   * así que lo volvemos a mostrar.
   */
  if (!slots.includes(currentTime)) {
    slots.push(currentTime);
  }

  /*
   * Mantenemos los horarios ordenados.
   */
  slots.sort();

  return slots;
}

export async function createAppointment(
  customerId: string,
  serviceId: string,
  date: string,
  time: string
) {
  const {
    supabase,
    business,
  } = await getBusinessForUser();

  const today =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone:
          business.timezone,
      }
    ).format(new Date());

  if (date < today) {
    throw new Error(
      "No puedes crear una cita en una fecha que ya pasó."
    );
  }

  const {
    data: customer,
    error: customerError,
  } = await supabase
    .from("customers")
    .select("id")
    .eq(
      "id",
      customerId
    )
    .eq(
      "business_id",
      business.id
    )
    .single();

  if (
    customerError ||
    !customer
  ) {
    throw new Error(
      "El cliente seleccionado no es válido."
    );
  }

  const {
    data: service,
    error: serviceError,
  } = await supabase
    .from("services")
    .select(
      "id, duration_minutes, active"
    )
    .eq(
      "id",
      serviceId
    )
    .eq(
      "business_id",
      business.id
    )
    .single();

  if (
    serviceError ||
    !service
  ) {
    throw new Error(
      "El servicio seleccionado no es válido."
    );
  }

  if (!service.active) {
    throw new Error(
      "El servicio seleccionado está desactivado."
    );
  }

  const slots =
    await getAvailableSlotsForDate(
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
      service.duration_minutes *
        60 *
        1000
  );

  const {
    error: appointmentError,
  } = await supabase
    .from("appointments")
    .insert({
      business_id:
        business.id,
      customer_id:
        customer.id,
      service_id:
        service.id,
      start_at:
        startAt.toISOString(),
      end_at:
        endAt.toISOString(),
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
  const {
    supabase,
    business,
  } = await getBusinessForUser();

  const {
    data: appointment,
    error: appointmentError,
  } = await supabase
    .from("appointments")
    .select("id")
    .eq(
      "id",
      appointmentId
    )
    .eq(
      "business_id",
      business.id
    )
    .single();

  if (
    appointmentError ||
    !appointment
  ) {
    throw new Error(
      "La cita seleccionada no es válida."
    );
  }

  const { error } =
    await supabase
      .from("appointments")
      .update({
        status,
      })
      .eq(
        "id",
        appointment.id
      )
      .eq(
        "business_id",
        business.id
      );

  if (error) {
    throw new Error(
      `Error actualizando la cita: ${error.message}`
    );
  }

  return {
    success: true,
  };
}

export async function updateAppointment(
  appointmentId: string,
  customerId: string,
  serviceId: string,
  date: string,
  startTime: string
) {
  const {
    supabase,
    business,
  } = await getBusinessForUser();

  /*
   * Validamos el cliente.
   */
  const {
    data: customer,
    error: customerError,
  } = await supabase
    .from("customers")
    .select("id")
    .eq(
      "id",
      customerId
    )
    .eq(
      "business_id",
      business.id
    )
    .single();

  if (
    customerError ||
    !customer
  ) {
    throw new Error(
      "El cliente seleccionado no es válido."
    );
  }

  /*
   * Obtenemos el servicio.
   */
  const {
    data: service,
    error: serviceError,
  } = await supabase
    .from("services")
    .select(
      "id, duration_minutes, active"
    )
    .eq(
      "id",
      serviceId
    )
    .eq(
      "business_id",
      business.id
    )
    .single();

  if (
    serviceError ||
    !service
  ) {
    throw new Error(
      "El servicio seleccionado no es válido."
    );
  }

  if (!service.active) {
    throw new Error(
      "El servicio seleccionado está desactivado."
    );
  }

  /*
   * Construimos las fechas usando el timezone
   * real del negocio.
   */
  const startAt = fromZonedTime(
    `${date}T${startTime}:00`,
    business.timezone
  );

  const endAt = new Date(
    startAt.getTime() +
      service.duration_minutes *
        60 *
        1000
  );

  /*
   * Verificamos conflictos con otras citas.
   */
  const {
    data: conflictingAppointments,
    error: conflictError,
  } = await supabase
    .from("appointments")
    .select("id")
    .eq(
      "business_id",
      business.id
    )
    .neq(
      "id",
      appointmentId
    )
    .neq(
      "status",
      "cancelled"
    )
    .lt(
      "start_at",
      endAt.toISOString()
    )
    .gt(
      "end_at",
      startAt.toISOString()
    );

  if (conflictError) {
    throw new Error(
      `Error comprobando disponibilidad: ${conflictError.message}`
    );
  }

  if (
    conflictingAppointments &&
    conflictingAppointments.length > 0
  ) {
    throw new Error(
      "El horario seleccionado ya está ocupado."
    );
  }

  /*
   * Actualizamos la cita.
   */
  const {
    error: updateError,
  } = await supabase
    .from("appointments")
    .update({
      customer_id:
        customer.id,
      service_id:
        service.id,
      start_at:
        startAt.toISOString(),
      end_at:
        endAt.toISOString(),
    })
    .eq(
      "id",
      appointmentId
    )
    .eq(
      "business_id",
      business.id
    );

  if (updateError) {
    throw new Error(
      `Error actualizando la cita: ${updateError.message}`
    );
  }

  return {
    success: true,
  };
}