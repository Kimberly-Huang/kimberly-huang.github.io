import { type Show, download, bars, escapeText as esc } from "./workspace";
const sites = ["North ridge", "East field", "South bank", "West hill"];
export function documents(show: Show) {
  let values = [38, 26, 44, 32],
    title = "September service review",
    audience = "Operations",
    note = "",
    draft = 152;
  const defaultAction =
    "Review staffing with site leads before the next service cycle.";
  const total = () => values.reduce((a, b) => a + b, 0);
  function summarize(rows: number[], audience: string) {
    const max = Math.max(...rows);
    const count = rows.filter((v) => v === max).length;
    if (count > 1)
      return `${count} sites tied for the most visits at ${max} each.`;
    const peak = sites[rows.indexOf(max)];
    return audience === "Leadership"
      ? `${peak} accounted for ${Math.round((max * 100) / rows.reduce((a, b) => a + b))}% of completed visits.`
      : `${peak} had the most visits (${max}). Review that site’s workload.`;
  }
  const summary = () => summarize(values, audience);
  const chart = (rows: number[]) =>
    sites
      .map(
        (site, i) =>
          `<div><b>${rows[i]}</b><i style="height:${Math.round((76 * rows[i]) / Math.max(...rows))}px"></i><span>${site}</span></div>`,
      )
      .join("");
  function sources() {
    const form = show(
      0,
      `<h3>September service log</h3><p>Update a site or switch readers. Check the summary and chart before reusing last month’s slides.</p>
      ${sites.map((site, i) => `<label class="rowfield">${site}<input type="number" required min="1" max="500" name="site${i}" value="${values[i]}"></label>`).join("")}
      <output class="live-result" data-live></output><label>Audience<select name="audience"><option>Operations</option><option>Leadership</option></select></label>
      <details><summary>Report title &amp; next action</summary>
      <label>Report title<input required maxlength="45" pattern=".*\\S.*" value="${esc(title)}" name="title"></label>
      <label>Action note (optional)<input maxlength="90" name="note" value="${esc(note)}" placeholder="Review staffing for the next service cycle"></label></details>`,
      `<div class="panelhead">Source preview <small>service_log.csv</small></div>
      <div class="slidecard"><small>01 / SUMMARY</small><h3 data-title></h3><strong class="stat" data-total></strong><p data-summary></p></div>
      <div class="slidecard"><small>02 / VISITS BY SITE</small><div class="report-chart"></div><p data-action></p></div>`,
      "Review draft →",
      (data) => {
        const rows = sites.map((_, i) => Number(data.get("site" + i)));
        title = String(data.get("title")).trim();
        audience = String(data.get("audience"));
        note = String(data.get("note")).trim();
        values = rows;
        review();
      },
    );
    const select = form.querySelector("select")!;
    select.value = audience;
    const titleField = form.querySelector<HTMLInputElement>("[name=title]")!;
    titleField.oninvalid = () => {
      form.querySelector("details")!.open = true;
    };
    const render = () => {
      const fields = Array.from(
        form.querySelectorAll<HTMLInputElement>("input[type=number]"),
      );
      const rows = fields.map((n) => n.valueAsNumber);
      const ok = fields.every((n) => n.validity.valid);
      form.querySelector("[data-live]")!.textContent = ok
        ? `Log: ${rows.reduce((a, b) => a + b)} visits · Slide template: ${draft}`
        : "Enter 1 to 500 visits per site.";
      form.querySelector("[data-title]")!.textContent = titleField.value;
      form.querySelector("[data-total]")!.textContent = ok
        ? rows.reduce((a, b) => a + b) + " visits"
        : "—";
      form.querySelector("[data-summary]")!.textContent = ok
        ? summarize(rows, select.value)
        : "Enter 1 to 500 visits per site.";
      form.querySelector(".report-chart")!.innerHTML = ok ? chart(rows) : "";
    };
    const noteField = form.querySelector<HTMLInputElement>("[name=note]")!;
    const update = () => {
      render();
      form.querySelector("[data-action]")!.textContent =
        "Next: " + (noteField.value.trim() || defaultAction);
    };
    form.oninput = update;
    update();
  }
  const action = () => note || defaultAction;
  function review() {
    const form = show(
      1,
      `<h3>Check the draft against the log</h3><p>The original template had 152 visits from August. Match the headline to September’s log before approving it.</p>
    <label>Draft total<input name="draft" type="number" min="1" max="2500" required value="${draft}"></label>
    <p class="notice" data-check aria-live="polite"></p><button type="button" data-fix>Replace with ${total()} visits</button>
    <label>Next action<input required pattern=".*\\S.*" maxlength="90" name="action" value="${esc(action())}"></label>`,
      `<div class="panelhead">${esc(title)}<small>Draft</small></div>
    <div class="reconcile"><div>Slide headline<strong class="stat" data-preview>${draft}</strong></div><div>Service log<strong class="stat">${total()}</strong></div></div><div class="panelhead">Completed visits <small>service_log.csv</small></div>
    ${bars(sites, values)}<p>${summary()}</p>`,
      "Approve & preview →",
      (data) => {
        if (Number(data.get("draft")) !== total()) return;
        draft = total();
        note = String(data.get("action")).trim();
        preview();
      },
      () => {
        note = form.querySelector<HTMLInputElement>("[name=action]")!.value;
        if (input.validity.valid) draft = input.valueAsNumber;
        sources();
      },
    );
    const input = form.querySelector<HTMLInputElement>('[name="draft"]')!;
    const check = () => {
      const ok = input.valueAsNumber === total();
      form.querySelector("[data-preview]")!.textContent = input.value || "—";
      form
        .querySelector("[data-check]")!
        .setAttribute("data-error", String(!ok));
      const fix = form.querySelector<HTMLButtonElement>("[data-fix]")!;
      fix.disabled = ok;
      fix.textContent = ok
        ? "✓ Source total applied"
        : `Replace with ${total()} visits`;
      form.querySelector("[data-check]")!.textContent = ok
        ? "The draft matches all four source rows."
        : input.validity.valid
          ? `The draft is off by ${Math.abs(input.valueAsNumber - total())} visit${Math.abs(input.valueAsNumber - total()) === 1 ? "" : "s"}. The four sites add up to ${total()}.`
          : "Enter the total from the service log.";
      form.querySelector<HTMLButtonElement>('[type="submit"]')!.disabled = !ok;
    };
    form.querySelector<HTMLButtonElement>("[data-fix]")!.onclick = () => {
      input.value = String(total());
      check();
    };
    input.oninput = check;
    check();
  }
  function preview() {
    const form = show(
      2,
      `<h3>Your PowerPoint is ready</h3><p>Open the file in PowerPoint and choose Edit Data on the chart. The four source values travel with the slides.</p>
    <div class="notice">✓ Total matches source<br>✓ Four sites included<br>✓ ${audience} brief</div>
    <p>Source: service_log.csv · Synthetic records</p>`,
      `<div class="slidecard"><small>01 / SUMMARY</small><h3>${esc(title)}</h3><strong class="stat">${total()} visits</strong><p>${summary()}</p></div><div class="slidecard"><small>02 / BY SITE</small><div class="report-chart">${chart(values)}</div><p>Next: ${esc(note)}</p></div>`,
      "Download PowerPoint ↓",
      async () => {
        const button =
            form.querySelector<HTMLButtonElement>('[type="submit"]')!,
          status = form.querySelector('[role="status"]')!;
        button.disabled = true;
        status.textContent = "Preparing file…";
        try {
          const { default: Pptx } = await import("pptxgenjs");
          if (!form.isConnected) return;
          const ppt = new Pptx();
          ppt.layout = "LAYOUT_WIDE";
          ppt.author = "Kimberly Huang";
          ppt.title = title;
          const common = {
            fontFace: "Aptos",
            margin: 0,
            color: "142E43",
            fit: "shrink" as const,
          };
          const cover = ppt.addSlide();
          cover.background = { color: "EAF2F9" };
          cover.addText(
            "FIELD SERVICES    /    " +
              audience.toUpperCase() +
              "    /    SIMULATED DATA",
            {
              ...common,
              x: 0.85,
              y: 0.65,
              w: 11.5,
              h: 0.4,
              fontSize: 15,
              bold: true,
            },
          );
          cover.addText(title, {
            ...common,
            x: 0.85,
            y: 1.6,
            w: 11.5,
            h: 1.1,
            fontSize: 40,
            bold: true,
          });
          cover.addText(total() + " completed visits", {
            ...common,
            x: 0.85,
            y: 3.1,
            w: 11.5,
            h: 1.1,
            fontSize: 48,
            color: "225E9D",
          });
          cover.addText(summary(), {
            ...common,
            x: 0.85,
            y: 4.8,
            w: 11.3,
            h: 1.4,
            fontSize: 23,
          });
          const slide = ppt.addSlide();
          slide.addText("Completed visits by site", {
            ...common,
            x: 0.8,
            y: 0.5,
            w: 11,
            h: 0.6,
            fontSize: 30,
            bold: true,
          });
          slide.addChart(
            ppt.ChartType.bar,
            [{ name: "Service visits", labels: sites, values }],
            {
              x: 0.7,
              y: 1.42,
              w: 11.9,
              h: 3.95,
              barDir: "col",
              chartColors: ["246490"],
              showValue: true,
              showLegend: false,
              catAxisLabelFontSize: 14,
              valAxisMinVal: 0,
            },
          );
          slide.addText("Next: " + note, {
            ...common,
            x: 0.85,
            y: 5.62,
            w: 11.5,
            h: 0.85,
            fontSize: 19,
          });
          slide.addText(
            "Source: service_log.csv   /   Synthetic data   /   Kimberly Huang",
            { ...common, x: 0.85, y: 6.85, w: 11, h: 0.3, fontSize: 12 },
          );
          const bytes = (await ppt.write({
            outputType: "arraybuffer",
            compression: true,
          })) as ArrayBuffer;
          if (!form.isConnected) return;
          download(
            "Service-review.pptx",
            bytes,
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          );
          status.textContent = "PowerPoint prepared.";
        } catch {
          status.textContent = "Couldn’t create the file. Please retry.";
        } finally {
          button.disabled = false;
        }
      },
      review,
    );
  }
  sources();
}
