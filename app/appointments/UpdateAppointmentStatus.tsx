"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateAppointmentStatus } from "./actions";

type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";

type UpdateAppointmentStatusProps = {
  appointmentId: string;
  currentStatus: AppointmentStatus;
};

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  completed: "Completada",
  cancelled: "Cancelada",
  no_show: "No se presentó",
};

export default function UpdateAppointmentStatus({
  appointmentId,
  currentStatus,
}: UpdateAppointmentStatusProps) {
  const router = useRouter();
  const [status, setStatus] =
    useState<AppointmentStatus>(currentStatus);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleChange(
    newStatus: AppointmentStatus
  ) {
    setStatus(newStatus);
    setSaving(true);
    setError("");

    try {
      await updateAppointmentStatus(
        appointmentId,
        newStatus
      );

      router.refresh();
    } catch (error) {
      setStatus(currentStatus);

      setError(
        error instanceof Error
          ? error.message
          : "Error actualizando el estado."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4">
      <label className="block text-sm font-medium text-gray-700">
        Estado
      </label>

      <select
        value={status}
        disabled={saving}
        onChange={(event) =>
          handleChange(
            event.target.value as AppointmentStatus
          )
        }
        className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 disabled:opacity-50"
      >
        {Object.entries(STATUS_LABELS).map(
          ([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          )
        )}
      </select>

      {saving && (
        <p className="mt-2 text-sm text-gray-500">
          Guardando...
        </p>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}