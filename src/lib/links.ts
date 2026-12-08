import { business, aboutStory, classes, clubSystems, personalTraining, remodel, type PlanId } from "@/config/gym";

/** Which optional pages have real content. Empty pages stay hidden automatically. */
export const show = {
  about: aboutStory.length > 0,
  classes: classes.length > 0 || Boolean(clubSystems.schedulingWidgetUrl) || Boolean(personalTraining.description),
  remodel: remodel.show,
};

/** Where a plan's Join button goes: Club Systems if set, otherwise our application. */
export function joinHref(plan: PlanId | "day-pass"): string {
  const external = clubSystems.joinNowUrls[plan];
  if (external) return external;
  if (plan === "day-pass") return "/memberships#day-pass";
  return `/join?plan=${plan}`;
}

/**
 * The members link in the header and footer: the Club Systems member portal if
 * set, otherwise our Member Info page (a Club Systems form), otherwise nothing.
 */
export function memberLink(): { href: string; label: string } | null {
  if (clubSystems.memberPortalUrl) return { href: clubSystems.memberPortalUrl, label: "Member Login" };
  if (clubSystems.widgets.guestSignup) return { href: "/members", label: "Member Info" };
  return null;
}

export const isExternal = (href: string) => /^https?:\/\//.test(href);

export const nav = [
  { href: "/memberships", label: "Memberships" },
  ...(show.remodel ? [{ href: "/remodel", label: "Remodel" }] : []),
  ...(show.classes ? [{ href: "/classes", label: "Classes" }] : []),
  ...(show.about ? [{ href: "/about", label: "About" }] : []),
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

/**
 * A ready-to-send cancellation email (California's auto-renewal law accepts a
 * pre-written termination email as the online way to cancel).
 */
export function cancelEmailHref(): string {
  const to = business.email || business.inboxEmail;
  const subject = `Cancel my ${business.name} membership`;
  const body = [
    `Please cancel my ${business.name} membership.`,
    "",
    "Name on the membership:",
    "Member number (if you know it):",
    "Phone number:",
    "",
    "I understand my membership ends after the 30-day written notice period, and any cancellation fee in my agreement applies.",
  ].join("\n");
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
