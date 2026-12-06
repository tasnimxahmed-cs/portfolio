// Contact form topics, field names and result state: no Zod here, so the
// client form can import it without shipping the schema (see contact.ts).

export const TOPICS = [
  { id: "job", label: "Job Opportunity" },
  { id: "commission", label: "Arrangement Commission" },
  { id: "other", label: "Something Else" },
] as const;

export type Topic = (typeof TOPICS)[number]["id"];

export function parseTopic(value: string | null | undefined): Topic {
  return TOPICS.some((t) => t.id === value) ? (value as Topic) : "job";
}

export function topicLabel(topic: Topic) {
  return TOPICS.find((t) => t.id === topic)!.label;
}

/** Field names, in form order. Hidden fields for other topics are not submitted. */
export type FieldName = "name" | "email" | "company" | "role" | "group" | "song" | "voicing" | "deadline" | "budget" | "message";

/** Today in New York, as YYYY-MM-DD (deadlines are local dates). */
export function todayInNewYork(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now);
}

export interface ContactState {
  status: "idle" | "error" | "success";
  /** One message per invalid field. */
  fieldErrors?: Partial<Record<FieldName, string>>;
  /** A problem with the whole submission (bot check, rate limit, delivery). */
  formError?: string;
  /** What the visitor typed, so a failed submission never clears the form. */
  values?: Partial<Record<FieldName, string>>;
}
