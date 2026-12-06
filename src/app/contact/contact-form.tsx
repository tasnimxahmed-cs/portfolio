"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";

import { Turnstile } from "@/components/turnstile";
import { buttonVariants } from "@/components/ui/button";
import { type ContactState, type FieldName, parseTopic, type Topic, TOPICS, todayInNewYork } from "@/lib/contact-shared";
import { cn } from "@/lib/utils";

import { sendMessage } from "./actions";

interface Copy {
  legend: string;
  button: string;
  privacy: string;
  success: { title: string; line: string };
}

interface Props {
  siteKey: string | undefined;
  copy: Copy;
  ackPath: string;
  email: string;
}

const ORDER: FieldName[] = ["name", "email", "company", "role", "group", "song", "voicing", "deadline", "budget", "message"];
const INITIAL: ContactState = { status: "idle" };
const fieldId = (name: FieldName) => `contact-${name}`;

/** Reads `?topic=` (job, commission or other). Must sit inside <Suspense>. */
export function ContactFormFromUrl(props: Props) {
  return <ContactForm {...props} initialTopic={parseTopic(useSearchParams().get("topic"))} />;
}

export function ContactForm({ initialTopic, siteKey, copy, ackPath, email }: Props & { initialTopic: Topic }) {
  const [topic, setTopic] = useState<Topic>(initialTopic);
  const [state, action, pending] = useActionState(sendMessage, INITIAL);
  const formError = useRef<HTMLParagraphElement>(null);

  // After a failed send, move focus to the first problem.
  useEffect(() => {
    if (state.status !== "error") return;
    const first = ORDER.find((f) => state.fieldErrors?.[f]);
    if (first) document.getElementById(fieldId(first))?.focus();
    else formError.current?.focus();
  }, [state]);

  if (state.status === "success") return <Sent copy={copy} ackPath={ackPath} />;

  const commission = topic === "commission";
  const field = (name: FieldName) => ({ name, error: state.fieldErrors?.[name], defaultValue: state.values?.[name] });

  return (
    <form action={action} noValidate className="card gap-6 sm:p-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-display text-[22px] leading-tight font-semibold">{copy.legend}</legend>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <label
              key={t.id}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-border-strong px-[18px] text-small font-semibold text-text select-none",
                "transition-[color,background-color,border-color] duration-150 ease-out hover:border-text-2",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ch1",
                t.id === "commission"
                  ? "has-checked:border-ch2 has-checked:bg-ch2 has-checked:text-on-ch2"
                  : "has-checked:border-ch1 has-checked:bg-ch1 has-checked:text-on-ch1",
              )}
            >
              <input
                type="radio"
                name="topic"
                value={t.id}
                // Uncontrolled: React resets the form after each action, and a
                // controlled radio would snap back to the first topic.
                defaultChecked={topic === t.id}
                onChange={() => setTopic(t.id)}
                className="sr-only"
              />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Row>
        <Field {...field("name")} label="Name" autoComplete="name" />
        <Field {...field("email")} label="Email" type="email" autoComplete="email" spellCheck={false} />
      </Row>
      {topic === "job" ? (
        <Row>
          <Field {...field("company")} label="Company" autoComplete="organization" />
          <Field {...field("role")} label="Role or Job Link" optional />
        </Row>
      ) : null}
      {commission ? (
        <>
          <Row>
            <Field {...field("group")} label="Group Name" />
            <Field {...field("song")} label="Song and Artist" />
          </Row>
          <Row>
            <Field {...field("voicing")} label="Voicing and Number of Parts" placeholder="e.g. SATB + VP, 8 parts…" />
            <Field {...field("deadline")} label="Deadline" type="date" min={todayInNewYork()} />
            <Field {...field("budget")} label="Budget Range" optional />
          </Row>
        </>
      ) : null}
      <Field {...field("message")} label="Message" multiline />

      {/* Honeypot: hidden from people and assistive tech; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.formError ? (
        <p ref={formError} role="alert" tabIndex={-1} className="rounded-[12px] border border-error px-4 py-3 text-small text-error">
          {state.formError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        {siteKey ? <Turnstile siteKey={siteKey} resetOn={state.formError ? state : null} email={email} /> : <span />}
        <button
          type="submit"
          disabled={pending}
          className={buttonVariants({ variant: commission ? "ch2" : "primary" }, "min-h-12 px-7")}
        >
          {pending ? "Sending…" : copy.button}
        </button>
      </div>
      <p className="text-[14px] text-muted">{copy.privacy}</p>
    </form>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap gap-4">{children}</div>;
}

const inputClass =
  "w-full min-h-12 rounded-[12px] border border-border-strong bg-bg px-3.5 py-3 text-[16px] text-text placeholder:text-muted aria-invalid:border-error";

function Field({
  name,
  label,
  error,
  defaultValue,
  optional = false,
  multiline = false,
  ...input
}: {
  name: FieldName;
  label: string;
  error?: string;
  defaultValue?: string;
  optional?: boolean;
  multiline?: boolean;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  min?: string;
  spellCheck?: boolean;
}) {
  const id = fieldId(name);
  const a11y = {
    id,
    name,
    defaultValue,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    "aria-required": optional ? undefined : true,
  } as const;
  return (
    <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-medium text-text-2">
        {label}
        {optional ? <span className="font-normal text-muted"> (Optional)</span> : null}
      </label>
      {multiline ? (
        <textarea {...a11y} rows={6} className={cn(inputClass, "min-h-40 resize-y")} />
      ) : (
        <input {...a11y} {...input} type={input.type ?? "text"} className={inputClass} suppressHydrationWarning />
      )}
      {error ? (
        <p id={`${id}-error`} className="text-[14px] text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Sent({ copy, ackPath }: { copy: Copy; ackPath: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div role="status" className="card min-h-[420px] justify-center sm:p-8">
      <p className="label self-end text-ch1">● Sent</p>
      <svg viewBox="0 0 300 50" className="h-[50px] w-full max-w-[420px]" aria-hidden="true">
        <path d={ackPath} fill="none" stroke="currentColor" strokeWidth="2" className="text-ch1" />
      </svg>
      <h2 ref={heading} tabIndex={-1} className="font-display text-h3 outline-none">
        {copy.success.title}
      </h2>
      <p className="text-text-2">{copy.success.line}</p>
    </div>
  );
}
