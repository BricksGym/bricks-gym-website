import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { business, clubSystems } from "@/config/gym";
import { ClubSystemsWidget } from "@/components/ClubSystemsWidget";
import { PageHero, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Member Info",
  description: `${business.name} members: add your contact information so we have it on file.`,
  alternates: { canonical: "/members" },
};

/** A Club Systems form (Guest Widget) that saves what members type straight into Club Systems. */
export default function MembersPage() {
  if (!clubSystems.widgets.guestSignup) notFound();
  return (
    <>
      <PageHero eyebrow="Members" title="Add your info" />
      <Section>
        <div className="mx-auto max-w-xl">
          <p className="text-lg text-iron">
            Fill this out and our team will take care of the rest. Questions? Call{" "}
            <a href={`tel:${business.phone.replace(/[^0-9+]/g, "")}`} className="font-semibold text-brick">
              {business.phone}
            </a>
            .
          </p>
          <ClubSystemsWidget kind="guest-signup" className="mt-6" />
        </div>
      </Section>
    </>
  );
}
