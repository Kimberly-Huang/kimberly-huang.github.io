import { type Show, download, escapeText as esc } from "./workspace";

const reports = [
  [
    "Cafeteria · Water",
    "Water drips from the ceiling by the windows when it rains.",
    "C-01 · East wing",
    "Two water complaints nearby after rain.",
    "Window seals checked last term.",
    "Inspect the ceiling and window area during rainfall.",
    "Building services",
  ],
  [
    "Room 204 · Heating",
    "The room feels cold every morning, even with the windows shut.",
    "R-204 · North wing",
    "Heating complaint from a different building.",
    "Thermostat replaced in room 205 last week.",
    "Measure the room temperature during the morning class.",
    "HVAC team",
  ],
  [
    "Library · Lighting",
    "The lights above the reading tables flicker in the afternoon.",
    "L-12 · West wing",
    "Street lighting issue across the block.",
    "Reading area lights serviced last month.",
    "Check the reading area lights during the afternoon.",
    "Electrical team",
  ],
];
export function facilities(show: Show) {
  let item = reports[0],
    observation = item[1],
    prior = true,
    nearby = false,
    team = item[6],
    priority = "Routine",
    task = "";
  const history: string[] = [];
  let visits = 0;
  const ticket = () =>
    `<div class="panelhead">Maple School <small>WO-2048</small></div><p>${item[0]} · ${item[2]}</p><blockquote>${esc(observation)}</blockquote>`;
  const evidence = () =>
    [
      prior ? "Service log: " + item[4] : "",
      nearby ? "311 context: " + item[3] : "",
    ]
      .filter(Boolean)
      .join(" ");
  const observations = reports.map((r) => r[1]);
  function report() {
    const form = show(
      0,
      `<h3>Student reports</h3><p>Choose a report to see what the school can verify.</p>
        ${reports.map((r, i) => `<button type="button" class="queue" data-index="${i}" aria-pressed="${item === r}"><b>${r[0]}</b><span>${esc(observations[i])}</span><span class="route">Suggested team: ${r[6]}</span></button>`).join("")}`,
      `<div class="panelhead">Suggested work order <small>Maple School</small></div>
      <div data-match></div>
      <details><summary>Edit student report</summary>
      <label>Observation<textarea required minlength="8" maxlength="240" name="report">${esc(observation)}</textarea></label></details>`,
      "Check supporting records →",
      (data) => {
        observation = String(data.get("report")).trim();
        task = item[5];
        review();
      },
    );
    const field = form.querySelector("textarea")!;
    const queue = form.querySelectorAll<HTMLButtonElement>(".queue");
    const render = () => {
      form.querySelector("[data-match]")!.innerHTML = `<dl class="record-list">
        <dt>Room directory</dt><dd>${item[2]}</dd>
        <dt>Suggested team</dt><dd>${item[6]}</dd>
        <dt>Inspection request</dt><dd>${item[5]}</dd>
      </dl><p class="notice">Cause unconfirmed. A student can describe the problem without diagnosing it.</p>`;
    };
    field.oninvalid = () => {
      form.querySelector("details")!.open = true;
    };
    const sync = () => {
      const i = reports.indexOf(item);
      observations[i] = field.value;
      queue[i].querySelector("span")!.textContent = field.value;
      field.setCustomValidity(
        field.value.trim().length < 8 ? "Add a short observation." : "",
      );
    };
    queue.forEach(
      (button, i) =>
        (button.onclick = () => {
          if (item === reports[i]) return;
          item = reports[i];
          team = item[6];
          priority = "Routine";
          prior = true;
          nearby = false;
          field.value = observations[i];
          queue.forEach((row) =>
            row.setAttribute("aria-pressed", String(row === button)),
          );
          sync();
          render();
        }),
    );
    field.oninput = sync;
    render();
  }
  function review() {
    show(
      1,
      `<h3>Choose supporting records</h3><p>As the facilities coordinator, choose which records belong in the order. A nearby complaint may be unrelated.</p>
      <label class="check"><input type="checkbox" name="prior" ${prior ? "checked" : ""}><span>Service log · Same school<small>${item[4]}</small></span></label>
      <label class="check"><input type="checkbox" name="nearby" ${nearby ? "checked" : ""}><span>City helpline (311) · Nearby<small>${item[3]}</small></span></label>`,
      ticket() +
        `<p><b>Direct report</b> · Student observation</p><p><b>Matched</b> · Room directory, ${item[2]}</p><div class="notice">Request an inspection. The cause is still unknown.</div>`,
      "Draft work order →",
      (data) => {
        prior = data.has("prior");
        nearby = data.has("nearby");
        approve();
      },
      report,
    );
  }
  function approve() {
    const form = show(
      2,
      `<h3>${history.length ? "Revise" : "Review"} the order</h3>
      <label>Assign to<select name="team">${reports.map((r) => `<option>${r[6]}</option>`).join("")}</select></label>
      <label>Priority<select name="priority"><option>Routine</option><option>Same day</option></select></label>
      <label>Inspection request<textarea maxlength="240" required name="task">${esc(task)}</textarea></label>
      <label class="check"><input type="checkbox" required>I approve this simulated work order.</label>`,
      ticket() +
        `<p><b>Attached context</b></p><p>${evidence() || "Student report only."}</p><div class="notice">${history.length ? "The student still sees the problem. Revise the request or assign another team." : "Pending human approval · No cause assigned"}</div>`,
      "Approve & simulate visit →",
      (data) => {
        team = String(data.get("team"));
        priority = String(data.get("priority"));
        task = String(data.get("task")).trim();
        history.push(`Visit ${++visits} · ${team} / ${priority}: ${task}`);
        follow();
      },
      history.length ? undefined : review,
    );
    form.querySelector<HTMLSelectElement>("[name=team]")!.value = team;
    form.querySelector<HTMLSelectElement>("[name=priority]")!.value = priority;
    const field = form.querySelector("textarea")!;
    field.oninput = () =>
      field.setCustomValidity(
        field.value.trim() ? "" : "Add an inspection request.",
      );
  }
  function follow(closed = false) {
    const form = show(
      3,
      closed
        ? `<h3>Resolved after ${visits} ${visits === 1 ? "visit" : "visits"}</h3><p>The student confirmed the fix. The case log includes the original observation, selected records and every visit.</p>`
        : `<h3>Did the visit fix the problem?</h3><p>The crew marked the visit complete. Reply as the student. A “no” reopens the order for another visit.</p>
      <label class="check"><input type="radio" name="status" value="yes" required>Yes, it’s fixed</label>
      <label class="check"><input type="radio" name="status" value="no">No, it’s still happening</label>`,
      ticket() +
        `<div class="panelhead">Activity <small>${closed ? "Closed" : "Awaiting reply"}</small></div>${history.map((h) => `<p>${esc(h)}</p>`).join("")}`,
      closed ? "Download case log ↓" : "Record reply →",
      (data) => {
        if (closed) {
          download(
            "WO-2048.txt",
            [
              "Simulated case WO-2048 · Maple School",
              item[0],
              item[2],
              observation,
              evidence(),
              ...history,
            ].join("\n"),
          );
          form.querySelector("[role=status]")!.textContent = "Log prepared.";
        } else if (data.get("status") === "no") {
          history.push("Reporter: Still happening · Reopened");
          approve();
        } else {
          history.push("Reporter: Resolved · Closed");
          follow(true);
        }
      },
    );
  }
  report();
}
