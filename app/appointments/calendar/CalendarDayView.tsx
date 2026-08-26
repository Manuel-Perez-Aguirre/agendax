"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UpdateAppointmentStatus from "../UpdateAppointmentStatus";

type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";

type CalendarAppointment = {
  id: string;
  start_at: string;
  end_at: string;
  status: AppointmentStatus;
  customer:
    | {
        id: string;
        name: string;
      }
    | {
        id: string;
        name: string;
      }[]
    | null;
  service:
    | {
        id: string;
        name: string;
        duration_minutes: number;
        price: number | null;
      }
    | {
        id: string;
        name: string;
        duration_minutes: number;
        price: number | null;
      }[]
    | null;
};

type CalendarDayViewProps = {
  appointments: CalendarAppointment[];
  timezone: string;
  selectedDate: string;
};

const STATUS_LABELS: Record<
  AppointmentStatus,
  string
> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  completed: "Completada",
  cancelled: "Cancelada",
  no_show: "No se presentó",
};

const STATUS_COLORS: Record<
  AppointmentStatus,
  string
> = {
  pending: "bg-yellow-500",
  confirmed: "bg-green-500",
  completed: "bg-blue-500",
  cancelled: "bg-red-500",
  no_show: "bg-gray-500",
};

const START_HOUR = 8;
const END_HOUR = 20;

const SLOT_HEIGHT = 72;

const NEW_APPOINTMENT_MINUTES = 50;

function getMinutesFromMidnight(
  dateString: string,
  timezone: string
) {
  const parts = new Intl.DateTimeFormat(
    "en-US",
    {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }
  ).formatToParts(new Date(dateString));

  const hour = Number(
    parts.find(
      (part) => part.type === "hour"
    )?.value ?? 0
  );

  const minute = Number(
    parts.find(
      (part) => part.type === "minute"
    )?.value ?? 0
  );

  return hour * 60 + minute;
}

function formatTime(
  dateString: string,
  timezone: string
) {
  return new Intl.DateTimeFormat("es-MX", {
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date(dateString));
}

function formatSlotTime(totalMinutes: number) {
  const hour = Math.floor(
    totalMinutes / 60
  );

  const minute = totalMinutes % 60;

  return `${String(hour).padStart(
    2,
    "0"
  )}:${String(minute).padStart(2, "0")}`;
}

export default function CalendarDayView({
  appointments,
  timezone,
  selectedDate,
}: CalendarDayViewProps) {
  const router = useRouter();

  const [
    selectedAppointmentId,
    setSelectedAppointmentId,
  ] = useState<string | null>(null);

  const totalHeight =
    (END_HOUR - START_HOUR) *
    SLOT_HEIGHT;

  const selectedAppointment =
    appointments.find(
      (appointment) =>
        appointment.id ===
        selectedAppointmentId
    );

  const sortedAppointments = [
    ...appointments,
  ].sort((a, b) => {
    return (
      new Date(a.start_at).getTime() -
      new Date(b.start_at).getTime()
    );
  });

  const freeSlots: {
    startMinutes: number;
    endMinutes: number;
  }[] = [];

  let cursorMinutes =
    START_HOUR * 60;

  for (const appointment of sortedAppointments) {
    const startMinutes =
      getMinutesFromMidnight(
        appointment.start_at,
        timezone
      );

    const endMinutes =
      getMinutesFromMidnight(
        appointment.end_at,
        timezone
      );

    if (startMinutes > cursorMinutes) {
      freeSlots.push({
        startMinutes: cursorMinutes,
        endMinutes: startMinutes,
      });
    }

    cursorMinutes = Math.max(
      cursorMinutes,
      endMinutes
    );
  }

  const endOfCalendar =
    END_HOUR * 60;

  if (cursorMinutes < endOfCalendar) {
    freeSlots.push({
      startMinutes: cursorMinutes,
      endMinutes: endOfCalendar,
    });
  }

  const newAppointmentHeight =
    (NEW_APPOINTMENT_MINUTES / 60) *
    SLOT_HEIGHT;

  return (
    <div className="mt-8">
      <div className="overflow-hidden rounded-xl bg-white shadow">
        <div className="overflow-x-auto">
          <div
            className="relative min-w-[700px]"
            style={{
              height: `${totalHeight}px`,
            }}
          >
            {/* =================================
                LÍNEAS PRINCIPALES DE HORAS
            ================================== */}
            {Array.from(
              {
                length:
                  END_HOUR -
                  START_HOUR +
                  1,
              },
              (_, index) => {
                const hour =
                  START_HOUR + index;

                const top =
                  index * SLOT_HEIGHT;

                const labelDate = new Date(
                  2000,
                  0,
                  1,
                  hour,
                  0,
                  0
                );

                const hourLabel =
                  new Intl.DateTimeFormat(
                    "es-MX",
                    {
                      hour: "numeric",
                      hour12: true,
                    }
                  ).format(labelDate);

                return (
                  <div
                    key={hour}
                    className="absolute left-0 right-0 border-t border-gray-200"
                    style={{
                      top: `${top}px`,
                    }}
                  >
                    <span className="absolute -top-3 left-3 w-16 bg-white px-1 text-sm text-gray-500">
                      {hourLabel}
                    </span>
                  </div>
                );
              }
            )}

            {/* =================================
                ESPACIOS PARA CREAR CITA
            ================================== */}
            {freeSlots.map(
              (slot) => {
                const top =
                  ((slot.startMinutes -
                    START_HOUR * 60) /
                    60) *
                  SLOT_HEIGHT;

                const startTime =
                  formatSlotTime(
                    slot.startMinutes
                  );

                const availableHeight =
                  ((slot.endMinutes -
                    slot.startMinutes) /
                    60) *
                  SLOT_HEIGHT;

                const buttonHeight =
                  Math.min(
                    newAppointmentHeight,
                    availableHeight
                  );

                if (
                  buttonHeight < 30
                ) {
                  return null;
                }

                return (
                  <button
                    key={`${startTime}-${slot.endMinutes}`}
                    type="button"
                    onClick={() =>
                      router.push(
                        `/appointments?date=${selectedDate}&time=${startTime}`
                      )
                    }
                    className="
                      absolute
                      left-24
                      right-4
                      z-0
                      rounded-lg
                      border-2
                      border-dashed
                      border-gray-300
                      bg-gray-50
                      px-3
                      text-left
                      shadow-sm
                      transition
                      hover:border-gray-400
                      hover:bg-gray-100
                      hover:shadow
                      active:bg-gray-200
                    "
                    style={{
                      top: `${top}px`,
                      height: `${buttonHeight}px`,
                    }}
                  >
                    <div className="flex h-full items-center justify-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-200 text-lg font-medium text-gray-600">
                        +
                      </span>

                      <span className="text-sm font-semibold text-gray-600">
                        Crear cita
                      </span>

                      <span className="text-sm text-gray-500">
                        · {startTime}
                      </span>
                    </div>
                  </button>
                );
              }
            )}

            {/* =================================
                CITAS
            ================================== */}
            {sortedAppointments.map(
              (appointment) => {
                const customer =
                  Array.isArray(
                    appointment.customer
                  )
                    ? appointment
                        .customer[0]
                    : appointment.customer;

                const service =
                  Array.isArray(
                    appointment.service
                  )
                    ? appointment
                        .service[0]
                    : appointment.service;

                const startMinutes =
                  getMinutesFromMidnight(
                    appointment.start_at,
                    timezone
                  );

                const endMinutes =
                  getMinutesFromMidnight(
                    appointment.end_at,
                    timezone
                  );

                const calendarStartMinutes =
                  START_HOUR * 60;

                const top =
                  ((startMinutes -
                    calendarStartMinutes) /
                    60) *
                  SLOT_HEIGHT;

                const durationMinutes =
                  endMinutes -
                  startMinutes;

                const height =
                  (durationMinutes / 60) *
                  SLOT_HEIGHT;

                const isSelected =
                  selectedAppointmentId ===
                  appointment.id;

                return (
                  <button
                    type="button"
                    key={appointment.id}
                    onClick={() =>
                      setSelectedAppointmentId(
                        isSelected
                          ? null
                          : appointment.id
                      )
                    }
                    className={`absolute left-24 right-4 z-10 overflow-hidden rounded-lg border bg-white p-2 text-left shadow-sm transition active:scale-[0.99] ${
                      isSelected
                        ? "border-black ring-2 ring-gray-200"
                        : "border-gray-300"
                    }`}
                    style={{
                      top: `${top}px`,
                      height: `${height}px`,
                    }}
                  >
                    <div className="flex h-full min-w-0 items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900">
                          {formatTime(
                            appointment.start_at,
                            timezone
                          )}{" "}
                          —{" "}
                          {formatTime(
                            appointment.end_at,
                            timezone
                          )}
                        </p>

                        <p className="mt-1 truncate text-sm font-semibold text-gray-900">
                          {customer?.name}
                        </p>

                        <p className="truncate text-sm text-gray-600">
                          {service?.name}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`h-3 w-3 rounded-full ${
                            STATUS_COLORS[
                              appointment.status
                            ] ??
                            "bg-gray-500"
                          }`}
                        />

                        <span className="text-sm font-medium text-gray-700">
                          {STATUS_LABELS[
                            appointment.status
                          ] ??
                            appointment.status}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              }
            )}
          </div>
        </div>
      </div>

      {/* =================================
          DETALLES DE LA CITA
      ================================== */}
      {selectedAppointment && (
        <div className="mt-4 rounded-xl bg-white p-6 shadow">
          {(() => {
            const customer =
              Array.isArray(
                selectedAppointment.customer
              )
                ? selectedAppointment
                    .customer[0]
                : selectedAppointment.customer;

            const service =
              Array.isArray(
                selectedAppointment.service
              )
                ? selectedAppointment
                    .service[0]
                : selectedAppointment.service;

            return (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {customer?.name}
                    </h2>

                    <p className="mt-1 text-gray-600">
                      {service?.name}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedAppointmentId(
                        null
                      )
                    }
                    className="rounded-lg px-3 py-1 text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                  >
                    Cerrar
                  </button>
                </div>

                <div className="mt-5 grid gap-3 text-sm text-gray-600">
                  <p>
                    <span className="font-medium text-gray-900">
                      Cliente:
                    </span>{" "}
                    {customer?.name}
                  </p>

                  <p>
                    <span className="font-medium text-gray-900">
                      Servicio:
                    </span>{" "}
                    {service?.name}
                  </p>

                  <p>
                    <span className="font-medium text-gray-900">
                      Horario:
                    </span>{" "}
                    {formatTime(
                      selectedAppointment.start_at,
                      timezone
                    )}{" "}
                    —{" "}
                    {formatTime(
                      selectedAppointment.end_at,
                      timezone
                    )}
                  </p>

                  <p>
                    <span className="font-medium text-gray-900">
                      Duración:
                    </span>{" "}
                    {service?.duration_minutes}{" "}
                    minutos
                  </p>

                  {service?.price !==
                    null &&
                    service?.price !==
                      undefined && (
                      <p>
                        <span className="font-medium text-gray-900">
                          Precio:
                        </span>{" "}
                        ${service.price}
                      </p>
                    )}
                </div>

                <UpdateAppointmentStatus
                  appointmentId={
                    selectedAppointment.id
                  }
                  currentStatus={
                    selectedAppointment.status
                  }
                />
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}