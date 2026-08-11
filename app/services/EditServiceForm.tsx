"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type EditServiceFormProps = {
  serviceId: string;
  initialName: string;
  initialDescription: string;
  initialDurationMinutes: number;
  initialPrice: number | null;
};

export default function EditServiceForm({
  serviceId,
  initialName,
  initialDescription,
  initialDurationMinutes,
  initialPrice,
}: EditServiceFormProps) {
  const supabase = createClient();
  const router = useRouter();

  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [durationMinutes, setDurationMinutes] = useState(
    String(initialDurationMinutes)
  );
  const [price, setPrice] = useState(
    initialPrice !== null ? String(initialPrice) : ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const { error } = await supabase
      .from("services")
      .update({
        name,
        description: description || null,
        duration_minutes: Number(durationMinutes),
        price: price ? Number(price) : null,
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
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <div>
        <label
          htmlFor={`name-${serviceId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Nombre
        </label>

        <input
          id={`name-${serviceId}`}
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2"
        />
      </div>

      <div>
        <label
          htmlFor={`description-${serviceId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Descripción
        </label>

        <textarea
          id={`description-${serviceId}`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
          className="w-full rounded-lg border border-gray-300 px-4 py-2"
        />
      </div>

      <div>
        <label
          htmlFor={`duration-${serviceId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Duración (minutos)
        </label>

        <input
          id={`duration-${serviceId}`}
          type="number"
          min="1"
          value={durationMinutes}
          onChange={(event) => setDurationMinutes(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2"
        />
      </div>

      <div>
        <label
          htmlFor={`price-${serviceId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Precio
        </label>

        <input
          id={`price-${serviceId}`}
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2"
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
        {loading ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}