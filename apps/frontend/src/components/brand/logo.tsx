import { cn } from "@/lib/utils";
import Image from "next/image";

export function LoginBackground() {
  return (
    <Image
      src="/assets/login-background.png"
      fill
      unoptimized
      priority
      alt="Login Background"
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
}

interface LogoProps {
  subtitle?: string;
  theme?: "light" | "dark";
}

export function Logo({ subtitle, theme = "light" }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={cn(
          "text-xl font-bold tracking-tight",
          theme === "dark" ? "text-white" : "text-foreground"
        )}
      >
        <Image src="/assets/logo-icon-dark.svg" alt="Logo" width={24} height={24} className="inline-block mr-2" />
        HelpDesk
      </span>
      {subtitle && (
        <span
          className={cn(
            "rounded-md px-2 py-0.5 text-xs font-medium",
            theme === "dark"
              ? "bg-sidebar-accent text-gray-300"
              : "bg-muted text-muted-foreground"
          )}
        >
          {subtitle}
        </span>
      )}
    </div>
  );
}
