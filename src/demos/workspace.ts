import { documents } from "./documents";
import { facilities } from "./facilities";
import { activation } from "./activation";

export function escapeText(value: unknown) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
export function download(
  name: string,
  contents: BlobPart,
  type = "text/plain",
) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([contents], { type }));
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export function bars(labels: string[], values: number[], suffix = "") {
  const max = Math.max(1, ...values);
  return labels
    .map(
      (label, i) =>
        `<div class="metric"><span>${escapeText(label)}</span><b>${values[i]}${suffix}</b><i style="width:${(100 * values[i]) / max}%"></i></div>`,
    )
    .join("");
}
export type Show = (
  step: number,
  left: string,
  right: string,
  action: string,
  submit: (form: FormData) => void,
  back?: () => void,
) => HTMLFormElement;
export function mount(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>(".stage")!;
  const key = root.dataset.project;
  const [labels, start] =
    key === "ai-document-platform"
      ? ([["Sources", "Review", "Export"], documents] as const)
      : key === "student-signal-copilot"
        ? ([
            ["Report", "Evidence", "Approval", "Follow-up"],
            facilities,
          ] as const)
        : ([
            ["Audience", "Validation", "Pilot", "Results"],
            activation,
          ] as const);
  let first = true;
  const show: Show = (step, left, right, action, submit, back) => {
    stage.innerHTML = `<ol class="steps">${labels.map((label, i) => `<li ${i === step ? 'aria-current="step"' : ""} class="${i < step ? "done" : ""}"><span>${i < step ? "✓" : i + 1}</span>${label}</li>`).join("")}</ol>
      <form><div class="panes"><div class="controls">${left}</div><div class="preview">${right}</div></div>
      <div class="commands">${back ? '<button type="button" data-back>← Back</button>' : ""}<span role="status"></span>${action ? '<button class="primary" type="submit">' + action + "</button>" : ""}</div></form>`;
    const form = stage.querySelector("form")!;
    if (step === 0) {
      const button = document.createElement("button");
      button.className = "peek";
      button.type = "button";
      const label =
        key === "ai-document-platform"
          ? "Slides ↓"
          : key === "student-signal-copilot"
            ? "Order ↓"
            : "Scores ↓";
      button.textContent = label;
      const preview = form.querySelector<HTMLElement>(".preview")!;
      const controls = form.querySelector<HTMLElement>(".controls")!;
      button.onclick = () => {
        const target = button.textContent === label ? preview : controls;
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
        button.textContent = target === preview ? "Inputs ↑" : label;
      };
      form.querySelector(".commands")!.prepend(button);
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      submit(new FormData(form));
    };
    if (back)
      form.querySelector<HTMLButtonElement>("[data-back]")!.onclick = back;
    if (!first) {
      const heading = form.querySelector("h3");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      if (
        root.getBoundingClientRect().top < 68 ||
        root.getBoundingClientRect().top > innerHeight * 0.23
      )
        root.scrollIntoView({ behavior: "instant" });
    }
    first = false;
    return form;
  };
  root.querySelector<HTMLButtonElement>("[data-reset]")!.onclick = () =>
    start(show);
  start(show);
}
