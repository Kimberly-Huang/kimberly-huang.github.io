export const stories = [
  {
    slug: "ai-document-platform",
    company: "Deutsche Windtechnik",
    category: "Enterprise AI",
    title: "Document Studio",
    problem: "Staff needed a deck or letter they could keep editing. A chat response still left them copying numbers, fixing layouts and rebuilding charts.",
    contribution: "I built an internal tool that drafts content with AI, checks it against source files and renders it in approved Office templates.",
    result: "I shipped four workflows for an internal pilot, backed by 78 automated tests.",
    role: "AI & Data Engineer Intern · Jun–Sep 2026",
    decisions: [
      ["Why start with the file?", "A colleague updating a chart next week needs the underlying values, not an image of the chart. I used the model to plan the content and kept the spreadsheet values and chart construction in code. The output stays editable in PowerPoint."],
      ["What changed after feedback?", "The first workshop deck put two photos on each slide in chronological order. A stakeholder’s example showed what was missing: readers needed to jump to a particular day. I added day grouping, a linked contents page and a preview where the organizer can correct the groups before export."],
      ["What did I leave out?", "I considered asking organizers for both a date range and the number of workshop days. Instead, I kept the date range and let them review the proposed grouping. It gave the user a chance to catch a misplaced photo without answering a redundant question."]
    ],
    evidence: "The four outputs were presentations, approval documents, letters and workshop photo decks. The tests covered source extraction, chart values, layout, Word formatting, photo grouping and access controls.",
    next: "I’d compare time to an accepted file against the existing template process, then review corrections separately for factual errors and formatting issues.",
    invitation: "Build a report",
    card: "Wind farm teams needed charts they could update. I built an AI editor that checks the numbers and creates editable Office files.",
    purpose: "Wind farm teams needed slides they could update without rebuilding charts by hand.",
    ownership: "I built an AI editor that checks draft figures against service logs and exports PowerPoint slides with editable charts.",
    outcome: "Internal pilot · 4 document workflows · 78 automated tests",
    demo: "Create a service report",
    simulation: "Fictional log · Template draft",
    note: "Reconstructed with fictional service logs. Drafts use local templates, not the internal AI service."
  },
  {
    slug: "student-signal-copilot",
    company: "NYC Tech Week",
    category: "Team prototype",
    title: "Signal Copilot",
    problem: "A student can report a leak without knowing what caused it. Facilities staff need a useful work order without an invented diagnosis.",
    contribution: "On a team of three, I helped build the path from a student report to a draft work order, including evidence labels and follow-up with the reporter.",
    result: "Our working prototype placed third overall at The City Hacks The State.",
    role: "with Rosemary Li and Nuo Chen · Jun 2026",
    decisions: [
      ["What can the system actually know?", "We matched a report to building records and brought in NYC school, violation and 311 data. A nearby incident is context, not proof of a cause. I worked on showing the basis for individual claims so an operator could question them before acting."],
      ["Where was a stronger model useful?", "We used fast models for specialist tasks and reserved a stronger model for combining evidence across sources. Rules handled steps that didn’t require interpretation. The operator could inspect the supervisor’s routing across seven specialists."],
      ["Who gets to close the ticket?", "The copilot drafted a recommendation. A person decided what to do. We also gave the original reporter a way to say the problem was still happening and reopen the case. A closed ticket alone can’t tell you whether the leak stopped."]
    ],
    evidence: "We demonstrated a dashboard, a trace of agent decisions and a working feedback loop. The asset connection was read-only, so the prototype kept changes in memory. Its original “Verified” label meant directly reported, not independently confirmed.",
    next: "I’d compare drafts with and without claim labels, tracking unsupported diagnoses that reviewers accept, review time and cost per usable draft.",
    invitation: "Review a ticket",
    card: "I helped build a repair workflow where school staff can check each claim and students can reopen a ticket if the leak persists.",
    purpose: "School staff need to act on a student’s report without guessing what caused the problem.",
    ownership: "In a team of three, I helped build the evidence labels, work order drafts and follow-up that lets students reopen a ticket.",
    outcome: "Team result · 3rd place at The City Hacks The State",
    demo: "Handle a school repair",
    simulation: "Fictional school · Local rules",
    note: "Fictional school and service history. Local matching and draft rules stand in for the live agents. Nothing is dispatched."
  },
  {
    slug: "jbs-conversion-strategy",
    company: "JBS Swift",
    category: "Columbia capstone",
    title: "Customer Activation Lab",
    problem: "A retailer had more than 2.5 million store-only customers. The CRM team needed a way to prioritize outreach and find out whether an offer changed behavior.",
    contribution: "I helped build and validate a five-factor score, checked the metric definitions and turned our team’s findings into an interactive decision dashboard.",
    result: "The highest-priority segment converted at 6.41× the base rate the following month. We proposed a randomized pilot.",
    role: "Analytics & dashboard · Jun–Aug 2026",
    decisions: [
      ["Why a transparent score?", "The CRM team needed to refresh the ranking and explain why a group was selected. We used five weighted factors. I checked the scoring parameters and how rankings changed when the weights moved. A stable overall ranking can still hide changes in who makes the contact list."],
      ["How did the analysis become a product?", "I organized the dashboard around the decisions managers had to make: who to contact, what to offer and how to test it. I built filters and linked recommendations to their supporting charts so a reader could inspect the evidence behind a number."],
      ["Why separate the two pilots?", "The data couldn’t reliably link individual customers to a specific store. We kept the customer outreach test separate from the store rollout proposal. Combining the two would have implied a connection we couldn’t verify."]
    ],
    evidence: "We scored customers using one month’s information and checked purchases the next month. All eight pre-set checks passed. The 6.41× ratio describes the highest-priority segment, not the effect of a campaign or the entire proposed pilot.",
    next: "We recommended a 91,075-customer pilot across two priority groups. Randomly withholding the offer from part of that audience would let us estimate additional purchases while monitoring margin and complaints.",
    invitation: "Test an offer",
    card: "Would these shoppers buy online anyway? I built a dashboard to help a retail team choose an audience and design a discount test.",
    purpose: "Which store customers are likely to buy online for the first time, and is a discount worth it?",
    ownership: "I helped validate our team’s five-factor ranking and built the dashboard that turned it into an outreach plan.",
    outcome: "The top group bought online at 6.41× the average rate in historical data. The pilot was proposed, not run.",
    demo: "Test a first-order discount",
    simulation: "Simulated retail data",
    note: "Synthetic customer history and illustrative weights. Simulated outcomes are separate from the capstone findings."
  }
] as const;
export type Story = typeof stories[number];
