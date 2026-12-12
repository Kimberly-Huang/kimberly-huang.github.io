import { type Show, download, bars, escapeText as esc } from "./workspace";
const sites = ["North ridge", "East field", "South bank", "West hill"];
export function documents(show: Show) {
  let values = [38, 26, 44, 32],
    title = "September service review",
    audience = "Operations",
    note = "",
    draft = 0;
  const total = () => values.reduce((a, b) => a + b, 0);
  const peak = () => sites[values.indexOf(Math.max(...values))];
  function sources() {
    const form = show(
      0,
      `<h3>Prepare the brief</h3><p>Create an editable two-slide update from a field team’s service log.</p>
    <label>Report title<input required maxlength="45" pattern=".*\\S.*" value="${esc(title)}" name="title"></label>
    <label>Audience<select name="audience"><option>Operations</option><option>Leadership</option></select></label>
    <label>Action note (optional)<input maxlength="90" name="note" value="${esc(note)}" placeholder="Review staffing for the next service cycle"></label>`,
      `<div class="panelhead">service_log.csv <small>4 rows</small></div>
    <p>Edit the completed visits below or use the sample values.</p>
    ${sites.map((site, i) => `<label class="rowfield">${site}<input type="number" required min="1" max="500" name="site${i}" value="${values[i]}"></label>`).join("")}
    <div class="panelhead">Total visits <strong data-total>${total()}</strong></div>`,
      "Generate draft →",
      (data) => {
        title = String(data.get("title")).trim();
        audience = String(data.get("audience"));
        note = String(data.get("note")).trim();
        values = sites.map((_, i) => Number(data.get("site" + i)));
        draft = total() + 12;
        review();
      },
    );
    form.querySelector("select")!.value = audience;
    form.oninput = () => {
      form.querySelector("[data-total]")!.textContent = String(
        [
          ...form.querySelectorAll<HTMLInputElement>("input[type=number]"),
        ].reduce((n, x) => n + (x.valueAsNumber || 0), 0),
      );
    };
  }
  const summary = () =>
    audience === "Leadership"
      ? `${peak()} accounted for ${Math.round((Math.max(...values) * 100) / total())}% of completed visits.`
      : `${peak()} recorded the most visits (${Math.max(...values)}). Review the site breakdown before scheduling the next cycle.`;
  const action = () =>
    note || "Review staffing with site leads before the next service cycle.";
  function review() {
    const form = show(
      1,
      `<h3>Check the draft</h3><p>This sample deliberately includes a stale total. Compare it with the four source rows before approving the chart.</p>
    <label>Draft total<input name="draft" type="number" min="1" max="2500" required value="${draft}"></label>
    <p class="notice" data-check aria-live="polite"></p><button type="button" data-fix>Use source total</button>
    <label>Next action<input required pattern=".*\\S.*" maxlength="90" name="action" value="${esc(action())}"></label>`,
      `<div class="panelhead">${esc(title)}<small>Draft</small></div>
    <strong class="stat" data-preview>${draft}</strong><p>completed visits · ${audience}</p>
    ${bars(sites, values)}<p>${summary()}</p>`,
      "Approve & preview →",
      (data) => {
        if (Number(data.get("draft")) !== total()) return;
        draft = total();
        note = String(data.get("action")).trim();
        preview();
      },
      sources,
    );
    const input = form.querySelector<HTMLInputElement>('[name="draft"]')!;
    const check = () => {
      const ok = input.valueAsNumber === total();
      form.querySelector("[data-preview]")!.textContent = input.value || "—";
      form.querySelector("[data-check]")!.textContent = ok
        ? "Matched · All four rows reconcile."
        : `Source total: ${total()}. Resolve the mismatch to continue.`;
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
      `<h3>Ready for handoff</h3><p>The deck includes editable text, a PowerPoint chart and its underlying worksheet.</p>
    <div class="notice">✓ Total matches source<br>✓ Four sites included<br>✓ ${audience} brief</div>
    <p>Source: service_log.csv · Synthetic records</p>`,
      `<div class="slidecard"><small>01 / SUMMARY</small><h3>${esc(title)}</h3><strong class="stat">${total()} visits</strong><p>${summary()}</p></div><div class="slidecard"><small>02 / BY SITE</small>${bars(sites, values)}<p>${esc(note)}</p></div>`,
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
