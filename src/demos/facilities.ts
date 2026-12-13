import { type Show, download, escapeText as esc } from "./workspace";

const reports = [
  [
    "Cafeteria · Water",
    "Water drips from the ceiling by the windows when it rains.",
    "C-01 · East wing",
    "Two water complaints on the next block after rain.",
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
    task = item[5];
  const history: string[] = [];
  let visits = 0;
  const ticket = () =>
    `<div class="panelhead">Maple School <small>WO-2048</small></div><p>${item[0]} · ${item[2]}</p><blockquote><b>Student observation</b><br>${esc(observation)}</blockquote>`;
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
      `<h3>Student reports</h3><p>Choose a report. The room directory and issue category determine the suggested team.</p>
        ${reports.map((r, i) => `<button type="button" class="queue" data-index="${i}" aria-pressed="${item === r}"><b>${r[0]}</b><span>${esc(observations[i])}</span><span class="route">Suggested team: ${r[6]}</span></button>`).join("")}`,
      `<div class="panelhead">Suggested work order <small>Maple School</small></div>
      <div data-match aria-live="polite"></div>
      <details><summary>Edit observation only</summary>
      <p>Edits travel with the order. They don’t change the category or team.</p><label>Observation<textarea required minlength="8" maxlength="240" name="report">${esc(observation)}</textarea></label></details>`,
      "Check records →",
      (data) => {
        observation = String(data.get("report")).trim();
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
          task = item[5];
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
    const attached = () =>
      `${Number(prior) + Number(nearby)} of 2 records attached.${nearby ? " The 311 report is off site, so it can’t confirm the cause." : ""}`;
    const brief = () => `<dl class="record-list">
      <dt>Confirmed location</dt><dd>Room directory · ${item[2]}</dd>
      <dt>Context for the crew</dt>
      ${prior ? `<dd>Service log: ${item[4]}</dd>` : ""}
      ${nearby ? `<dd>311: ${item[3]}</dd>` : ""}
      ${!prior && !nearby ? "<dd>Only the student’s observation will be sent.</dd>" : ""}
      </dl><div class="notice">Cause unknown · Request an inspection.</div>`;
    const form = show(
      1,
      `<h3>Choose supporting records</h3><p>You’re the facilities coordinator. Attach useful context to the student’s account. Leave out unrelated records.</p>
      <label class="check"><input type="checkbox" name="prior" ${prior ? "checked" : ""}><span>Service log · Same school<small>${item[4]}</small></span></label>
      <label class="check"><input type="checkbox" name="nearby" ${nearby ? "checked" : ""}><span>City helpline (311) · Off site<small>${item[3]}</small></span></label><output class="live-result" data-count>${attached()}</output>`,
      ticket() + `<div data-brief>${brief()}</div>`,
      "Draft work order →",
      approve,
      report,
    );
    form.onchange = () => {
      const data = new FormData(form);
      prior = data.has("prior");
      nearby = data.has("nearby");
      form.querySelector("[data-brief]")!.innerHTML = brief();
      form.querySelector("[data-count]")!.textContent = attached();
    };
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
        `<p><b>Attached context</b></p><p>${evidence() || "Student report only."}</p><div class="notice">${history.length ? "The student still sees the problem. Revise the request or assign another team." : "Pending human approval · No cause assigned"}</div><div data-crew aria-live="polite"></div>`,
      "Simulate visit →",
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
    const syncOrder = () => {
      team = form.querySelector<HTMLSelectElement>("[name=team]")!.value;
      priority =
        form.querySelector<HTMLSelectElement>("[name=priority]")!.value;
      task = field.value;
      field.setCustomValidity(task.trim() ? "" : "Add an inspection request.");
      form.querySelector("[data-crew]")!.innerHTML =
        `<b>${esc(team)} · ${esc(priority)}</b><p>${esc(task)}</p>`;
    };
    form.oninput = syncOrder;
    syncOrder();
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
