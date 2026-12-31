import type { Metadata } from "next";
import Link from "next/link";
import { clubSystems, fees, firstResponderDiscount, frontDeskOffers, onlineApplication, plans, rules } from "@/config/gym";
import { PlanCard } from "@/components/PlanCard";
import { ButtonLink, Eyebrow, H2, PageHero, PrelaunchNote, RatesNote, Section } from "@/components/ui";
import { money } from "@/lib/pricing";
import { otherFees } from "@/lib/fee-list";

export const metadata: Metadata = {
  title: "Memberships & Pricing",
  description: "Bricks Gym membership plans: month-to-month, 6, 12 and 24 months, plus day passes.",
  alternates: { canonical: "/memberships" },
};

export default function MembershipsPage() {
  const dayPassOnline = clubSystems.joinNowUrls["day-pass"];
  return (
    <>
      <PageHero eyebrow="Memberships" title="Plans & pricing">
        Simple plans. Every fee shown up front.
      </PageHero>

      <Section>
        <RatesNote />
        <PrelaunchNote>Prices shown are sample numbers until final pricing is set.</PrelaunchNote>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => (
            <PlanCard key={p.id} plan={p} location="memberships" />
          ))}
        </div>
        <p className="mt-8 text-sm text-iron">
          Every plan&apos;s full costs, including the annual fee and cancellation fees, are in our{" "}
          <Link href="/legal/membership-terms#sec-plans" className="font-semibold text-brick underline">
            Membership Terms
          </Link>
          .
        </p>

        <div className="mt-14 max-w-3xl">
          <Eyebrow>At the front desk</Eyebrow>
          <H2>Pay in full &amp; short-term</H2>
          <dl className="mt-4 divide-y divide-ink/10 border-y-2 border-ink/10">
            {frontDeskOffers.map((o) => (
              <div key={o.name} className="flex items-start justify-between gap-6 py-3">
                <dt>
                  <span className="font-semibold text-ink">{o.name}</span>
                  <span className="block text-sm text-iron">{o.note}</span>
                </dt>
                <dd className="shrink-0 text-right">
                  <span className="font-display text-2xl text-brick">{money(o.price)}</span>
                  {o.plusAnnualFee && (
                    <span className="block text-sm text-iron">+ {money(fees.annualClubImprovement.amount)} annual fee</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-iron">
            <strong className="text-ink">First responders:</strong> {firstResponderDiscount.percent}% {firstResponderDiscount.note}
          </p>
          <p className="mt-2 text-sm text-iron">Sign up for these in person at the front desk.</p>
        </div>
      </Section>

      <Section tone="paper">
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>Joining</Eyebrow>
            <H2>How joining works</H2>
            <ol className="mt-4 space-y-3">
              {["Pick a plan, fill out the application and sign your agreement online (about 10 minutes).", ...onlineApplication.nextSteps].map(
                (s, i) => (
                  <li key={s} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brick font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="pt-1">{s}</span>
                  </li>
                ),
              )}
            </ol>
            <p className="mt-6 text-sm text-iron">
              You must be {rules.adultAge} or older to sign up online. Ages {rules.minimumAge}–{rules.adultAge - 1} can join at the
              front desk with a parent or guardian, and ages {rules.minimumAge}–{rules.accompaniedThroughAge} must be accompanied
              by a parent or guardian.
            </p>
          </div>

          <div id="day-pass" className="scroll-mt-28">
            <Eyebrow>Just visiting?</Eyebrow>
            <H2>Day pass: {money(fees.dayPass)}</H2>
            <p className="mt-4 text-iron">
              {dayPassOnline
                ? "Buy your day pass online, then check in at the front desk."
                : "Walk in during open hours and grab a day pass at the front desk."}{" "}
              Bring a photo ID; you&apos;ll sign a liability waiver before you train. Minimum age {rules.minimumAge}. The
              price goes toward your membership if you join the same week.
            </p>
            {dayPassOnline && (
              <div className="mt-4">
                <ButtonLink href={dayPassOnline}>Buy a day pass</ButtonLink>
              </div>
            )}
          </div>
        </div>
      </Section>

      <Section>
        <details className="group max-w-3xl">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border-b-2 border-ink/10 pb-3">
            <span>
              <span className="stamp block text-sm text-brick">The fine print</span>
              <span className="font-display text-2xl">Other fees</span>
            </span>
            <span aria-hidden="true" className="text-3xl text-brick transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <dl className="divide-y divide-ink/10">
            {otherFees().map((f) => (
              <div key={f.name} className="py-3">
                <dt className="font-semibold">{f.name}</dt>
                <dd className="text-iron">
                  {f.amount}
                  {f.note && <span className="block text-sm text-concrete">{f.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-sm text-concrete">
            Full details are in the{" "}
            <Link href="/legal/membership-terms" className="text-brick underline">
              Membership Terms
            </Link>
            .
          </p>
        </details>
      </Section>
    </>
  );
}
