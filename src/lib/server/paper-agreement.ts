/**
 * Fills in the gym's paper membership agreement (page 1) from an online
 * sign-up, so the front desk can print it and file it with the others.
 *
 * The blank form is print/bricks-gym-membership-agreement.pdf, the same file
 * used at the front desk. The positions below are measured on that exact
 * file: if the form is ever remade, paper-agreement.test.ts fails as a
 * reminder to check them again.
 *
 * Left blank on purpose, to be written in by hand: membership number, bank
 * and card details, and the parent/guardian line.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { annualFeeMonth, autoDraft, type Ymd } from "@/lib/billing";
import type { Application } from "@/lib/application-schema";
import { formatMoney, quote } from "@/lib/pricing";

const INK = rgb(0.05, 0.1, 0.45); // dark blue, like a pen, so it stands out from the form

export const blankFormPath = () => path.join(process.cwd(), "print", "bricks-gym-membership-agreement.pdf");

const pad = (n: number) => String(n).padStart(2, "0");
const ymdSlash = (d: Ymd) => `${pad(d.month)}/${pad(d.day)}/${d.year}`;
const isoSlash = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${m}/${d}/${y}`;
};
const phone = (p: string | undefined) => {
  const d = (p ?? "").replace(/\D/g, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : (p ?? "");
};

/** The form's fonts cover English and Spanish. Swap anything else for its plain letter, or "?". */
export function printable(font: PDFFont, text: string): string {
  const ok = (c: string) => {
    try {
      font.encodeText(c);
      return true;
    } catch {
      return false;
    }
  };
  return Array.from(text.normalize("NFC").replace(/\s+/g, " "))
    .map((c) => {
      if (ok(c)) return c;
      const plain = c.normalize("NFD").replace(/\p{M}/gu, "");
      return plain && ok(plain) ? plain : "?";
    })
    .join("");
}

/** Write text at x, y, shrinking it if needed so it never runs past `width`. */
function write(page: PDFPage, font: PDFFont, text: string, x: number, y: number, width: number, size = 10) {
  const t = printable(font, text).trim();
  if (!t) return;
  const natural = font.widthOfTextAtSize(t, size);
  page.drawText(t, { x, y, font, color: INK, size: natural > width ? (size * width) / natural : size });
}

/** Write text centered between x1 and x2. */
function writeCentered(page: PDFPage, font: PDFFont, text: string, x1: number, x2: number, y: number, size = 10) {
  const w = Math.min(font.widthOfTextAtSize(printable(font, text), size), x2 - x1);
  write(page, font, text, x1 + (x2 - x1 - w) / 2, y, x2 - x1, size);
}

/** Put an X in a checkbox. x, y = where the box character sits, size = its font size. */
function check(page: PDFPage, x: number, y: number, size: number) {
  const s = size * 0.7;
  const left = x + size * 0.08;
  const low = y - size * 0.02;
  const line = { thickness: 1.4, color: INK };
  page.drawLine({ start: { x: left, y: low }, end: { x: left + s, y: low + s }, ...line });
  page.drawLine({ start: { x: left, y: low + s }, end: { x: left + s, y: low }, ...line });
}

export async function fillPaperAgreement(
  app: Application,
  info: { reference: string; signedAt: string; today: Ymd },
): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(await readFile(blankFormPath()));
  const page = pdf.getPage(0);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const script = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const put = (text: string, x: number, y: number, width: number, size?: number) =>
    write(page, font, text, x, y, width, size);

  const p = app.primary;
  const q = quote(app.plan);
  const draft = autoDraft(info.today);
  const isTerm = q.plan.termMonths !== null;

  // Member details (written on the line above each label)
  put(p.lastName, 42.6, 721.3, 195);
  put(p.firstName, 245.2, 721.3, 185);
  put(isoSlash(p.birthdate), 437.9, 721.3, 130);
  put(p.street, 42.6, 692.8, 195);
  put(p.city, 245.2, 692.8, 125);
  put(p.state, 376.9, 692.8, 80);
  put(p.zip, 468.1, 692.8, 100);
  put(phone(p.homePhone), 42.6, 664.5, 110);
  put(phone(p.cellPhone), 159, 664.5, 110);
  put(p.email, 275.8, 664.5, 166);
  put(p.dlNumber ? `${p.dlNumber} (${p.dlState})` : "", 447.9, 664.5, 127);

  // Membership summary
  put("Online", 88, 615.5, 84);
  put(isTerm ? String(q.plan.termMonths) : "Month-to-month", 298, 615.5, 61);
  put(formatMoney(q.enrollmentCents), 446, 615.5, 115);
  put(formatMoney(q.firstMonthCents), 122, 599.8, 43);
  put(formatMoney(q.lastMonthCents), 266, 599.8, 43);
  // The processing fee amount is already printed on the form.
  // Nothing is paid online, so this never claims that it was.
  put(`${formatMoney(q.dueTodayCents)} due`, 495, 599.8, 73);

  const typeBox = { "24-month": 166.1, "12-month": 233.5, "6-month": 295.6, "month-to-month": 391.1 }[app.plan];
  check(page, typeBox, 581.2, 9.9);

  // Payment schedule
  writeCentered(page, font, q.remainingPayments === null ? "Month-to-month" : String(q.remainingPayments), 117, 225, 520);
  writeCentered(page, font, formatMoney(q.monthlyCents), 232, 381, 520);
  writeCentered(page, font, ymdSlash(draft.first), 387, 496, 520);

  // Authorizations. Online, members initial every section.
  const initials = (x: number, y: number) => writeCentered(page, font, app.initials, x, x + 58, y + 1.2, 9);
  if (isTerm) {
    check(page, { "6-month": 32.7, "12-month": 50.7, "24-month": 73.5 }[app.plan as string] ?? 0, 485.4, 8.2);
    initials(47.6, 475.8);
    initials(113.8, 448.2);
  } else {
    check(page, 32.7, 435.4, 8.2);
    initials(47.6, 425.8);
  }
  if (q.plan.annualFee) {
    const monthBox = { March: 315.1, June: 352.1, November: 413.5 }[annualFeeMonth(info.today)];
    if (monthBox) check(page, monthBox, 399.9, 8.2);
  }
  initials(292.9, 390.3);
  initials(461, 368);
  check(page, 32.7, 355.2, 8.2); // auto-payment
  const day = draft.dayLabel.replace(/^the /, "").replace(/ of each month$/, "");
  writeCentered(page, font, day, 142, 200, 346.8, 8.5);
  writeCentered(page, font, ymdSlash(draft.first), 291, 349, 346.8, 8.5);
  writeCentered(page, font, formatMoney(q.monthlyCents), 411, 469, 346.8, 8.5);
  initials(47.6, 304.8);
  initials(436.5, 241.7);

  // Signature: typed online, and labeled that way
  const name = printable(script, app.signatureName);
  const nameSize = Math.min(14, (14 * 185) / script.widthOfTextAtSize(name, 14));
  write(page, script, name, 128, 80.5, 185, nameSize);
  const nameEnd = 128 + script.widthOfTextAtSize(name, nameSize);
  put("(signed online)", nameEnd + 8, 80.5, 80, 8);
  put(ymdSlash(info.today), 475, 80.5, 85);
  put(
    `Filled in from online sign-up ${info.reference}, signed ${info.signedAt}. The signed original is the agreement emailed to the member.`,
    32.7, 27, 530, 7,
  );

  pdf.setTitle("Membership agreement");
  return pdf.save();
}
