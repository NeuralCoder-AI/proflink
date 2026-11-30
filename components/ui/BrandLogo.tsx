import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  variant?: "light-surface" | "pill";
  className?: string;
}

export function BrandLogo({
  href = "/",
  size = "md",
  variant = "light-surface",
  className = "",
}: BrandLogoProps) {
  const dimensions = {
    sm: { width: 136, height: 68, imgClass: "h-9 w-auto" },
    md: { width: 164, height: 82, imgClass: "h-11 w-auto" },
    lg: { width: 200, height: 100, imgClass: "h-14 w-auto" },
  }[size];

  const content = (
    <span
      className={`inline-flex items-center select-none ${
        variant === "pill"
          ? "bg-white rounded-xl px-3 py-1.5 shadow-sm"
          : ""
      } ${className}`}
    >
      <Image
        src="/logo.png"
        alt="Proflink — Plateforme internationale de cours en ligne"
        width={dimensions.width}
        height={dimensions.height}
        priority
        className={`${dimensions.imgClass} object-contain mix-blend-multiply`}
      />
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-electric rounded-lg"
    >
      {content}
    </Link>
  );
}

