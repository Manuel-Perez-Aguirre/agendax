"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getAppointmentSlots,
  updateAppointment,
} from "./actions";

type Customer = {
  id: string;
  name: string;
};

type Service = {
  id: string;
  name: string;
  duration_minutes: number;
  price: number | null;
};

type EditAppointmentFormProps = {
  appointmentId: string;
  customers: Customer[];
  services: Service[];
  initialCustomerId: string;
  initialServiceId: string;
  initialDate: string;
  initialTime: string;
  onCancel: () => void;
};

export default function EditAppointmentForm({
  appointmentId,
  customers,
  services,
  initialCustomerId,
  initialServiceId,
  initialDate,
  initialTime,
  onCancel,
}: EditAppointmentFormProps) {
  const router = useRouter();

  const [customerId, setCustomerId] = useState(
    initialCustomerId
  );

  const [serviceId, setServiceId] = useState(
    initialServiceId
  );

  const [date, setDate] = useState(
    initialDate
  );

  const [selectedSlot, setSelectedSlot] =
    useState(initialTime);

  const [slots, setSlots] = useState<string[]>(
    []
  );

  const [loadingSlots, setLoadingSlots] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const today = new Date()
    .toISOString()
    .split("T")[0];

  /*
   * Cuando cambia el servicio o la fecha,
   * volvemos a consultar los horarios disponibles.
   */
  useEffect(() => {
    async function loadSlots() {
      if (!serviceId || !date) {
        setSlots([]);
        return;
      }

      setLoadingSlots(true);
      setError("");

      try {
        const availableSlots =
          await getAppointmentSlots(
            serviceId,
            date,
            appointmentId
          );

        setSlots(availableSlots);

        /*
         * Conservamos el horario actual si sigue
         * siendo válido.
         */
        setSelectedSlot((currentSlot) => {
          if (
            availableSlots.includes(currentSlot)
          ) {
            return currentSlot;
          }

          return "";
        });
      } catch (error) {
        setSlots([]);
        setSelectedSlot("");

        setError(
          error instanceof Error
            ? error.message
            : "Error cargando horarios."
        );
      } finally {
        setLoadingSlots(false);
      }
    }

    loadSlots();
  }, [serviceId, date, appointmentId]);

  async function handleSubmit() {
    if (
      !customerId ||
      !serviceId ||
      !date ||
      !selectedSlot
    ) {
      setError(
        "Completa todos los campos antes de guardar."
      );

      return;
    }

    setSaving(true);
    setError("");

    try {
      await updateAppointment(
        appointmentId,
        customerId,
        serviceId,
        date,
        selectedSlot
      );

      /*
       * Regresamos al calendario del día
       * que acabamos de editar.
       */
      router.push(
        `/appointments/calendar?date=${date}`
      );

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Error actualizando la cita."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-5">
      <div className="space-y-4">
        {/* ================================
            CLIENTE
        ================================= */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Cliente
          </label>

          <select
            value={customerId}
            onChange={(event) =>
              setCustomerId(
                event.target.value
              )
            }
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
          >
            <option value="">
              Selecciona un cliente
            </option>

            {customers.map(
              (customer) => (
                <option
                  key={customer.id}
                  value={customer.id}
                >
                  {customer.name}
                </option>
              )
            )}
          </select>
        </div>

        {/* ================================
            SERVICIO
        ================================= */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Servicio
          </label>

          <select
            value={serviceId}
            onChange={(event) => {
              setServiceId(
                event.target.value
              );

              /*
               * El horario anterior puede dejar
               * de ser válido si cambia la duración
               * del servicio.
               */
              setSelectedSlot("");
            }}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
          >
            <option value="">
              Selecciona un servicio
            </option>

            {services.map(
              (service) => (
                <option
                  key={service.id}
                  value={service.id}
                >
                  {service.name} —{" "}
                  {service.duration_minutes} min
                </option>
              )
            )}
          </select>
        </div>

        {/* ================================
            FECHA
        ================================= */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Fecha
          </label>

          <input
            type="date"
            min={today}
            value={date}
            onChange={(event) => {
              setDate(
                event.target.value
              );

              setSelectedSlot("");
            }}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
          />
        </div>

        {/* ================================
            LOADING
        ================================= */}
        {loadingSlots && (
          <p className="text-sm text-gray-600">
            Cargando horarios disponibles...
          </p>
        )}

        {/* ================================
            ERROR
        ================================= */}
        {!loadingSlots && error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ================================
            SIN HORARIOS
        ================================= */}
        {!loadingSlots &&
          !error &&
          serviceId &&
          date &&
          slots.length === 0 && (
            <div className="rounded-lg bg-white p-4 text-sm text-gray-600">
              No hay horarios disponibles
              para esta fecha.
            </div>
          )}

        {/* ================================
            HORARIOS
        ================================= */}
        {!loadingSlots &&
          slots.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Horario
              </label>

              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map(
                  (slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() =>
                        setSelectedSlot(
                          slot
                        )
                      }
                      className={`rounded-lg border px-4 py-3 text-sm font-medium transition ${
                        selectedSlot ===
                        slot
                          ? "border-black bg-black text-white"
                          : "border-gray-300 bg-white text-gray-900 hover:bg-gray-100"
                      }`}
                    >
                      {slot}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

        {/* ================================
            ACCIONES
        ================================= */}
        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={
              saving ||
              !customerId ||
              !serviceId ||
              !date ||
              !selectedSlot
            }
            className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {saving
              ? "Guardando..."
              : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}