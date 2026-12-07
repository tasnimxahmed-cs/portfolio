import Link from "next/link";

import { projects, type Project } from "#content";
import { SharedTitle } from "@/components/page-transition";
import { SectionHeader } from "@/components/section-header";
import { SmartLink } from "@/components/smart-link";
import { cn } from "@/lib/utils";
import { projectTitleName } from "@/lib/shared-names";
import { signature } from "@/lib/waves";

const featured = projects.filter((p) => p.kind === "featured").sort((a, b) => a.order - b.order);
const also = projects.filter((p) => p.kind === "also").sort((a, b) => a.order - b.order);

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const lead = index === 0;
  return (
    <article
      className={cn("project-row group relative isolate flex flex-wrap gap-x-10 gap-y-6 border-t py-10", index === 0 && "handoff-rule")}
      aria-labelledby={`project-${project.slug}`}
    >
      {/* Faint waveform signature that sweeps in behind the row on hover/focus (DESIGN.md §9.5). */}
      <svg aria-hidden="true" viewBox="0 0 520 120" preserveAspectRatio="none" className="project-sig absolute inset-x-0 top-1/2 -z-10 h-[120px] w-full -translate-y-1/2">
        <path
          d={signature(project.work.signature.kind, project.work.signature.seed)}
          fill="none"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          className={project.work.channel === "ch2" ? "stroke-ch2" : "stroke-ch1"}
        />
      </svg>
      <p
        aria-hidden="true"
        className="project-num card-num flex-[0_0_96px] font-display text-[64px] leading-none font-bold text-transparent [-webkit-text-stroke:1.5px_var(--color-ch1)]"
      >
        {String(index + 1).padStart(2, "0")}
      </p>
      <div className={cn("flex min-w-0 flex-[3_1_420px] flex-col", lead ? "gap-3.5" : "gap-3")}>
        {project.label && <p className="label text-ch1">{project.label}</p>}
        <SharedTitle name={projectTitleName(project.slug)}>
          <h3 id={`project-${project.slug}`} className={lead ? "text-h3-lg" : "text-h3"}>
            {project.title}
          </h3>
        </SharedTitle>
        <p className="text-text-2">{project.summary}</p>
        <ul className="flex flex-wrap gap-2" aria-label="Stack">
          {project.stack.map((tech) => (
            <li key={tech} className="chip">
              {tech}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-x-6 text-small">
          {project.links.map((link) => (
            <SmartLink key={link.href} href={link.href}>
              {link.label}
            </SmartLink>
          ))}
        </div>
      </div>
      {project.stats ? (
        <dl className="flex flex-[2_1_260px] flex-col justify-center gap-5">
          {project.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse border-l-2 border-ch1 pl-4">
              <dt className="label mt-1 text-muted">{stat.label}</dt>
              <dd className="font-display text-stat tabular-nums">
                <span aria-hidden="true" data-countup="">
                  {stat.value}
                </span>
                <span className="sr-only">{stat.long ?? stat.value}</span>
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="label flex-[2_1_260px] self-center leading-[1.7] text-muted">
          {project.meta?.map((line, i) => (
            <span key={line} className="block">
              {line}
              {i < (project.meta?.length ?? 0) - 1 && <span className="sr-only">, </span>}
            </span>
          ))}
        </p>
      )}
    </article>
  );
}

export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="wrap pb-18 md:pb-26">
      <SectionHeader
        id="work-title"
        label="CH1 · Software"
        labelClassName="text-ch1"
        title="Selected Work"
        className="pb-8"
        action={
          <Link href="/work" className="inline-flex min-h-11 items-center text-small">
            All Projects&nbsp;<span aria-hidden="true">→</span>
          </Link>
        }
      />
      {featured.map((project, i) => (
        <ProjectRow key={project.slug} project={project} index={i} />
      ))}
      <div className="flex flex-wrap items-center gap-x-10 gap-y-2 border-y py-6">
        <p className="label flex-[0_0_96px] text-muted">Also</p>
        <p className="flex-[1_1_420px] text-text-2">
          {also.map((project, i) => (
            <span key={project.slug}>
              {i > 0 && " · "}
              <a href={project.links[0].href} className="font-semibold">
                {project.title} <span aria-hidden="true">↗</span>
              </a>
              , {project.summary} ({project.stack.join(", ")})
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
