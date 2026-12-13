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
    control = 50,
    offer = 5;
  const amounts = [3, 5, 10];
  const presets = [
    { name: "Recent shoppers", values: [30, 25, 10, 25, 10] },
    { name: "Discount seekers", values: [10, 10, 5, 15, 60] },
  ];
  const rank = () => {
    const total = weights.reduce((a, b) => a + b);
    rows.forEach(
      (r) => (r.score = r.x.reduce((s, n, i) => s + n * weights[i], 0) / total),
    );
    rows.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    return rows.slice(0, size);
  };
  const original = new Set(rank().map((r) => r.id));
  function top() {
    const list = rank();
    const selected = rate(list);
    const additions = list.filter((r) => !original.has(r.id)).length;
    return `<div class="panelhead">First online orders <small>Simulated history</small></div>
    <strong class="stat">${pct(selected)}</strong><p>${Math.round(selected * size)} of the ${size.toLocaleString("en-US")} selected shoppers bought online.</p>
    <div class="compare">${bars(["All 5,000 shoppers", "Your shortlist"], [Number((base * 100).toFixed(2)), Number((selected * 100).toFixed(2))], "%")}</div>
    <p class="notice">${additions ? `${additions} shoppers weren’t in the original 1,000. ` : ""}Compare purchase rates before deciding whether to test an offer.</p>
    <details><summary>See top scores and inputs</summary><p>Cutoff: ${list[size - 1].score.toFixed(2)} / 100. Higher scores rank first.</p>${list
      .slice(0, 4)
      .map(
        (r) =>
          `<details><summary>${r.id}<span>${r.score.toFixed(2)}</span></summary>${bars(factors, r.x)}</details>`,
      )
      .join("")}</details>`;
  }
  function audience() {
    const form = show(
      0,
      `<h3>Who should get the offer?</h3><p>You have 5,000 in-store shoppers. Compare two ways to pick a shortlist using past shopping habits.</p>
      <div class="scenario">${presets.map(({ name }) => `<button type="button" aria-pressed="false">${name}</button>`).join("")}</div>
      <p class="comparison" data-strategy></p><output data-rate class="live-result"></output>
      <label>Shortlist size<select name="size"><option>500</option><option>1000</option><option>2000</option></select></label>
      <details><summary>Adjust the five scoring weights</summary><p>Each input runs from 0 to 100. We divide the weighted sum by the total weight.</p>
      ${factors.map((label, i) => `<label class="rowfield">${label}<input name="w${i}" type="number" required min="0" max="100" value="${weights[i]}"></label>`).join("")}
      </details>`,
      top(),
      "Check the ranking →",
      validate,
    );
    form.querySelector("select")!.value = String(size);
    const buttons =
      form.querySelectorAll<HTMLButtonElement>(".scenario button");
    function explain() {
      form.querySelector("[data-rate]")!.textContent =
        `Next-month purchase rate: ${pct(rate(rows.slice(0, size)))} before the pilot`;
      const index = presets.findIndex((p) =>
        p.values.every((v, i) => v === weights[i]),
      );
      buttons.forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === index)),
      );
      form.querySelector("[data-strategy]")!.textContent =
        [
          "Prioritize recent, frequent visits and online engagement.",
          "Give the most weight to a shopper’s history of using offers.",
        ][index] ??
        "Custom weights. Compare your shortlist with the full group.";
    }
    explain();
    const update = () => {
      const inputs = Array.from(form.querySelectorAll("input")),
        next = inputs.map((n) => n.valueAsNumber);
      const valid =
        inputs.every((n) => n.validity.valid) && next.some((n) => n > 0);
      form.querySelector<HTMLButtonElement>("[type=submit]")!.disabled = !valid;
      if (valid) {
        weights = next;
        size = Number(form.querySelector("select")!.value);
      } else {
        form.querySelector("[data-rate]")!.textContent =
          "Use at least one positive weight.";
        buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
      }
      form.querySelector(".preview")!.innerHTML = valid
        ? top()
        : "Use weights between 0 and 100 with at least one positive value.";
      if (valid) explain();
    };
    form.oninput = update;
    buttons.forEach(
      (button, i) =>
        (button.onclick = () => {
          form
            .querySelectorAll("input")
            .forEach(
              (input, j) => (input.value = String(presets[i].values[j])),
            );
          update();
        }),
    );
  }
  function validate() {
    const selected = rate(rows.slice(0, size));
    const bands = [0, 1, 2, 3, 4].map((i) =>
      Number((rate(rows.slice(1000 * i, 1000 * (i + 1))) * 100).toFixed(2)),
    );
    show(
      1,
      `<h3>Does the score separate likely buyers?</h3><p>We ranked shoppers using one month of data, then checked first online orders the next month.</p>
      <strong class="stat">${(selected / base).toFixed(2)}× baseline</strong>
      <p>Top ${size}: ${pct(selected)} · All shoppers: ${pct(base)}</p>
      <div class="notice">A strong ranking can still waste money if we discount orders people would place anyway. Keep a group without an offer to test this.</div>`,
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
      <label>Discount per purchase<select name="offer">${amounts.map((n) => `<option value="${n}">$${n}</option>`).join("")}</select></label>
      <label>Share receiving no discount<select name="control">${[10, 25, 50].map((n) => `<option value="${n}">${n}%</option>`).join("")}</select></label>`,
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
    const cohort = rows.slice(0, size).sort((a, b) => a.lot - b.lot);
    const money = (value: number) =>
      (value < -0.00001 ? "−$" : "$") + Math.abs(value).toFixed(2);
    const simulate = (amount: number) => {
      let a = 0,
        b = 0;
      const sample = cohort.map((r, i) => {
        const discount = i < n ? 0 : amount;
        const bought = Number(r.draw < r.p + (discount * 0.012 * r.x[4]) / 100);
        if (i < n) b += bought;
        else a += bought;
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
      const ra = a / (size - n),
        rb = b / n;
      const delta = ra * (18 - amount) - rb * 18;
      return { amount, a, b, ra, rb, delta, sample };
    };
    const scenarios = amounts.map(simulate);
    const current = () => scenarios.find((r) => r.amount === offer)!;
    const form = show(
      3,
      `<h3>Did the discount pay off?</h3><p>Compare discounts on the same shoppers. Select a row to inspect the numbers or export its data.</p>
      <div class="choices" role="group" aria-label="Discount scenarios">
        <div><span>Offer</span><span>Order rate</span><span>Margin change¹</span></div>
        ${scenarios.map(({ amount, ra, delta }) => `<button type="button" data-amount="${amount}" aria-pressed="${amount === offer}"><b>$${amount}</b><span>${pct(ra)}</span><b>${money(delta)}</b></button>`).join("")}
      </div>
      <p><small>¹ Per shopper relative to no offer (${pct(current().rb)} order rate, ${money(current().rb * 18)} margin per shopper).</small></p>
      <div data-verdict class="notice" aria-live="polite"></div>`,
      "",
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
            ...current().sample,
          ]
            .map((r) => r.join(","))
            .join("\r\n"),
          "text/csv",
        );
        form.querySelector("[role=status]")!.textContent = "CSV prepared.";
      },
      pilot,
    );
    const buttons = form.querySelectorAll<HTMLButtonElement>("[data-amount]");
    function display() {
      const { ra, rb, a, b, delta } = current();
      buttons.forEach((btn) =>
        btn.setAttribute(
          "aria-pressed",
          String(Number(btn.dataset.amount) === offer),
        ),
      );
      form.querySelector("[role=status]")!.textContent = "";
      form.querySelector("[data-verdict]")!.textContent =
        `$${offer} offer: ${delta > 0.00001 ? "Margin rose in this sample. Validate in a larger trial before expanding." : ra > rb ? "More shoppers ordered, but the extra sales didn’t cover the discount. Hold off on rollout." : "No gain in orders or margin. Hold off on rollout."}`;
      form.querySelector(".preview")!.innerHTML =
        `<div class="panelhead">$${offer} offer vs. no offer<small>Simulation</small></div>
      <strong class="stat">${money(delta)}</strong><p>Change in margin per shopper</p>
      <div class="compare">${bars([`No offer · ${b}/${n}`, `$${offer} offer · ${a}/${size - n}`], [Number((100 * rb).toFixed(2)), Number((100 * ra).toFixed(2))], "%")}</div>
      <p>At $${18 - offer} margin per discounted order, ${pct((rb * 18) / (18 - offer))} of shoppers would need to buy to match the control group.</p>
      <p>${a} orders × $${offer} = $${a * offer} in discounts. Margin per shopper: ${money(ra * (18 - offer))}.</p><small>CSV: ${size} simulated shoppers · $${offer} scenario</small>`;
    }
    buttons.forEach(
      (btn) =>
        (btn.onclick = () => {
          offer = Number(btn.dataset.amount);
          display();
        }),
    );
    display();
  }
  audience();
}
