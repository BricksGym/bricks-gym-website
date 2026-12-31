import { describe, expect, it } from "vitest";
import { fees, plans } from "@/config/gym";
import { formatMoney, quote, toCents } from "./pricing";
import { ageStatus } from "./age";

describe("formatMoney", () => {
  it("drops cents for whole dollars", () => {
    expect(formatMoney(4900)).toBe("$49");
    expect(formatMoney(4499)).toBe("$44.99");
    expect(formatMoney(0)).toBe("$0");
  });
});

describe("quote", () => {
  for (const plan of plans) {
    it(`adds up the ${plan.name} plan correctly`, () => {
      const q = quote(plan.id);
      const monthly = toCents(plan.monthlyDues);
      const enrollment = toCents(plan.enrollmentFee);
      expect(q.monthlyCents).toBe(monthly);
      expect(q.enrollmentCents).toBe(enrollment);
      expect(q.dueTodayCents).toBe(
        enrollment + toCents(fees.processing) + monthly + (plan.lastMonthDueAtSignup ? monthly : 0),
      );
      expect(q.dueTodayLines.reduce((s, l) => s + l.cents, 0)).toBe(q.dueTodayCents);
      expect(q.annualFeeCents).toBe(
        plan.annualFee ? toCents(fees.annualClubImprovement.amount) : 0,
      );
      if (plan.termMonths) {
        // Payments today + remaining payments never exceed the term.
        const paidToday = 1 + (plan.lastMonthDueAtSignup ? 1 : 0);
        expect(q.remainingPayments).toBe(plan.termMonths - paidToday);
        expect(q.termDuesTotalCents).toBe(monthly * plan.termMonths);
      } else {
        expect(q.remainingPayments).toBeNull();
      }
    });
  }

  it("matches the January 2027 price sheet", () => {
    // monthly, enrollment, due at sign-up
    const sheet = {
      "24-month": [3999, 0, 7998],
      "12-month": [4999, 4999, 13997],
      "6-month": [5499, 4999, 14497],
      "month-to-month": [5499, 5999, 15497],
    } as const;
    for (const plan of plans) {
      const q = quote(plan.id);
      expect([q.monthlyCents, q.enrollmentCents, q.dueTodayCents]).toEqual(sheet[plan.id]);
      expect(q.processingCents).toBe(3999);
      expect(q.annualFeeText).toBe("$59.99 a year");
    }
  });
});

describe("ageStatus", () => {
  const today = new Date(2026, 10, 25); // Nov 25, 2026
  it("rejects under 12", () => {
    expect(ageStatus("2014-11-26", today).kind).toBe("too-young");
  });
  it("flags 12–16 as needing a parent present", () => {
    const s = ageStatus("2014-11-25", today); // turns 12 today
    expect(s).toEqual({ kind: "minor", age: 12, mustBeAccompanied: true });
  });
  it("17-year-olds need a guardian signature but not an escort", () => {
    expect(ageStatus("2009-06-01", today)).toEqual({ kind: "minor", age: 17, mustBeAccompanied: false });
  });
  it("adults", () => {
    expect(ageStatus("2008-11-25", today)).toEqual({ kind: "adult", age: 18 });
  });
  it("invalid dates", () => {
    expect(ageStatus("2001-02-30", today).kind).toBe("invalid");
    expect(ageStatus("nope", today).kind).toBe("invalid");
  });
});
