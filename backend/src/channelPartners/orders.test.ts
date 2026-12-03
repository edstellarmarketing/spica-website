import { describe, expect, it, vi } from "vitest";

// Prices for a partner order come from the normal price list. quoteOrder reads
// only the product list and organisation categories, so a fixed product list
// stands in for the database: the tests run anywhere, with no database login.
const PREP = { id: "prep_fourSkills", kind: "prep", name: "English 4 Skills Essentials preparation", credits: 2 };
vi.mock("../db.js", () => ({
  pool: {
    query: vi.fn(async (sql: string) => (/FROM products/.test(sql) ? { rows: [PREP], rowCount: 1 } : { rows: [], rowCount: 0 })),
  },
}));
const { quoteOrder } = await import("./orders.js");
describe("quoteOrder", () => {
  it("prices Full access per learner-month and adds 18% GST in India, in USD like everyone", async () => {
    const q = await quoteOrder({ organisationIds: [], lines: [{ kind: "full_access", quantity: 100 }], inIndia: true, validUntil: "2099-01-01", licenceMonths: 3 }, { allowOverride: false });
    expect(q.currency).toBe("USD");
    expect(q.lines[0].amount).toBe(q.lines[0].unitAmount * 100 * 3);
    expect(q.taxRate).toBe(18);
    expect(q.total).toBe(q.subtotal + Math.round(q.subtotal * 0.18));
  });
  it("charges USD with no Indian GST abroad, and only staff can set a special price", async () => {
    const input = { organisationIds: [], lines: [{ kind: "credits" as const, quantity: 10, unitAmount: 1 }], inIndia: false, validUntil: "2099-01-01", licenceMonths: 1 as const };
    const partner = await quoteOrder(input, { allowOverride: false });
    const staff = await quoteOrder(input, { allowOverride: true });
    expect(partner.currency).toBe("USD");
    expect(partner.taxAmount).toBe(0);
    expect(partner.lines[0].priceOverridden).toBe(false);
    expect(staff.lines[0].amount).toBe(10);
  });
  it("counts preparation credits per month", async () => {
    const p = PREP;
    const q = await quoteOrder({ organisationIds: [], lines: [{ kind: "product", productId: p.id, quantity: 2 }], inIndia: true, validUntil: "2099-01-01", licenceMonths: 3 }, { allowOverride: false });
    expect(q.lines[0].credits).toBe(p.credits * 3 * 2);
  });
});
