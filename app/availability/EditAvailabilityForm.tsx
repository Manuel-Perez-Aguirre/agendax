"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type EditAvailabilityFormProps = {
  availabilityId: string;
  initialDayOfWeek: number;
  initialStartTime: string;
  initialEndTime: string;
};

export default function EditAvailabilityForm({
  availabilityId,
  initialDayOfWeek,
  initialStartTime,
  initialEndTime,
}: EditAvailabilityFormProps) {
  const supabase = createClient();
  const router = useRouter();

  const [dayOfWeek, setDayOfWeek] = useState(
    String(initialDayOfWeek)
  );
  const [startTime, setStartTime] = useState(
    initialStartTime.slice(0, 5)
  );
  const [endTime, setEndTime] = useState(
    initialEndTime.slice(0, 5)
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setSuccess(false);

    const { error } = await supabase
      .from("availability")
      .update({
        day_of_week: Number(dayOfWeek),
        start_time: startTime,
        end_time: endTime,
      })
      .eq("id", availabilityId);

    if (error) {
      if (error.code === "23514") {
        setError(
          "El horario no es válido. La hora de finalización debe ser posterior a la hora de inicio."
        );
      } else if (error.code === "23505") {
        setError(
          "Ese horario ya está registrado para este día."
        );
      } else {
        setError(
          "No se pudo actualizar el horario. Inténtalo de nuevo."
        );
      }

      setLoading(false);
      return;
    }

    setLoading(false);
    setSuccess(true);

    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-4 border-t border-gray-200 pt-4"
    >
      <div>
        <label
          htmlFor={`day-${availabilityId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Día
        </label>

        <select
          id={`day-${availabilityId}`}
          value={dayOfWeek}
          onChange={(event) => setDayOfWeek(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2"
        >
          <option value="1">Lunes</option>
          <option value="2">Martes</option>
          <option value="3">Miércoles</option>
          <option value="4">Jueves</option>
          <option value="5">Viernes</option>
          <option value="6">Sábado</option>
          <option value="7">Domingo</option>
        </select>
      </div>

      <div>
        <label
          htmlFor={`start-${availabilityId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Hora de inicio
        </label>

        <input
          id={`start-${availabilityId}`}
          type="time"
          value={startTime}
          onChange={(event) => setStartTime(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2"
        />
      </div>

      <div>
        <label
          htmlFor={`end-${availabilityId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Hora de finalización
        </label>

        <input
          id={`end-${availabilityId}`}
          type="time"
          value={endTime}
          onChange={(event) => setEndTime(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {success && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          Horario actualizado correctamente.
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-black px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {loading ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}