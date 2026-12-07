// Case study screenshots (public/images/work/full-score/, made by
// scripts/case-images.ts). Sizes are the 2x files; pages lay them out at half.
// Captions follow Tas's list (Dec 7); alt text describes what's on screen.

export const CASE_SHOTS = {
  "tickets-page": {
    width: 2880,
    height: 1800,
    alt: "Full Score's public ticket page: a group photo of the members beside the ticket form, with the concert date, the venue, the tickets left and the price per ticket.",
    caption: "The public ticket page. Demo data.",
  },
  "member-app": {
    width: 1179,
    height: 1977,
    alt: "The member app's home screen on a phone: an alerts opt-in card, the member's ledger balance, the next event and their attendance rate.",
    caption: "The member app on a phone. Names and amounts replaced.",
  },
  "confirmation-email": {
    width: 1136,
    height: 1644,
    alt: "A ticket confirmation email headed \"You're On The List!\", with the event, venue and total paid, two registered guest names, and a QR code for door check-in.",
    caption: "The confirmation email: every guest's name, plus the QR code for the door. Demo data.",
  },
  "event-analytics": {
    width: 2880,
    height: 1800,
    alt: "Analytics for one concert: tickets sold, checked in, no-shows and check-in rate; gross volume, refunds, Stripe fees and net revenue; and sales by source.",
    caption: "Per-concert analytics. Fees come from Stripe, so these match the Stripe Dashboard. Demo data.",
  },
  "member-ledger": {
    width: 845,
    height: 683,
    alt: "A member's Recent Financial Activity table: dates, descriptions and amounts for a payment, monthly dues and rehearsal cost adjustments.",
    caption: "A member's ledger. Names and amounts replaced.",
  },
  "push-optin": {
    width: 1083,
    height: 426,
    alt: "A card reading \"Get Real-Time Rehearsal and Event Alerts on This Device\", with Enable and Not Now buttons.",
    caption: "The opt-in card in the member app.",
  },
} as const;

export type ShotName = keyof typeof CASE_SHOTS;

export const isShotName = (name: string): name is ShotName => name in CASE_SHOTS;
