import Link from "next/link";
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
  const cls = cn("inline-flex min-h-11 items-center gap-1", className);
  // Internal routes go through next/link so they get the route transition.
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls}>
        {children}
        <span aria-hidden="true" className="link-arrow">→</span>
      </Link>
    );
  }
  return (
    <a href={href} className={cls}>
      {children}
      <span aria-hidden="true" className="link-arrow">{external ? "↗" : "→"}</span>
    </a>
  );
}
