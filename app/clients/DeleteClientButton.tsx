"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type DeleteClientButtonProps = {
  clientId: string;
  clientName: string;
};

export default function DeleteClientButton({
  clientId,
  clientName,
}: DeleteClientButtonProps) {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      `¿Seguro que quieres eliminar a "${clientName}"?`
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);
    setError("");

    const { error } = await supabase
      .from("customers")
      .update({
        deleted_at: new Date().toISOString(),
      })
      .eq("id", clientId);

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
        onClick={handleDelete}
        disabled={loading}
        className="rounded-lg border border-red-300 px-4 py-2 font-medium text-red-600 disabled:opacity-50"
      >
        {loading ? "Eliminando..." : "Eliminar cliente"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}