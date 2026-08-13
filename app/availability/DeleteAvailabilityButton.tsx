"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type DeleteAvailabilityButtonProps = {
  availabilityId: string;
};

export default function DeleteAvailabilityButton({
  availabilityId,
}: DeleteAvailabilityButtonProps) {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      "¿Seguro que quieres eliminar este horario?"
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);
    setError("");

    const { error } = await supabase
      .from("availability")
      .delete()
      .eq("id", availabilityId);

    if (error) {
      setError("No se pudo eliminar el horario. Inténtalo de nuevo.");
      setLoading(false);
      return;
    }

    setLoading(false);
    router.refresh();
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 disabled:opacity-50"
      >
        {loading ? "Eliminando..." : "Eliminar"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}