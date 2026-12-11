export type CaseStudy = {
  slug: string;
  thesis: string;
  role: string;
  context: string;
  facts: { label: string; value: string }[];
  metrics: { value: string; label: string }[];
  flow: { label: string; title: string; body: string; evidence: string }[];
  sections: { eyebrow: string; title: string; body: string[] }[];
  gallery: { src: string; alt: string; label: string; caption: string }[];
  principles: string[];
  limitation: string;
  evidenceTitle?: string;
  evidenceNote?: string;
  publicNote?: string;
};

export const caseStudies: Record<string, CaseStudy> = {
  "ai-document-platform": {
    slug: "ai-document-platform",
    thesis: "Make AI-generated documents useful in the next step of someone's work: editable, on-brand and checked against the facts.",
    role: "As an AI & Data Engineer Intern at Deutsche Windtechnik, I launched the document platform across four workflows and built brand and fact checks into model drafting.",
    context: "A generated answer is only an intermediate step when the deliverable is a presentation or a Word document. The product needs to turn a request and uploaded data into files a business user can edit and use.",
    facts: [
      { label: "Role", value: "AI & Data Engineer Intern" },
      { label: "Context", value: "Deutsche Windtechnik · Internal platform" },
      { label: "Period", value: "Jun–Sep 2026" },
    ],
    metrics: [
      { value: "4", label: "document workflows" },
      { value: "78", label: "tests supporting the platform" },
      { value: "PPTX", label: "editable presentation output" },
      { value: "DOCX", label: "editable document output" },
    ],
    evidenceTitle: "Delivery scope and quality checks",
    evidenceNote: "These figures describe the platform and test coverage. They are not claims of time saved or user adoption.",
    publicNote: "Public workflow summary. The illustration is not a screenshot of the internal product; operational data, prompts and interfaces are omitted.",
    flow: [
      { label: "Request", title: "Start with the intended deliverable.", body: "The workflow begins with a business request and uploaded data, with an editable PowerPoint or Word file as the output.", evidence: "The product supports four document workflows." },
      { label: "Draft", title: "Use AI to create the draft.", body: "Model generation translates the request and its data into draft content for the selected document workflow.", evidence: "The draft is an intermediate artifact, not the final quality check." },
      { label: "Check", title: "Check brand and factual requirements.", body: "Every model draft is checked against brand and fact rules before it becomes the deliverable.", evidence: "The platform is backed by 78 tests; coverage is not a guarantee that every possible factual error is detected." },
      { label: "Deliver", title: "Keep the result editable.", body: "The output is a PowerPoint or Word file that the user can continue working on.", evidence: "Editability is part of the product requirement, not a screenshot export." },
    ],
    sections: [
      { eyebrow: "Product decision", title: "Design around the deliverable, not the chat.", body: ["The intended output shaped the workflow: requests and uploaded data had to become editable, on-brand documents. A conversational response alone would not complete that task.", "I launched the platform across four workflows and incorporated brand and fact checks into model drafting."] },
      { eyebrow: "Quality strategy", title: "Separate generation from acceptance.", body: ["The model creates the draft; explicit rules check it. That distinction makes product quality a question that can be tested rather than inferred from fluent prose.", "The 78 tests are evidence of the validation work. The public portfolio does not claim an adoption rate, productivity gain or reduction in factual errors that has not been measured here."] },
    ],
    gallery: [],
    principles: ["Deliver files people can edit.", "Check brand and fact requirements on every draft.", "Define quality beyond the fluency of the output."],
    limitation: "This was an internal platform. No internal screens, source documents or prompts are shared. The public evidence covers the four workflows and 78 tests reported in my CV; it does not establish user adoption, business ROI or a measured time saving.",
  },
  "jbs-conversion-strategy": {
    slug: "jbs-conversion-strategy",
    thesis: "Turn customer scoring into a decision the CRM team can understand, refresh and test.",
    role: "For the Columbia capstone with JBS Swift, I built a five-factor conversion score, validated it out of time and recommended a randomized activation pilot.",
    context: "The business question was which store-only customers to prioritize for digital activation. A score needed to support a practical CRM decision across more than 2.5 million customers.",
    facts: [
      { label: "Role", value: "Customer scoring, validation + pilot recommendation" },
      { label: "Context", value: "JBS Swift · Columbia client capstone" },
      { label: "Period", value: "Jun–Aug 2026" },
    ],
    metrics: [
      { value: "2.5M+", label: "store-only customers in scope" },
      { value: "6.41×", label: "top-band conversion vs. base rate in validation" },
      { value: "8 / 8", label: "pre-registered validation criteria passed" },
      { value: "91,075", label: "customers in the proposed activation pilot" },
    ],
    evidenceTitle: "What validation showed",
    evidenceNote: "The 6.41× result measures predictive separation, not incremental campaign lift. The activation pilot was a recommendation.",
    publicNote: "Public decision framework. Client records, scoring weights and internal interfaces are not shown. Only the high-level method and CV-reported aggregate results are included.",
    flow: [
      { label: "Score", title: "Choose an interpretable five-factor score.", body: "Use a transparent weighted model to prioritize store-only customers rather than a black-box method the CRM team cannot readily audit.", evidence: "The team can refresh and inspect the scoring approach." },
      { label: "Validate", title: "Test against a later month.", body: "Score customers in one month and observe conversion in the next, with validation criteria registered in advance.", evidence: "The top band converted at 6.41× the base rate; all eight criteria passed." },
      { label: "Pilot", title: "Recommend a controlled activation test.", body: "Translate the score into a proposed 91,075-customer activation pilot with a randomized holdout.", evidence: "This was a recommendation, not a claim that the campaign had run." },
      { label: "Measure", title: "Distinguish propensity from incremental lift.", body: "A future pilot would compare treated customers with the randomized holdout to measure the additional effect of activation.", evidence: "A strong predictive score does not by itself show that a campaign causes more conversions." },
    ],
    sections: [
      { eyebrow: "Product decision", title: "Make the model usable by its owner.", body: ["I chose an interpretable weighted score over a black-box approach so the CRM team could refresh and audit it. The implementation used Python, SQL and DuckDB.", "The scoring system supported a concrete decision: which customers to include in the activation pilot."] },
      { eyebrow: "Measurement decision", title: "Do not confuse prediction with impact.", body: ["Out-of-time validation showed strong separation between the highest-ranked customers and the base population. It established that the score could identify higher-propensity customers.", "The proposed randomized holdout addressed a different question: how much additional conversion would the activation campaign cause? That result would need to be measured in the pilot."] },
    ],
    gallery: [],
    principles: ["Make scoring transparent to the team that owns the decision.", "Validate on a later period.", "Use a holdout to measure incremental campaign impact."],
    limitation: "The model was validated out of time, but the activation pilot was proposed. No realized campaign lift, revenue impact or production rollout is claimed. Client-level data and scoring details remain private.",
  },
  crewverify: {
    slug: "crewverify",
    thesis:
      "Use AI for difficult visual transcription, deterministic code for observable checks and people for accountable approval.",
    role:
      "I defined the product boundary and built the authenticated extraction route, validation engine, review stages and audit-oriented interface.",
    context:
      "Paper timesheets remain practical on construction sites, but office review is repetitive and errors can affect payroll preparation, job costing and accountability.",
    facts: [
      { label: "Responsibility", value: "Product definition + full-stack build" },
      { label: "Core stack", value: "Next.js 16 · React 19 · Claude multimodal" },
      { label: "Current scope", value: "Functional assessment prototype" },
    ],
    metrics: [
      { value: "8", label: "inspectable validation rules" },
      { value: "4", label: "stages from photo to export" },
      { value: "12", label: "seeded timesheet records" },
      { value: "3", label: "synthetic failure scenarios" },
    ],
    flow: [
      {
        label: "Capture",
        title: "Start from the photographed field record.",
        body: "A reviewer selects a synthetic sample or uploads a timesheet image through an authenticated application route.",
        evidence: "The demo samples exercise complete, ambiguous and duplicate-entry scenarios.",
      },
      {
        label: "Extract",
        title: "Ask the model to transcribe—not decide.",
        body: "The vision model returns schema-constrained attendance fields and leaves unreadable values empty instead of guessing.",
        evidence: "The model does not match employees, calculate hours or approve a record.",
      },
      {
        label: "Validate",
        title: "Route exceptions using observable facts.",
        body: "Code checks required fields, unique roster matches, title alignment, hours differences, duplicate rows and long shifts.",
        evidence: "Routing does not depend on a model’s self-reported confidence.",
      },
      {
        label: "Approve",
        title: "Keep consequential decisions with people.",
        body: "A foreman resolves row-level exceptions and a manager provides a separate final sign-off before export.",
        evidence: "Excluded records remain visible and every correction requires an explicit action.",
      },
    ],
    sections: [
      {
        eyebrow: "Product thesis",
        title: "A narrow architecture is more credible than broad autonomy.",
        body: [
          "Probabilistic perception is used only where it is valuable. Inspectable rules handle routing, and named human owners retain responsibility for judgment.",
          "This separation makes the workflow easier to test and prevents model confidence from being mistaken for evidence.",
        ],
      },
      {
        eyebrow: "Safety boundary",
        title: "The product deliberately stops before payroll judgment.",
        body: [
          "CrewVerify does not certify payroll, interpret agreements or make legal determinations.",
          "Uploaded images are processed server-side, credentials never reach the browser and AI output cannot approve its own work.",
        ],
      },
    ],
    gallery: [
      {
        src: "/images/work/crewverify-timesheets",
        alt: "CrewVerify timesheet directory listing twelve records across review, foreman and approval states",
        label: "Timesheet directory",
        caption:
          "Every paper sheet is tracked from intake to manager approval. The counters separate what needs a person from what is already cleared for export.",
      },
      {
        src: "/images/work/crewverify-rules",
        alt: "CrewVerify validation rules page showing WHEN and THEN conditions with block and review severities",
        label: "The rule engine, in the product",
        caption:
          "Each check is visible to the reviewer as a WHEN/THEN pair with its own severity. Routing is decided here, not by how confident the model sounded.",
      },
      {
        src: "/images/work/crewverify-review",
        alt: "CrewVerify review workspace with a photographed timesheet loaded and the four-stage progress indicator",
        label: "Review workspace",
        caption:
          "The photographed field record stays on screen next to the extracted values, so a reviewer can always check the transcription against the paper.",
      },
    ],
    principles: [
      "Transcribe only visible evidence.",
      "Never silently repair the source record.",
      "Require explicit duplicate decisions.",
      "Preserve separate foreman and manager responsibility.",
    ],
    limitation:
      "This is an assessment prototype using synthetic operational records. Workflow state is held in the browser session and one demo account exercises both review roles; production would require durable storage, role-based identity and a measured pilot against the existing process.",
  },
  "student-signal-copilot": {
    slug: "student-signal-copilot",
    thesis:
      "Make work-order drafting auditable and cost-conscious, with people retaining authority over real-world actions.",
    role:
      "I co-built the multi-agent product, operator experience, confidence model and signal-to-verification narrative with Rosemary Li and Nuo Chen.",
    context:
      "Facilities teams receive fragmented observations and work orders. Recurring issues can remain buried when reports are incomplete, disconnected or never verified after closure.",
    facts: [
      { label: "Responsibility", value: "Workflow + confidence UX, team of three" },
      { label: "Core stack", value: "Express · TypeScript · Claude · SSE" },
      { label: "Recognition", value: "3rd Place Overall · NYC Tech Week" },
    ],
    metrics: [
      { value: "3rd", label: "place overall" },
      { value: "7", label: "specialist agents under one supervisor" },
      { value: "5", label: "confidence labels on every claim" },
      { value: "4", label: "signal-to-verification stages" },
    ],
    flow: [
      {
        label: "Signal",
        title: "Capture field truth in one sentence.",
        body: "A student reports what they can directly observe, with an optional photo, before needing to understand facilities terminology.",
        evidence: "The student’s own observation is the only claim labeled Verified at intake.",
      },
      {
        label: "Evidence",
        title: "Ground the report in real assets and public data.",
        body: "Specialists structure the report, match an asset record and enrich it with relevant public signals.",
        evidence: "Claims are labeled Verified, Likely, Inferred, Missing or Needs inspection.",
      },
      {
        label: "Action",
        title: "Draft the next step without taking control.",
        body: "The system assembles an auditable work order, evidence checklist and routing recommendation while people retain execution authority.",
        evidence: "Agent sequence, model tier and routing reason remain visible to the operator.",
      },
      {
        label: "Verify",
        title: "Close the loop with the original reporter.",
        body: "The student confirms fixed, still happening or worse; unresolved issues reopen and feed a portfolio-level view.",
        evidence: "Closure measures both resolution and reporter satisfaction.",
      },
    ],
    sections: [
      {
        eyebrow: "Product trade-off",
        title: "Spend model capacity where it matters.",
        body: [
          "Fast models handle specialist tasks; a stronger model handles the cross-signal summary. Rule-based steps are used where AI is not needed.",
          "Seven specialists work under a supervisor, with routing and evidence labels visible to the operator. The workflow drafts recommendations; it leaves every real-world action to a person.",
        ],
      },
      {
        eyebrow: "Outcome",
        title: "A working operational workflow, not a hypothetical chatbot.",
        body: [
          "The team built both an operator dashboard and a streamed, inspectable copilot experience grounded in real asset and public data.",
          "The project earned 3rd Place Overall at The City Hacks The State during NYC Tech Week 2026.",
        ],
      },
    ],
    gallery: [
      {
        src: "/images/work/ssc-trace",
        alt: "Supervisor orchestration trace showing specialist routing reasons and timings",
        label: "Supervisor trace",
        caption:
          "The operator can see which specialist ran, why it was routed there and how long it took. Seven specialists work under one supervisor.",
      },
      {
        src: "/images/work/ssc-confidence",
        alt: "Confidence ledger labelling each claim Verified, Likely, Inferred or Missing with its basis",
        label: "Confidence ledger",
        caption:
          "Each claim carries its own label and basis. The student’s observation is the only thing marked Verified; everything the model inferred says so.",
      },
      {
        src: "/images/work/ssc-verification",
        alt: "Verification loop showing a work order closed after the original reporter confirmed the repair",
        label: "Closing the loop",
        caption:
          "A work order only closes when the original reporter confirms reality changed. \u201CStill happening\u201D reopens it and records the false closure.",
      },
    ],
    principles: [
      "Ground conclusions before recommending action.",
      "Label uncertainty instead of smoothing it over.",
      "Keep AI read-only and people accountable.",
      "Ask the original reporter whether the fix worked.",
    ],
    limitation:
      "The hackathon API token was read-only, so enriched signals persist to an in-memory store rather than writing back into the asset system. The product demonstrates the closed-loop interaction and audit trail, not a production facilities integration.",
  },
  lablens: {
    slug: "lablens",
    thesis:
      "An effective tutor should diagnose the misconception first, then offer the smallest useful intervention.",
    role:
      "I designed and built the interactive lab experience, misconception checks, coaching route, fallback behavior and teacher-facing session summary.",
    context:
      "Students often receive explanations before anyone checks why their mental model is failing. LabLens turns that diagnostic moment into the center of the learning flow.",
    facts: [
      { label: "Responsibility", value: "Product, learning flow + implementation" },
      { label: "Core stack", value: "Next.js · React · Qwen 2.5-72B" },
      { label: "Current scope", value: "3 deployed interactive mini-labs" },
    ],
    metrics: [
      { value: "3", label: "interactive mini-labs, deployed" },
      { value: "72B", label: "parameter model in the coaching route" },
      { value: "3", label: "hand-authored misconception maps" },
      { value: "0", label: "lessons broken when the model is down" },
    ],
    flow: [
      {
        label: "Predict",
        title: "Ask for a commitment before the experiment.",
        body: "The learner predicts an outcome and briefly explains their reasoning before seeing the result.",
        evidence: "The response creates a diagnostic signal rather than a passive completion event.",
      },
      {
        label: "Test",
        title: "Let the learner manipulate the system.",
        body: "A small interactive experiment makes the relevant relationship visible and repeatable.",
        evidence: "The interface links controls, observed behavior and the learner’s original prediction.",
      },
      {
        label: "Coach",
        title: "Respond to the misconception, not just the answer.",
        body: "The coaching route selects a concise Socratic prompt based on the learner’s reasoning and observed result.",
        evidence: "A deterministic fallback preserves the lesson when the AI route is unavailable.",
      },
      {
        label: "Reflect",
        title: "Check whether the model changed.",
        body: "A follow-up question asks the learner to apply the idea again and records the session for teacher review.",
        evidence: "The report distinguishes initial reasoning, intervention and follow-up response.",
      },
    ],
    sections: [
      {
        eyebrow: "Learning design",
        title: "The interaction is the evidence.",
        body: [
          "The product does not treat time-on-page as understanding. It captures a prediction, an observed experiment and a follow-up explanation.",
          "This creates a compact trail a teacher can inspect without turning the tutor into an automated grader.",
        ],
      },
      {
        eyebrow: "Resilience",
        title: "The core lesson should not depend on a model call.",
        body: [
          "Each lab includes a bounded offline path so the activity remains useful when an external model is unavailable.",
          "AI improves the specificity of the coaching prompt; it is not allowed to become the only source of instructional value.",
        ],
      },
    ],
    gallery: [
      {
        src: "/images/work/lablens-socratic",
        alt: "LabLens replying to a misconception with a water-pipe analogy question instead of the answer",
        label: "A real Socratic exchange",
        caption:
          "The learner says current gets used up by R1. LabLens does not correct them \u2014 it asks about water flowing through two connected pipes, and tags the misconception it detected.",
      },
      {
        src: "/images/work/lablens-lab",
        alt: "LabLens circuits mini-lab before submission, with the problem statement and reasoning composer",
        label: "Predict before you measure",
        caption:
          "Every lab asks for a commitment and the reasoning behind it before the experiment runs. That answer is the diagnostic signal.",
      },
      {
        src: "/images/work/lablens-architecture",
        alt: "LabLens technology page showing the request path from student input through the API route to the model",
        label: "The route, documented in-product",
        caption:
          "The technology page states the actual path \u2014 student input, Next.js route, Featherless, Qwen2.5-72B \u2014 and the structured JSON it returns.",
      },
    ],
    principles: [
      "Diagnose before explaining.",
      "Prefer one useful hint to a complete answer.",
      "Make reasoning visible to the learner and teacher.",
      "Keep the core learning experience resilient.",
    ],
    limitation:
      "The current build covers three hand-authored subject taxonomies and keeps history within one session. It does not yet provide persistent learner profiles, curriculum alignment or calibrated classification confidence.",
  },
};
