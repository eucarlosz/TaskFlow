
import Image from "next/image";

interface LogoProps {
  className?: string;
  priority?: boolean;
}

export function Logo({
  className = "",
  priority = false,
}: LogoProps) {
  return (
    <div
      className={`relative aspect-[3/2] w-full max-w-[420px] overflow-hidden rounded-2xl ${className}`}
    >
      <Image
        src="/brand/logo.png"
        alt="TaskFlow"
        fill
        priority={priority}
        sizes="(max-width: 640px) 85vw, 420px"
        className="object-contain"
      />
    </div>
  );
}
