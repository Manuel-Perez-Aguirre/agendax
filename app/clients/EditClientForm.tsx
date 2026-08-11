"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type EditClientFormProps = {
  clientId: string;
  initialName: string;
  initialPhone: string;
  initialEmail: string;
};

export default function EditClientForm({
  clientId,
  initialName,
  initialPhone,
  initialEmail,
}: EditClientFormProps) {
  const supabase = createClient();
  const router = useRouter();

  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [email, setEmail] = useState(initialEmail);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const { error } = await supabase
      .from("customers")
      .update({
        name,
        phone: phone || null,
        email: email || null,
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
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <div>
        <label
          htmlFor={`name-${clientId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Nombre
        </label>

        <input
          id={`name-${clientId}`}
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2"
        />
      </div>

      <div>
        <label
          htmlFor={`phone-${clientId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Teléfono
        </label>

        <input
          id={`phone-${clientId}`}
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2"
        />
      </div>

      <div>
        <label
          htmlFor={`email-${clientId}`}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Email
        </label>

        <input
          id={`email-${clientId}`}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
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