"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ActivateServiceButtonProps = {
  serviceId: string;
  serviceName: string;
};

export default function ActivateServiceButton({
  serviceId,
  serviceName,
}: ActivateServiceButtonProps) {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleActivate() {
    const confirmed = window.confirm(
      `¿Quieres volver a activar "${serviceName}"?`
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);
    setError("");

    const { error } = await supabase
      .from("services")
      .update({
        active: true,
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
        onClick={handleActivate}
        disabled={loading}
        className="rounded-lg border border-green-300 px-4 py-2 font-medium text-green-700 disabled:opacity-50"
      >
        {loading ? "Activando..." : "Activar servicio"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}