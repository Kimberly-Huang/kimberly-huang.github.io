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
  function report() {
    const form = show(
      0,
      `<h3>Student intake</h3><p>Choose a location and edit the student’s account. Keep the observation separate from a possible cause.</p>
      <label>Incoming report<select name="place">${reports.map((r) => `<option>${r[0]}</option>`).join("")}</select></label>
      <label>What did you notice?<textarea required minlength="8" maxlength="240" name="report">${esc(observation)}</textarea></label>`,
      `<div class="panelhead">Maple School <small>Intake queue</small></div>${reports.map((r) => `<div class="queue" data-selected="${item === r}"><b>${r[0]}</b><p>${esc(item === r ? observation : r[1])}</p></div>`).join("")}`,
      "Match records →",
      (data) => {
        observation = String(data.get("report")).trim();
        task = item[5];
        review();
      },
    );
    const select = form.querySelector("select")!,
      field = form.querySelector("textarea")!;
    select.value = item[0];
    select.onchange = () => {
      item = reports[select.selectedIndex];
      team = item[6];
      prior = true;
      nearby = false;
      field.value = item[1];
      field.setCustomValidity("");
      form.querySelectorAll<HTMLElement>(".queue").forEach((row, i) => {
        row.dataset.selected = String(i === select.selectedIndex);
        row.querySelector("p")!.textContent = reports[i][1];
      });
    };
    field.oninput = () => {
      field.setCustomValidity(
        field.value.trim().length < 8 ? "Add a short observation." : "",
      );
      form.querySelector('.queue[data-selected="true"] p')!.textContent =
        field.value;
    };
  }
  function review() {
    show(
      1,
      `<h3>Choose supporting records</h3><p>Match by location. Include only the context you would send to the crew.</p>
      <label class="check"><input type="checkbox" name="prior" ${prior ? "checked" : ""}><span>Service log · Same school<small>${item[4]}</small></span></label>
      <label class="check"><input type="checkbox" name="nearby" ${nearby ? "checked" : ""}><span>311 · Nearby only<small>${item[3]}</small></span></label>`,
      ticket() +
        `<p><b>Direct report</b> · Student observation</p><p><b>Matched</b> · Room directory, ${item[2]}</p><div class="notice">Cause unknown. Neither record confirms what happened here. Request an inspection.</div>`,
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
        `<p><b>Attached context</b></p><p>${evidence() || "Student report only."}</p><div class="notice">${history.length ? "Reopened by reporter. Update the request or route to a different team." : "Pending human approval · No cause assigned"}</div>`,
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
        ? `<h3>Closed by reporter</h3><p>The student confirmed the issue is resolved. The log retains every visit and routing decision.</p>`
        : `<h3>Check with the student</h3><p>In this simulation, the crew marked the visit complete. Has the original problem stopped?</p>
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
