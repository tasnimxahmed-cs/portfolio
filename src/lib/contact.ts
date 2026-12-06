// Contact form validation (docs/content.md "Contact page"), used by the server
// action. Topics, labels and the result type live in contact-shared.ts.
import { z } from "zod";

import { todayInNewYork } from "@/lib/contact-shared";

export * from "@/lib/contact-shared";

const text = (max: number, message: string) => z.string({ error: message }).trim().min(1, message).max(max, `Keep this under ${max} characters.`);
const optional = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`).optional().default("");

const base = {
  name: text(100, "Enter your name."),
  email: z.string({ error: "Enter a valid email address." }).trim().max(200, "Keep this under 200 characters.").pipe(z.email("Enter a valid email address.")),
  message: text(5000, "Enter a message."),
};

export const contactSchema = z.discriminatedUnion("topic", [
  z.object({
    topic: z.literal("job"),
    ...base,
    company: text(120, "Enter your company."),
    role: optional(300),
  }),
  z.object({
    topic: z.literal("commission"),
    ...base,
    group: text(120, "Enter your group's name."),
    song: text(200, "Enter the song and artist."),
    voicing: text(120, "Enter the voicing and number of parts."),
    deadline: z
      .string({ error: "Pick a deadline." })
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a deadline.")
      .refine((d) => d >= todayInNewYork(), "Pick a deadline that hasn't passed."),
    budget: optional(100),
  }),
  z.object({
    topic: z.literal("other"),
    ...base,
  }),
]);

export type ContactInput = z.infer<typeof contactSchema>;
