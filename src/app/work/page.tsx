import type { Metadata } from "next";

import { type Project, projects } from "#content";
import { PageTransition, SharedTitle } from "@/components/page-transition";
import { SignatureWave } from "@/components/signature-wave";
import { SmartLink } from "@/components/smart-link";
import { cn } from "@/lib/utils";
import { projectTitleName } from "@/lib/shared-names";

import { WorkBrowser } from "./work-filters";

const LEAD = "Things I've built and shipped, from production platforms to audio plugins.";

export const metadata: Metadata = {
  title: "All Projects",
  description: LEAD,
  alternates: { canonical: "/work" },
  openGraph: { url: "/work", title: "All Projects · Tasnim Ahmed", description: LEAD },
};

const ordered = [...projects].sort((a, b) => a.order - b.order);

function Card({ project, index }: { project: Project; index: number }) {
  const { work } = project;
  const amber = work.channel === "ch2";
  return (
    <article
      id={project.slug}
      aria-labelledby={`${project.slug}-title`}
      data-ch={work.channel}
      className="work-card hover-card flex w-full scroll-mt-6 flex-col overflow-hidden rounded-card border bg-surface"
    >
      <span aria-hidden="true" className="card-spot" />
      <div className="theme-dark relative h-[120px] overflow-hidden border-b bg-scope">
        <SignatureWave
          kind={work.signature.kind}
          seed={work.signature.seed}
          amber={amber}
          strokeWidth={1.75}
          className="card-wave absolute inset-0"
          pathClassName="opacity-90"
        />
        <span
          aria-hidden="true"
          className={cn(
            "card-num absolute bottom-3 left-6 font-display text-[44px] leading-none font-bold text-transparent",
            amber ? "[-webkit-text-stroke:1.25px_var(--color-ch2)]" : "[-webkit-text-stroke:1.25px_var(--color-ch1)]",
          )}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <p className={cn("label absolute top-4 right-5", amber ? "text-ch2" : "text-ch1")}>
          <span aria-hidden="true">●</span> {work.status}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-3.5 px-7 pt-6 pb-7 max-[399px]:px-5">
        <SharedTitle name={projectTitleName(project.slug)}>
          <h2 id={`${project.slug}-title`} className="text-h3">
            {project.title}
          </h2>
        </SharedTitle>
        <p className="text-text-2">{work.summary}</p>
        <ul className="flex flex-wrap gap-2" aria-label="Stack">
          {(work.stack ?? project.stack).map((tech) => (
            <li key={tech} className="chip">
              {tech}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-x-5 text-small">
          {project.links.map((link, i) => (
            <SmartLink
              key={link.href}
              href={link.href}
              className={cn(link.href.startsWith("/") && "font-semibold", i === 0 ? "stretched" : "above")}
            >
              {link.label}
            </SmartLink>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function WorkPage() {
  return (
    <PageTransition>
      <main id="main">
        <WorkBrowser
          intro={
            <div className="flex max-w-[680px] flex-col gap-4">
              <p className="label text-ch1">CH1 · Software</p>
              <h1 id="work-title" className="font-display text-[clamp(44px,6vw,76px)] leading-[0.95] font-bold tracking-[-0.04em]">
                All Projects
              </h1>
              <p className="text-body-lg text-text-2">{LEAD}</p>
            </div>
          }
          cards={ordered.map((project, i) => ({
            id: project.slug,
            categories: project.work.categories,
            node: <Card project={project} index={i} />,
          }))}
        />
      </main>
    </PageTransition>
  );
}
