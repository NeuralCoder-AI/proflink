import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  variant?: "light-surface" | "dark-surface" | "pill";
  className?: string;
}

export function BrandLogo({
  href = "/",
  size = "md",
  variant = "light-surface",
  className = "",
}: BrandLogoProps) {
  const dimensions = {
    sm: { width: 138, height: 47, imgClass: "h-8 w-auto" },
    md: { width: 162, height: 56, imgClass: "h-9 w-auto" },
    lg: { width: 196, height: 67, imgClass: "h-11 w-auto" },
  }[size];

  const isDarkSurface = variant === "dark-surface" || variant === "pill";
  const src = isDarkSurface ? "/logo-dark.png" : "/logo.png";

  const content = (
    <span className={`inline-flex items-center select-none ${className}`}>
      <Image
        src={src}
        alt="Proflink — Plateforme internationale de cours en ligne"
        width={dimensions.width}
        height={dimensions.height}
        priority
        className={`${dimensions.imgClass} object-contain`}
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
