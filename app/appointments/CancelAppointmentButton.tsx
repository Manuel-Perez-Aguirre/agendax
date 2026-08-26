"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateAppointmentStatus } from "./actions";

type CancelAppointmentButtonProps = {
  appointmentId: string;
  currentStatus:
    | "pending"
    | "confirmed"
    | "completed"
    | "cancelled"
    | "no_show";
};

export default function CancelAppointmentButton({
  appointmentId,
  currentStatus,
}: CancelAppointmentButtonProps) {
  const router = useRouter();

  const [confirming, setConfirming] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  /*
   * Una cita que ya está cancelada no necesita
   * mostrar nuevamente el botón.
   */
  if (currentStatus === "cancelled") {
    return null;
  }

  async function handleCancel() {
    setLoading(true);
    setError("");

    try {
      await updateAppointmentStatus(
        appointmentId,
        "cancelled"
      );

      /*
       * Actualizamos el calendario inmediatamente.
       */
      router.refresh();

      setConfirming(false);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Error cancelando la cita."
      );
    } finally {
      setLoading(false);
    }
  }

  if (confirming) {
    return (
      <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
        <p className="font-medium text-red-900">
          ¿Cancelar esta cita?
        </p>

        <p className="mt-1 text-sm text-red-700">
          La cita se marcará como cancelada y
          el horario volverá a estar disponible.
        </p>

        {error && (
          <p className="mt-3 rounded-lg bg-white p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              setConfirming(false)
            }
            disabled={loading}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            No, regresar
          </button>

          <button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Cancelando..."
              : "Sí, cancelar cita"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() =>
          setConfirming(true)
        }
        className="w-full rounded-lg border border-red-200 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 sm:w-auto"
      >
        Cancelar cita
      </button>
    </div>
  );
}