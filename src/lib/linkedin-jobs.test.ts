import assert from "node:assert/strict";
import test from "node:test";
import { buildApplication } from "./engine.ts";
import { sampleResume } from "./sample.ts";

// Requirement text taken from public LinkedIn job posts, used only to check the letter.
const staplesPicker = `Warehouse Order Picker
Staples

What you'll be doing
- Order Picker: You will pick and prepare customer orders accurately and timely to meet daily production goals.
- Restocker: You will scan labels, cut boxes, and restock shelves.
- Bulk Selector: You will be responsible for selecting product, pulling, and packing totes.

What's needed- Basic Qualifications:
- Must be at least 18 years old.
- Ability to walk and stand 100% of the time.
- An ability to lift, lower, push, pull or carry product up to a maximum of 70 pounds by hand.
- Basic English language skills.
- Ability to work assigned schedule and be accountable for assigned tasks.

What's needed- Preferred Qualifications:
- Prior warehouse or applicable experience to include fast-food, stockroom, customer service, package handling.
- High School Diploma or GED.`;

const airgasPicker = `Warehouse Associate
Airgas

Essential Duties
- Wrap skids, stack boxes and manifest shipments to be delivered to customers
- Verify accuracy and pack products to be shipped
- Pick and stage products to be shipped
- Unload and stage shipments to be received

Qualifications
- Ability to operate an Order Picker, Electric Pallet Jack, Reach Forklift, Sit Down Forklift
- Ability to stand and walk up to 10 hours
- Ability to lift 50 lbs
- 0-1 year warehousing or similar experience
- HS diploma or GED preferred`;

const warehouseResume = `Christopher Jenkins
Columbus, OH

Experience
Warehouse Associate, Northline Distribution — 2023 to 2025
- Pulled customer orders and staged them for shipping
- Stocked shelves and kept the aisle clear
- Wrapped pallets at the end of the shift

Skills
Customer service, package handling, basic math`;

test("Staples LinkedIn picker post quotes a resume and leaves the lifting rule out", () => {
  const draft = buildApplication({
    resume: warehouseResume,
    jobPosting: staplesPicker,
    nowYear: 2026,
  });

  assert.equal(draft.jobTitle, "Warehouse Order Picker");
  assert.equal(draft.employer, "Staples");
  assert.match(draft.coverLetter, /Warehouse Order Picker role at Staples/);
  for (const quote of draft.coverLetter.matchAll(/"([^"]+)"/g)) {
    assert.ok(warehouseResume.includes(quote[1] ?? ""), quote[1]);
  }
  assert.match(draft.coverLetter, /Pulled customer orders|Stocked shelves|package handling/i);
  assert.doesNotMatch(draft.coverLetter, /70 pounds/i);
  assert.doesNotMatch(draft.coverLetter, /walk and stand/i);
  assert.ok(draft.gaps.some((gap) => /70 pounds/i.test(gap.requirement)));
});

test("a cafe resume can use customer service for the Staples picker post without claiming warehouse rules", () => {
  const draft = buildApplication({
    resume: sampleResume,
    jobPosting: staplesPicker,
    nowYear: 2026,
  });

  for (const quote of draft.coverLetter.matchAll(/"([^"]+)"/g)) {
    assert.ok(sampleResume.includes(quote[1] ?? ""), quote[1]);
  }
  assert.match(draft.coverLetter, /customer service|espresso|customers/i);
  assert.doesNotMatch(draft.coverLetter, /70 pounds/i);
  assert.doesNotMatch(draft.coverLetter, /None of the requirements use the same wording/);
});

test("Airgas LinkedIn picker post does not turn pallet experience into a forklift claim", () => {
  const draft = buildApplication({
    resume: warehouseResume,
    jobPosting: airgasPicker,
    nowYear: 2026,
  });

  for (const quote of draft.coverLetter.matchAll(/"([^"]+)"/g)) {
    assert.ok(warehouseResume.includes(quote[1] ?? ""), quote[1]);
  }
  assert.equal(draft.employer, "Airgas");
  assert.match(draft.coverLetter, /Warehouse Associate role at Airgas/);
  assert.match(draft.coverLetter, /shipping|Stocked shelves|Wrapped pallets/i);
  assert.doesNotMatch(draft.coverLetter, /forklift/i);
  assert.doesNotMatch(draft.coverLetter, /50 lbs/i);
  assert.ok(draft.gaps.some((gap) => /forklift/i.test(gap.requirement)));
});
