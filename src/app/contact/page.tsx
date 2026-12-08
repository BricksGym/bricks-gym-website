import type { Metadata } from "next";
import { business, clubSystems } from "@/config/gym";
import { ClubSystemsWidget } from "@/components/ClubSystemsWidget";
import { MapEmbed } from "@/components/MapEmbed";
import { Eyebrow, H2, PageHero, Section } from "@/components/ui";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact Bricks Gym at ${business.address.street}, Watsonville, CA. Call ${business.phone}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { address } = business;
  return (
    <>
      <PageHero eyebrow="Contact" title="Get in touch" />
      <Section>
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>Send a message</Eyebrow>
            <H2>We&apos;ll get back to you</H2>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <Eyebrow>Visit or call</Eyebrow>
              <address className="mt-2 text-lg not-italic">
                {address.street}
                <br />
                {address.city}, {address.state} {address.zip}
                <br />
                <a href={`tel:${business.phone.replace(/[^0-9+]/g, "")}`} className="font-semibold text-brick">
                  {business.phone}
                </a>
                {business.email && (
                  <>
                    <br />
                    <a href={`mailto:${business.email}`} className="text-brick underline">
                      {business.email}
                    </a>
                  </>
                )}
              </address>
            </div>
            <MapEmbed />
          </div>
        </div>
      </Section>
      {clubSystems.widgets.guestSignup && (
        <Section tone="paper">
          <div className="mx-auto max-w-xl">
            <Eyebrow>Thinking about joining?</Eyebrow>
            <H2>Leave your info</H2>
            <p className="mt-3 text-iron">Our team will reach out to answer your questions and set up a visit.</p>
            <ClubSystemsWidget kind="guest-signup" className="mt-6" />
          </div>
        </Section>
      )}
    </>
  );
}
