import { experience } from "#content";
import { cn } from "@/lib/utils";

const roles = [...experience].sort((a, b) => a.order - b.order);

export function MissionLog() {
  return (
    <section id="log" aria-labelledby="log-title" data-thread="CH1 · Mission Log" data-channel="ch1" className="border-y bg-bg-band">
      <div className="wrap flex flex-col gap-7 py-18 md:py-20">
        <h2 id="log-title" className="label font-mono text-[13px] font-medium text-muted">
          Mission Log
        </h2>
        <ol className="flex flex-wrap gap-6">
          {roles.map((role) => (
            <li
              key={role.company}
              data-rule=""
              className={cn(
                "log-rule relative flex-[1_1_230px] pt-4 before:absolute before:inset-x-0 before:top-0 before:h-0.5",
                role.current ? "before:bg-ch1" : "before:bg-border-strong",
              )}
            >
              <p className={cn("label", role.current ? "text-ch1" : "text-muted")}>
                {role.dates}
                {role.current && <span className="sr-only"> (current role)</span>}
              </p>
              <h3 className="mt-2.5 mb-1 text-[20px] leading-tight font-semibold">{role.company}</h3>
              <p className="text-small text-muted">{role.title}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
