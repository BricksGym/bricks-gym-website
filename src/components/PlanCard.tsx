import { fees, type Plan } from "@/config/gym";
import { formatMoney, hasEnrollmentDeal, money, quote, termLabel } from "@/lib/pricing";
import { joinHref } from "@/lib/links";
import { JoinLink } from "@/components/JoinLink";

/** Plan card: price and Join button. Full costs for every plan are in the Membership Terms. */
export function PlanCard({ plan, location }: { plan: Plan; location: string }) {
  const q = quote(plan.id);
  const featured = plan.featured;
  // A plan with a badge is the current special: yellow, like the printed price sheet.
  const special = Boolean(plan.badge);
  const muted = special ? "text-ink" : "text-concrete";
  const body = special ? "text-ink" : "text-iron";
  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-md ${
        featured
          ? "border-[3px] border-brick bg-[#fff6f4] shadow-xl shadow-brick/20 xl:-my-3"
          : special
            ? "border-2 border-ink bg-[#ffd84d]"
            : "border-2 border-ink/15 bg-white"
      }`}
      aria-labelledby={`plan-${plan.id}`}
    >
      {plan.badge && (
        <p className="stamp bg-ink px-3 py-2 text-center text-sm tracking-wider text-[#ffd84d]">{plan.badge}</p>
      )}
      <div className={`flex-1 px-5 pb-4 ${plan.badge ? "pt-4" : "pt-6"}`}>
        <h3 id={`plan-${plan.id}`} className="whitespace-nowrap font-display text-2xl text-ink xl:text-xl 2xl:text-2xl">
          {plan.name}
        </h3>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-1">
          <span className={`font-display text-brick ${featured ? "text-6xl" : "text-4xl"}`}>{money(plan.monthlyDues)}</span>
          <span className={`whitespace-nowrap ${muted}`}>/ month</span>
        </p>
        {featured && (
          <p className="mt-2 inline-block rounded bg-brick/10 px-2 py-1 text-sm font-semibold text-brick">
            Our lowest monthly rate
          </p>
        )}
        <p className={`mt-1 text-sm ${muted}`}>
          {termLabel(plan)} · {formatMoney(q.dueTodayCents)} due at signup
        </p>
        <p className="mt-2 text-sm">
          {hasEnrollmentDeal(plan) ? (
            <span className={body}>
              <s className={muted}>{money(plan.regularEnrollmentFee)}</s> {money(plan.enrollmentFee)} enrollment
            </span>
          ) : (
            <span className={body}>
              {money(plan.enrollmentFee)} enrollment
            </span>
          )}
        </p>
        <p className={`text-sm ${body}`}>{formatMoney(q.processingCents)} one-time processing fee</p>
        {plan.annualFee && (
          <p className={`text-sm ${body}`}>{money(fees.annualClubImprovement.amount)} annual fee</p>
        )}
        <p className={`mt-3 text-sm ${body}`}>{plan.blurb}</p>
      </div>

      <div className="px-5 pb-5">
        <JoinLink href={joinHref(plan.id)} plan={plan.id} location={location} className="w-full" variant={featured ? "primary" : "dark"}>
          Join {plan.name}
        </JoinLink>
      </div>
    </article>
  );
}
