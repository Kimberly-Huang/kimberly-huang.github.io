import { type Show, bars, download } from "./workspace";

const factors = [
  "Recency",
  "Frequency",
  "Basket value",
  "Digital engagement",
  "Offer affinity",
];
const pct = (value: number) => (value * 100).toFixed(2) + "%";
function population() {
  let seed = 734;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 5000 }, (_, i) => {
    const x = factors.map(() => Math.floor(rand() * 101));
    const p =
      0.012 +
      0.36 *
        ((x[0] * 0.34 + x[1] * 0.26 + x[2] * 0.05 + x[3] * 0.32 + x[4] * 0.03) /
          100) **
          3;
    return {
      id: "C" + (10001 + i),
      x,
      p,
      validation: Number(rand() < p),
      lot: rand(),
      draw: rand(),
      score: 0,
    };
  });
}
type Customer = ReturnType<typeof population>[number];
function rate(group: Customer[]) {
  return group.reduce((sum, row) => sum + row.validation, 0) / group.length;
}
export function activation(show: Show) {
  const rows = population(),
    base = rate(rows);
  let weights = [30, 25, 10, 25, 10],
    size = 1000,
    control = 25,
    offer = 5;
  const rank = () => {
    const total = weights.reduce((a, b) => a + b);
    rows.forEach(
      (r) => (r.score = r.x.reduce((s, n, i) => s + n * weights[i], 0) / total),
    );
    rows.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    return rows.slice(0, size);
  };
  function top() {
    const list = rank();
    return `<div class="panelhead">Contact list <small>Top ${size / 50}%</small></div>
    <strong class="stat">${size.toLocaleString("en-US")} customers</strong><p>Lowest included score: ${list[size - 1].score.toFixed(2)} / 100</p>
    <p>Inspect a customer’s five inputs:</p>${list
      .slice(0, 4)
      .map(
        (r) =>
          `<details><summary>${r.id}<span>${r.score.toFixed(2)}</span></summary>${bars(factors, r.x)}</details>`,
      )
      .join("")}`;
  }
  function audience() {
    const form = show(
      0,
      `<h3>Rank 5,000 shoppers</h3><p>Choose how much each signal matters. Inputs run from 0 to 100. Weights are normalized automatically.</p>
      ${factors.map((label, i) => `<label class="rowfield">${label}<input name="w${i}" type="number" required min="0" max="100" value="${weights[i]}"></label>`).join("")}
      <label>Contact limit<select name="size"><option>500</option><option>1000</option><option>2000</option></select></label>`,
      top(),
      "Validate ranking →",
      validate,
    );
    form.querySelector("select")!.value = String(size);
    form.oninput = () => {
      const inputs = Array.from(form.querySelectorAll("input")),
        next = inputs.map((n) => n.valueAsNumber);
      const valid =
        inputs.every((n) => n.validity.valid) && next.some((n) => n > 0);
      form.querySelector<HTMLButtonElement>("[type=submit]")!.disabled = !valid;
      if (valid) {
        weights = next;
        size = Number(form.querySelector("select")!.value);
      }
      form.querySelector(".preview")!.innerHTML = valid
        ? top()
        : "Use weights between 0 and 100 with at least one positive value.";
    };
  }
  function validate() {
    const selected = rate(rows.slice(0, size));
    const bands = [0, 1, 2, 3, 4].map((i) =>
      Number((rate(rows.slice(1000 * i, 1000 * (i + 1))) * 100).toFixed(2)),
    );
    show(
      1,
      `<h3>Check the next month</h3><p>Using a historical sample, compare online purchases after the scoring date. No offers were sent.</p>
      <strong class="stat">${(selected / base).toFixed(2)}× baseline</strong>
      <p>Top ${size}: ${pct(selected)} · All shoppers: ${pct(base)}</p>
      <div class="notice">This measures prediction. Would these shoppers have purchased anyway? Test with a control group.</div>`,
      `<div class="panelhead">Online conversion <small>1,000 per band</small></div><p>Five equally sized groups, ranked by score.</p>${bars(["Highest", "Second", "Middle", "Fourth", "Lowest"], bands, "%")}`,
      "Design the pilot →",
      pilot,
      audience,
    );
  }
  function pilot() {
    const split =
      () => `<div class="panelhead">Random assignment <small>${size} eligible</small></div>
    ${bars(["Offer", "No offer"], [(size * (100 - control)) / 100, (size * control) / 100])}
    <p>The pilot uses a fresh simulated cohort with the same profiles. Assignment and purchase draws are fixed so you can compare scenarios.</p>
    <div class="notice">Assumptions: $18 margin per order before a $${offer} discount. Each $1 of discount adds 0–1.2 percentage points to purchase probability, proportional to offer affinity.</div>`;
    const form = show(
      2,
      `<h3>Test a welcome offer</h3><p>Randomly withhold the offer from part of the audience. Compare orders and margin per eligible customer.</p>
      <label>Discount per purchase<select name="offer">${[3, 5, 10].map((n) => `<option value="${n}">$${n}</option>`).join("")}</select></label>
      <label>Control share<select name="control">${[10, 25, 50].map((n) => `<option value="${n}">${n}%</option>`).join("")}</select></label>`,
      split(),
      "Run simulation →",
      results,
      validate,
    );
    const [discount, share] = form.querySelectorAll("select");
    discount.value = String(offer);
    share.value = String(control);
    form.oninput = () => {
      offer = Number(discount.value);
      control = Number(share.value);
      form.querySelector(".preview")!.innerHTML = split();
    };
  }
  function results() {
    const n = (size * control) / 100;
    const sample = rows
      .slice(0, size)
      .sort((a, b) => a.lot - b.lot)
      .map((r, i) => {
        const discount = i < n ? 0 : offer;
        const bought = Number(r.draw < r.p + (discount * 0.012 * r.x[4]) / 100);
        return [
          r.id,
          ...r.x,
          r.score.toFixed(3),
          i < n ? "Control" : "Offer",
          discount,
          bought,
          bought * (18 - discount),
        ];
      });
    const orders = (group: (string | number)[][]) =>
      group.reduce((s, r) => s + Number(r[9]), 0);
    const a = orders(sample.slice(n)),
      b = orders(sample.slice(0, n)),
      ra = a / (size - n),
      rb = b / n;
    const delta = ra * (18 - offer) - rb * 18;
    const money = (n: number) => (n < 0 ? "−$" : "$") + Math.abs(n).toFixed(2);
    const form = show(
      3,
      `<h3>Read the experiment</h3><p>Estimated margin difference per targeted customer</p>
      <strong class="stat">${money(delta)}</strong><p>Offer: ${money(ra * (18 - offer))} · Control: ${money(rb * 18)}</p>
      <div class="notice">${delta > 0 ? "Positive in this sample. Check uncertainty and repeat before expanding." : "No margin gain in this sample. Try a smaller incentive or change the audience."} These are simulated purchases, not observed campaign results.</div>`,
      `<div class="panelhead">Purchase rate <small>$${offer} offer</small></div>
      ${bars([`Offer · ${a}/${size - n}`, `Control · ${b}/${n}`], [Number((100 * ra).toFixed(2)), Number((100 * rb).toFixed(2))], "%")}
      <p>Difference: ${((ra - rb) * 100).toFixed(2)} percentage points.</p><p>Discounts cost $${a * offer}, including orders that might have happened anyway.</p>
      <p>Export all ${size} simulated assignments, signals and outcomes for analysis.</p>`,
      "Download CSV ↓",
      () => {
        download(
          "simulated-pilot.csv",
          [
            [
              "Synthetic ID",
              ...factors,
              "Score",
              "Group",
              "Offer USD",
              "Purchased",
              "Margin USD",
            ],
            ...sample,
          ]
            .map((r) => r.join(","))
            .join("\r\n"),
          "text/csv",
        );
        form.querySelector("[role=status]")!.textContent = "CSV prepared.";
      },
      pilot,
    );
  }
  audience();
}
