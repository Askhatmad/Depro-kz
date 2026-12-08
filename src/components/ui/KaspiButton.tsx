"use client";

import { ExternalLink } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface KaspiLogoProps {
  className?: string;
}

export function KaspiLogo({ className = "h-6 w-6" }: KaspiLogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#FFFFFF" />
      <path
        d="M11 9.5V26.5M14.2 18L22.8 9.5M16.5 16L24.5 26.5"
        stroke="#F14635"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface KaspiButtonProps {
  href: string;
  compact?: boolean;
  className?: string;
}

export function KaspiButton({
  href,
  compact = false,
  className = "",
}: KaspiButtonProps) {
  const { t } = useLanguage();

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-kaspi hover:bg-kaspi-hover text-white font-semibold transition-colors duration-200 ${
        compact ? "h-11 px-4 text-sm" : "h-12 px-6 text-base"
      } ${className}`}
    >
      <KaspiLogo className={compact ? "h-5 w-5 shrink-0" : "h-6 w-6 shrink-0"} />
      <span className="whitespace-nowrap">
        {compact
          ? t("Купить в Kaspi.kz", "Kaspi.kz-те сатып алу")
          : t("Оплатить через Kaspi.kz", "Kaspi.kz арқылы төлеу")}
      </span>
      <ExternalLink className="h-4 w-4 shrink-0 opacity-85" />
    </a>
  );
}
