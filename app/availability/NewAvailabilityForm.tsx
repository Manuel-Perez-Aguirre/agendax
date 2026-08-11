"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type NewAvailabilityFormProps = {
  businessId: string;
};

export default function NewAvailabilityForm({
  businessId,
}: NewAvailabilityFormProps) {
  const supabase = createClient();
  const router = useRouter();

  const [dayOfWeek, setDayOfWeek] = useState("1");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const { error } = await supabase.from("availability").insert({
      business_id: businessId,
      day_of_week: Number(dayOfWeek),
      start_time: startTime,
      end_time: endTime,
    });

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
      "No se pudo guardar el horario. Inténtalo de nuevo."
    );
  }

  setLoading(false);
  return;
}

    setDayOfWeek("1");
    setStartTime("");
    setEndTime("");
    setLoading(false);

    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="day"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Día
        </label>

        <select
          id="day"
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
          htmlFor="start-time"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Hora de inicio
        </label>

        <input
          id="start-time"
          type="time"
          value={startTime}
          onChange={(event) => setStartTime(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2"
        />
      </div>

      <div>
        <label
          htmlFor="end-time"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Hora de finalización
        </label>

        <input
          id="end-time"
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

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-black px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {loading ? "Guardando..." : "Agregar horario"}
      </button>
    </form>
  );
}