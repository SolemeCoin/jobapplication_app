import assert from "node:assert/strict";
import test from "node:test";
import { buildApplication, formatPacket } from "./engine.ts";
import { retailJob, retailResume, sampleJob, sampleQuestions, sampleResume } from "./sample.ts";

test("quotes resume lines and leaves unsupported requirements out of the letter", () => {
  const draft = buildApplication({
    resume: sampleResume,
    jobPosting: sampleJob,
    questions: sampleQuestions,
    nowYear: 2026,
  });

  assert.equal(draft.jobTitle, "Cafe Shift Lead");
  assert.equal(draft.employer, "Northline Coffee");
  assert.match(draft.coverLetter, /Cafe Shift Lead role at Northline Coffee/);
  assert.equal(draft.name, "Alex Rivera");
  assert.ok(draft.otherLines.includes("AA, Seattle Central College, 2022"));
  assert.equal(draft.otherLines.includes("AA"), false);

  for (const quote of draft.coverLetter.matchAll(/"([^"]+)"/g)) {
    assert.ok(sampleResume.includes(quote[1] ?? ""), quote[1]);
  }
  assert.match(draft.coverLetter, /espresso/i);
  assert.match(draft.coverLetter, /food safety card/i);
  assert.doesNotMatch(draft.coverLetter, /cafe experience/i);
  assert.doesNotMatch(draft.coverLetter, /\binventory\b/i);
  assert.doesNotMatch(draft.coverLetter, /lead a team/i);
  assert.doesNotMatch(draft.coverLetter, /I have/i);
  assert.doesNotMatch(draft.coverLetter, /years of/i);

  assert.ok(draft.related.some((item) => /cafe experience/i.test(item.requirement)));
  const cafe = draft.related.find((item) => /cafe experience/i.test(item.requirement));
  assert.equal(cafe?.yearsStatus, "met");
  assert.match(cafe?.yearsNote ?? "", /2022/);

  assert.ok(draft.gaps.some((gap) => /inventory/i.test(gap.requirement)));
  assert.ok(draft.gaps.some((gap) => /lead a team/i.test(gap.requirement)));

  const inventory = draft.answers.find((answer) => /inventory/i.test(answer.question));
  assert.equal(inventory?.kind, "none");
  assert.equal(inventory?.response, "Nothing on the resume answers this.");

  const card = draft.answers.find((answer) => /food safety card/i.test(answer.question));
  assert.equal(card?.kind, "exact");
  assert.match(card?.response ?? "", /food safety card/i);
  assert.doesNotMatch(card?.response ?? "", /"/);
  assert.ok(sampleResume.includes("food safety card"));

  const letterSection = formatPacket(draft).split("BULLETS YOU CAN QUOTE")[0] ?? "";
  assert.doesNotMatch(letterSection, /\binventory\b/i);
});

test("does not treat a short date range as enough years", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Clerk, Market — 2025 to 2026
- Stocked shelves and ran the register`,
    jobPosting: `Stock Clerk
Requirements
- 5 years of stock experience
- Register`,
  });

  const stock = [...draft.bullets, ...draft.related].find((item) => /stock/i.test(item.requirement));
  assert.equal(stock?.yearsStatus, "short");
  assert.match(stock?.yearsNote ?? "", /5 years/);
  assert.doesNotMatch(draft.coverLetter, /5 years/);
  assert.match(draft.coverLetter, /ran the register/i);
});

test("quotes the closest warehouse lines for a picker job without claiming the gaps", () => {
  const resume = `Christopher Jenkins
Experience
Warehouse Associate, Acme — 2023 to 2025
- Pulled customer orders and staged them for shipping
- Stocked shelves and kept the aisle clear`;
  const draft = buildApplication({
    nowYear: 2026,
    resume,
    jobPosting: `Picker
Requirements
- Pick orders accurately
- 1 year of warehouse experience
- Lift 50 pounds
- Stand for long shifts`,
  });

  for (const quote of draft.coverLetter.matchAll(/"([^"]+)"/g)) {
    assert.ok(resume.includes(quote[1] ?? ""), quote[1]);
  }
  assert.equal(draft.employer, null);
  assert.match(draft.coverLetter, /I am applying for the Picker role\./);
  assert.match(draft.coverLetter, /Pulled customer orders/i);
  assert.ok(draft.sources.some((line) => /Pulled customer orders/i.test(line)));
  for (const line of draft.sources) assert.ok(resume.includes(line));
  assert.doesNotMatch(draft.coverLetter, /50 pounds/i);
  assert.doesNotMatch(draft.coverLetter, /long shifts/i);
  assert.doesNotMatch(draft.coverLetter, /I have/i);
  assert.ok(draft.gaps.some((gap) => /50 pounds/i.test(gap.requirement)));
  assert.ok(draft.gaps.some((gap) => /long shifts/i.test(gap.requirement)));
});

test("reads the employer from the line under the title and ignores a schedule line", () => {
  const resume = `Sam Lee
Experience
Clerk, Market — 2024 to 2026
- Helped customers at the register`;
  const named = buildApplication({
    nowYear: 2026,
    resume,
    jobPosting: `Retail Associate
Staples · Columbus, OH

Requirements
- Customer service`,
  });
  assert.equal(named.employer, "Staples");
  assert.match(named.coverLetter, /Retail Associate role at Staples/);

  const unlabeled = buildApplication({
    nowYear: 2026,
    resume,
    jobPosting: `Retail Associate
Full-time · Columbus, OH

Requirements
- Customer service`,
  });
  assert.equal(unlabeled.employer, null);
  assert.match(unlabeled.coverLetter, /I am applying for the Retail Associate role\./);
});

test("matches a wrapped line to a wrap requirement", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Warehouse Associate, Acme — 2023 to 2025
- Wrapped pallets at the end of the shift`,
    jobPosting: `Picker
Requirements
- Wrap pallets`,
  });

  assert.ok(draft.bullets.some((item) => /wrap pallets/i.test(item.requirement)));
  assert.match(draft.coverLetter, /wrapped pallets/i);
});

test("turns responsible-for and duties-included lines into sentences", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Warehouse Associate, Acme — 2023 to 2025
- Responsible for pulling customer orders and staging them for shipping
- Duties included stocking shelves and keeping the aisle clear`,
    jobPosting: `Picker
Requirements
- Pull orders
- Stock shelves`,
  });

  assert.match(draft.coverLetter, /I was responsible for pulling customer orders/);
  assert.match(draft.coverLetter, /My duties included stocking shelves/);
  assert.doesNotMatch(draft.coverLetter, /I responsible/i);
  assert.doesNotMatch(draft.coverLetter, /I duties/i);
  const pull = draft.answers.find((answer) => /pull orders/i.test(answer.question));
  assert.match(pull?.response ?? "", /I was responsible for pulling/);
});

test("reads a job line that names the month", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Warehouse Associate, Acme — January 2023 to Present
- Pulled customer orders and staged them for shipping`,
    jobPosting: `Picker
Requirements
- Warehouse experience
- Pick orders`,
  });

  assert.match(draft.coverLetter, /From January 2023 to Present I worked as a Warehouse Associate at Acme/);
  assert.doesNotMatch(draft.coverLetter, /I warehouse/i);
});

test("reads a job line with the dates in parentheses", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Barista, Northline Coffee (Jan 2022 - Mar 2024)
- Opened the shop and handled the morning rush`,
    jobPosting: `Cafe Shift Lead
Northline Coffee is hiring a shift lead.

Requirements
- Cafe experience
- Espresso`,
  });

  assert.match(draft.coverLetter, /From Jan 2022 - Mar 2024 I worked as a Barista at Northline Coffee/);
  assert.doesNotMatch(draft.coverLetter, /I barista/i);
});

test("names each job the letter is drawing from", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Warehouse Associate, Acme — 2023 to 2025
- Pulled customer orders and staged them for shipping
Barista, Northline Coffee — 2021 to 2023
- Opened the shop and handled the morning rush`,
    jobPosting: `Retail Associate
Requirements
- Warehouse experience
- Cafe experience`,
  });

  assert.match(draft.coverLetter, /Warehouse Associate at Acme/);
  assert.match(draft.coverLetter, /Barista at Northline Coffee/);
});

test("states a diploma as a resume line instead of a duty", () => {
  const resume = `Sam Lee
Experience
Warehouse Associate, Acme — 2023 to 2025
- Pulled customer orders and staged them for shipping
Education
High School Diploma, Columbus North, 2021`;
  const draft = buildApplication({
    nowYear: 2026,
    resume,
    jobPosting: `Warehouse Associate
Acme

Requirements
- High school diploma or GED
- Pick orders`,
  });

  assert.match(draft.coverLetter, /High School Diploma, Columbus North, 2021/);
  assert.doesNotMatch(draft.coverLetter, /I high school/i);
  const diploma = draft.answers.find((answer) => /diploma/i.test(answer.question));
  assert.match(diploma?.response ?? "", /My resume lists High School Diploma, Columbus North, 2021/);
  assert.ok(resume.includes("High School Diploma, Columbus North, 2021"));
});

test("the retail sample quotes the register and leaves store-closing out", () => {
  const draft = buildApplication({
    resume: retailResume,
    jobPosting: retailJob,
    nowYear: 2026,
  });

  assert.equal(draft.jobTitle, "Retail Associate");
  assert.equal(draft.employer, "Market Hall");
  assert.match(draft.coverLetter, /register/i);
  assert.match(draft.coverLetter, /Columbus, OH/);
  assert.doesNotMatch(draft.coverLetter, /cashier/i);
  assert.doesNotMatch(draft.coverLetter, /point of sale/i);
  assert.doesNotMatch(draft.coverLetter, /lead a team/i);
  assert.doesNotMatch(draft.coverLetter, /open and close/i);
  assert.ok(draft.gaps.some((gap) => /lead a team/i.test(gap.requirement)));
  assert.ok(draft.gaps.some((gap) => /open and close/i.test(gap.requirement)));
});

test("uses a register line for cashier and point of sale requirements", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Clerk, Market — 2024 to 2026
- Ran the register during the morning rush`,
    jobPosting: `Retail Associate
Requirements
- Cashier
- Point of sale`,
  });

  assert.ok(draft.related.some((item) => /cashier/i.test(item.requirement)));
  assert.ok(draft.related.some((item) => /point of sale/i.test(item.requirement)));
  assert.match(draft.coverLetter, /register/i);
  assert.doesNotMatch(draft.coverLetter, /cashier/i);
  assert.doesNotMatch(draft.coverLetter, /point of sale/i);
});

test("uses a customer line for a client requirement without renaming it", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Clerk, Market — 2024 to 2026
- Answered customer questions at the counter`,
    jobPosting: `Retail Associate
Requirements
- Client questions`,
  });

  assert.ok(draft.related.some((item) => /client/i.test(item.requirement)));
  assert.match(draft.coverLetter, /customer questions/i);
  assert.doesNotMatch(draft.coverLetter, /client/i);
});

test("uses an Excel line for a Microsoft Office requirement without renaming it", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Clerk, Market — 2024 to 2026
- Kept the daily sales log in Excel`,
    jobPosting: `Office Clerk
Requirements
- Microsoft Office`,
  });

  assert.ok(draft.related.some((item) => /microsoft office/i.test(item.requirement)));
  assert.match(draft.coverLetter, /Excel/);
  assert.doesNotMatch(draft.coverLetter, /Microsoft Office/);
});

test("does not treat Word as Microsoft Office", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Clerk, Market — 2024 to 2026
- Wrote the weekly notes in Word`,
    jobPosting: `Office Clerk
Requirements
- Microsoft Office`,
  });

  assert.ok(draft.gaps.some((gap) => /microsoft office/i.test(gap.requirement)));
  assert.doesNotMatch(draft.coverLetter, /Microsoft Office/);
});

test("leaves a seeking line and a references line out of the letter", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Summary
Seeking a warehouse position with room to grow
References available upon request
Experience
Warehouse Associate, Acme — 2023 to 2025
- Pulled customer orders and staged them for shipping`,
    jobPosting: `Picker
Requirements
- Warehouse experience
- Pick orders`,
  });

  assert.doesNotMatch(draft.coverLetter, /seeking/i);
  assert.doesNotMatch(draft.coverLetter, /references/i);
  assert.equal(
    draft.sources.some((line) => /seeking|references/i.test(line)),
    false,
  );
  assert.match(draft.coverLetter, /pulled customer orders/i);
});

test("lists a dated certificate instead of turning it into a duty", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Barista, Northline Coffee — 2022 to 2024
- Opened the shop and handled the morning rush
Certifications
Food safety card, ServSafe, 2024`,
    jobPosting: `Cafe Shift Lead
Northline Coffee is hiring.

Requirements
- Food safety card
- Espresso`,
  });

  assert.match(draft.coverLetter, /Food safety card, ServSafe, 2024/);
  assert.doesNotMatch(draft.coverLetter, /I food safety/i);
});

test("keeps a credit-card duty as a duty", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Sam Lee
Experience
Clerk, Market — 2024 to 2026
- Handled credit card payments at the register`,
    jobPosting: `Retail Associate
Requirements
- Credit card payments`,
  });

  assert.match(draft.coverLetter, /I handled credit card payments/i);
  assert.doesNotMatch(draft.coverLetter, /lists .*credit card/i);
});

test("puts a phone and email from the resume under the name", () => {
  const draft = buildApplication({
    nowYear: 2026,
    resume: `Jordan Hale
Columbus, OH
614-555-0199
jordan.hale@example.com

Experience
Warehouse Associate, Northline Distribution — 2023 to 2025
- Pulled customer orders and staged them for shipping`,
    jobPosting: `Warehouse Order Picker
Staples

Requirements
- Warehouse experience
- Pull orders`,
  });

  assert.match(
    draft.coverLetter,
    /Thank you,\nJordan Hale\nColumbus, OH\n614-555-0199\njordan\.hale@example\.com/,
  );
  assert.doesNotMatch(draft.coverLetter, /I jordan/i);
  assert.doesNotMatch(draft.coverLetter, /I columbus/i);
  assert.doesNotMatch(draft.coverLetter, /I 614/i);
});

test("rejects an empty resume", () => {
  assert.throws(
    () => buildApplication({ resume: "Hi", jobPosting: sampleJob, nowYear: 2026 }),
    /Paste more of the resume/,
  );
});
