"use client";

import { use } from "react";
import { TechnicianForm } from "@/features/admin/components/technician-form";
import { useUser } from "@/features/admin/hooks/use-users";

export default function EditTechnicianPage({
  params,
}: {
  params: Promise<{ technicianId: string }>;
}) {
  const { technicianId } = use(params);
  const { data: user, isLoading } = useUser(technicianId);

  if (isLoading) {
    return <div className="p-8 text-gray-400">Carregando...</div>;
  }

  return (
    <TechnicianForm
      userId={user?.id}
      defaultName={user?.name ?? ""}
      defaultEmail={user?.email ?? ""}
    />
  );
}
