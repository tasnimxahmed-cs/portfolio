import { cn } from "@/lib/utils";

/** Text link with the house arrows: "→" internal, "↗" external (DESIGN.md §8). */
export function SmartLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const external = /^https?:\/\//.test(href);
  return (
    <a href={href} className={cn("inline-flex min-h-11 items-center gap-1", className)}>
      {children}
      <span aria-hidden="true">{external ? "↗" : "→"}</span>
    </a>
  );
}
