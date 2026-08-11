"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type DeactivateServiceButtonProps = {
  serviceId: string;
  serviceName: string;
};

export default function DeactivateServiceButton({
  serviceId,
  serviceName,
}: DeactivateServiceButtonProps) {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDeactivate() {
    const confirmed = window.confirm(
      `¿Seguro que quieres desactivar "${serviceName}"? Este servicio dejará de estar disponible para nuevas citas.`
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);
    setError("");

    const { error } = await supabase
      .from("services")
      .update({
        active: false,
      })
      .eq("id", serviceId);

    if (error) {
      setError(error.message);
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
        onClick={handleDeactivate}
        disabled={loading}
        className="rounded-lg border border-red-300 px-4 py-2 font-medium text-red-600 disabled:opacity-50"
      >
        {loading ? "Desactivando..." : "Desactivar servicio"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}