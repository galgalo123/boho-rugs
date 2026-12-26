import Image from "next/image";

export function Logo({ size }: { size: number }) {
  return <Image src="/logo.svg" alt="Boho Rugs" width={size} height={size} unoptimized loading="eager" className="rounded-full" />;
}
