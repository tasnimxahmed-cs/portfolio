import { cn } from "@/lib/utils";

/** Channel label above an H2, with an optional action aligned bottom-right (DESIGN.md §4). */
export function SectionHeader({
  id,
  label,
  labelClassName,
  title,
  children,
  action,
  className,
}: {
  id: string;
  label: string;
  labelClassName: string;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        <p className={cn("label mb-2.5", labelClassName)}>{label}</p>
        <h2 id={id} data-decode="" className="text-h2">
          {title}
        </h2>
        {children}
      </div>
      {action}
    </div>
  );
}
