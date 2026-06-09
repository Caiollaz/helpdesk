import { cn } from "@/lib/utils";
import { CircleHelp, Clock4, CircleCheck, AlertTriangle, Timer, XCircle, Eye } from "lucide-react";

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function Initials({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-dark text-xs font-bold text-white",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export type TicketStatus = "OPEN" | "TRIAGE" | "IN_PROGRESS" | "WAITING" | "RESOLVED" | "CLOSED" | "CANCELED";

const ticketStatusMap: Record<
  TicketStatus,
  { label: string; icon: typeof CircleHelp; cls: string }
> = {
  OPEN: { label: "Aberto", icon: CircleHelp, cls: "bg-feedback-open/10 text-feedback-open" },
  TRIAGE: { label: "Triagem", icon: AlertTriangle, cls: "bg-purple-500/10 text-purple-500" },
  IN_PROGRESS: { label: "Em atendimento", icon: Clock4, cls: "bg-feedback-progress/10 text-feedback-progress" },
  WAITING: { label: "Aguardando", icon: Timer, cls: "bg-orange-500/10 text-orange-500" },
  RESOLVED: { label: "Resolvido", icon: Eye, cls: "bg-blue-500/10 text-blue-500" },
  CLOSED: { label: "Encerrado", icon: CircleCheck, cls: "bg-feedback-done/10 text-feedback-done" },
  CANCELED: { label: "Cancelado", icon: XCircle, cls: "bg-feedback-danger/10 text-feedback-danger" },
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const s = ticketStatusMap[status];
  if (!s) return <span className="text-gray-400">{status}</span>;
  const Icon = s.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        s.cls,
      )}
    >
      <Icon className="size-3.5" />
      {s.label}
    </span>
  );
}

export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="text-2xl font-bold text-brand">{children}</h1>;
}
