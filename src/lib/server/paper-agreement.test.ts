import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { fees, plans } from "@/config/gym";
import { applicationSchema, initialedSectionIds } from "@/lib/application-schema";
import { blankFormPath, fillPaperAgreement, printable } from "./paper-agreement";

const sample = (plan: string, primary: Record<string, string> = {}, signatureName = "Ana Sample") =>
  applicationSchema.parse({
    plan,
    primary: {
      firstName: "Ana", lastName: "Sample", birthdate: "1990-04-09", cellPhone: "8315550142", homePhone: "",
      email: "ana@example.com", dlNumber: "X0000000", dlState: "CA",
      street: "12 Test Street", city: "Watsonville", state: "CA", zip: "95076", ...primary,
    },
    notes: "", agreeTermsRead: true, initials: "AS", initialedSections: initialedSectionIds(),
    agreeAutoRenew: true, agreeContact: true, signatureName, agreeESign: true,
  });
const info = (month: number, day: number) => ({
  reference: "BG-TEST-0000",
  signedAt: "Sunday, December 27, 2026 at 11:30:00 AM PST",
  today: { year: 2026, month, day },
});
/** Set FORM_SAMPLES to a folder to save the filled forms there and look at them. */
const save = async (name: string, bytes: Uint8Array) => {
  if (process.env.FORM_SAMPLES) await writeFile(path.join(process.env.FORM_SAMPLES, name), bytes);
};

describe("paper membership form", () => {
  it("still uses the form the positions were measured on", async () => {
    // If this fails, the blank form was changed. Print a filled sample, check
    // that everything lands on its line, then update this fingerprint.
    const hash = createHash("sha256").update(await readFile(blankFormPath())).digest("hex");
    expect(hash).toBe("e1765fc050a713a79a6b6cfd185e8ac1fe49cd78b2cc96038e499263dc1c6a08");
  });

  it("has the current fees printed on it", async () => {
    // The blank form is typed by hand, so these must be changed there too (then update this test).
    expect([fees.processing, fees.annualClubImprovement.amount, fees.dayPass]).toEqual([39.99, 59.99, 19.99]);
  });

  it.each(plans.map((p, i) => [p.id, i] as const))("fills in the %s plan", async (plan, i) => {
    const [month, day] = [[12, 27], [2, 10], [6, 3], [12, 9]][i];
    const bytes = await fillPaperAgreement(sample(plan), info(month, day));
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
    await save(`${plan}.pdf`, bytes);
  });

  it("copes with long and accented details", async () => {
    const bytes = await fillPaperAgreement(
      sample("12-month", {
        firstName: "María Guadalupe Concepción", lastName: "Hernández-Villaseñor de la Peña",
        street: "12345 Old San Juan Bautista Canyon Road, Apartment 210-B", city: "San Juan Bautista", zip: "95045-1234",
        homePhone: "831-555-0143", email: "maria.guadalupe.hernandez.villasenor@longexample.com",
      }, "María Guadalupe Concepción Hernández-Villaseñor de la Peña"),
      info(4, 30),
    );
    await save("long.pdf", bytes);
  });

  it("never fails on letters the form's fonts don't have", async () => {
    const font = await (await PDFDocument.create()).embedFont(StandardFonts.Helvetica);
    expect(printable(font, "Peña Nguyễn 李")).toBe("Peña Nguyen ?");
    await fillPaperAgreement(sample("6-month", { firstName: "Nguyễn", lastName: "李" }, "Nguyễn 李"), info(1, 1));
  });
});
