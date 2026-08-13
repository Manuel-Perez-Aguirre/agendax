"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {createAppointment,getAppointmentSlots,} from "./actions";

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

type NewAppointmentFormProps = {
  customers: Customer[];
  services: Service[];
};

export default function NewAppointmentForm({
  customers,
  services,
}: NewAppointmentFormProps) {
    const [customerId, setCustomerId] = useState("");
    const [serviceId, setServiceId] = useState("");
    const [date, setDate] = useState("");
    const [selectedSlot, setSelectedSlot] = useState("");
    const [slots, setSlots] = useState<string[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const router = useRouter(); //sirve para actualizar los datos de la pagina en tiempo real

    const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    async function loadSlots() {
      if (!serviceId || !date) {
        setSlots([]);
        return;
      }

      setLoadingSlots(true);
      setError("");

      try {
        const availableSlots = await getAppointmentSlots(
          serviceId,
          date
        );

        setSlots(availableSlots);
      } catch (error) {
        setSlots([]);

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
  }, [serviceId, date]);

  async function handleSubmit() {
  if (!customerId || !serviceId || !date || !selectedSlot) {
    setError("Completa todos los campos antes de guardar.");
    return;
  }

  setSaving(true);
  setError("");
  setSuccess("");

  try {
    await createAppointment(
      customerId,
      serviceId,
      date,
      selectedSlot
    );

    setSuccess("La cita se creó correctamente.");

    router.refresh();

    setCustomerId("");
    setServiceId("");
    setDate("");
    setSelectedSlot("");
    setSlots([]);
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Error creando la cita."
    );
  } finally {
    setSaving(false);
  }
}

  return (
    <div className="mt-4 rounded-xl bg-white p-6 shadow">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Cliente
          </label>

          <select
            value={customerId}
            onChange={(event) =>
              setCustomerId(event.target.value)
            }
            className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
          >
            <option value="">Selecciona un cliente</option>

            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Servicio
          </label>

          <select
            value={serviceId}
            onChange={(event) =>
              setServiceId(event.target.value)
            }
            className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
          >
            <option value="">Selecciona un servicio</option>

            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} — {service.duration_minutes} min
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Fecha
          </label>

          <input
            type="date"
            min={today}
            value={date}
            onChange={(event) =>
              setDate(event.target.value)
            }
            className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
          />
        </div>

        {loadingSlots && (
          <p className="text-gray-600">
            Cargando horarios disponibles...
          </p>
        )}

        {!loadingSlots && error && (
          <div className="rounded-lg bg-red-50 p-3 text-red-600">
            {error}
          </div>
        )}

        {!loadingSlots &&
          !error &&
          serviceId &&
          date &&
          slots.length === 0 && (
            <div className="rounded-lg bg-gray-50 p-4 text-gray-600">
              No hay horarios disponibles para esta fecha.
            </div>
          )}

        {!loadingSlots && slots.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Horario
            </label>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {slots.map((slot) => (
                  <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-lg border px-4 py-3 text-gray-900 ${selectedSlot === slot
                              ? "border-black bg-black text-white"
                              : "border-gray-300 hover:bg-gray-100"
                          }`}
                  >
                      {slot}
                  </button>
              ))}
            </div>
          </div>
        )}

        {success && (
                  <div className="rounded-lg bg-green-50 p-3 text-green-700">
                      {success}
                  </div>
              )}

        {error && (
                  <div className="rounded-lg bg-red-50 p-3 text-red-600">
                      {error}
                  </div>
              )}

        {selectedSlot && (
                  <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={saving}
                      className="mt-4 w-full rounded-lg bg-black px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                      {saving ? "Guardando..." : "Crear cita"}
                  </button>
              )}
      </div>
    </div>
  );
}