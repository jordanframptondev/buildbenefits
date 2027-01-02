// Every word on the page lives here.

export const site = {
  name: "Build Benefits",
  title: "Build Benefits | Self administered health plans",
  description:
    "Build Benefits is the blueprint to train your business group to transition to a self-funded self-administered health plan that isn’t an insurance company.",
  status: "Full site coming soon",
  // One entry per line. The logo files use it too, so run `npm run logos` after changing it.
  tagline: ["Self administered health plans", "made easy...from scratch"],
  contactLabel: "Contact",
};

export const hero = {
  // Two lines on wide screens. On phones, "about" and "Health" share the middle of three.
  headline: [
    ["Think Differently", "about"],
    ["Health", "Insurance Benefits"],
  ],
  // Words with `stress` are set in italics.
  subhead: [
    { text: "Build a custom health plan " },
    { text: "for", stress: true },
    { text: " your people, with " },
    { text: "your", stress: true },
    { text: " people." },
  ],
  // The small line under the button.
  note: "Ask a question, or tell us about your plan.",
  // One entry per paragraph. `lead` is its opening words, set in italics.
  intro: [
    {
      text: "Build Benefits is the blueprint to train your business group to transition to a self-funded self-administered health plan that isn’t an insurance company. We are broker agnostic.",
    },
    {
      lead: "Change",
      text: " your organization from being subjected to the healthcare ecosystem confusion or status quo of misaligned industry incentives.",
    },
    {
      lead: "Gain control",
      text: " of risk in managing your 2nd largest operating cost, which is typically insurance premiums, and start to manage health plan operations, made easy with our Build Benefits Blueprint.",
    },
    { lead: "In-house health benefits", text: " are customized for low to no member disruption." },
    { lead: "Proof of concept", text: " case study savings of $34M in 5 years for 500 employee members." },
    { lead: "Attract top talent", text: " within your industry with your health benefits." },
  ] as { lead?: string; text: string }[],
};

// One entry per paragraph. The first is set larger.
export const statement = [
  "When you train your people how to self-fund and self-administer your custom health plan, you turn a runaway cost center to a profit center within your business group, creating in-house claims processing with an option of retaining or replacing a third-party administrator.",
  "The plan design, operating systems, plan documents and claims data become yours.",
  "The ERISA training compliance is made simple, Federal reporting straightforward with a toolbox and checklists, and prudent best-in-class audits used by insurance companies simplify checks and balances satisfying your CPA.",
];

export const services = {
  heading: "We guide you through every part of the plan",
  problemLabel: "Status quo",
  helpLabel: "Build Benefits Blueprint Toolbox",
  items: [
    {
      name: "Diagnostic audit",
      problem:
        "Your premiums rise year over year. You pay the claims, but you can’t see where the waste is. You have little to no control of your 2nd largest operating cost.",
      help: "We audit your current health plan and suggest areas for customization to enhance member experience and lower cost.",
    },
    {
      name: "Plan documents",
      problem:
        "Your schedule of benefits and summary plan description weren’t written for your demographics.",
      help: "We customize plan documents and build around your people, allowing you to attract top talent.",
    },
    {
      name: "Direct-to-provider contracting",
      problem:
        "Your reimbursement rates sit in contracts someone else negotiated. There’s little to no transparency of healthcare costs to your organization paying for benefits or the member choosing care.",
      help: "We contract with providers directly, negotiating fair and equitable rates, and the provider gets paid promptly. Members can go to ANY provider and have freedom to choose and access to care and prescriptions.",
    },
    {
      name: "Claims adjudication",
      problem: "You want to self-administer, but no one on your team has training expertise.",
      help: "We set up software and program it, make operation implementation easy, train your business group team and show you what KPIs to track.",
    },
    {
      name: "Premium pricing",
      problem:
        "Your health plan premiums keep rising. In most cases, you have little to no influence to control costs.",
      help: "We review the plan’s P&L, rework the pricing and recommend where to reduce premiums.",
    },
    {
      name: "ERISA compliance",
      problem: "If your benefits are self-funded, you carry fiduciary responsibility for the plan.",
      help: "We guide you through fiduciary compliance, privacy and federal reporting with best-in-class audits to satisfy your CPA and simplify checks and balances.",
    },
  ],
};

export const contact = {
  heading: "Tell us about your plan",
  intro:
    "Whether you’re moving to self-funding or want more from the plan you have, we’d love to hear from you.",
  email: "tamiheber@gmail.com",
  subject: "Build Benefits inquiry",
  startLabel: "Start a conversation",
  dialogHeading: "Let’s start a conversation",
  dialogHelp:
    "Send us an email with a little about your business and your health plan. We’ll review it and get back to you personally.",
  copyHeading: "Copy email",
  copyLabel: "Copy email address",
  copied: "Copied",
  copyBlocked: "Copying is blocked in this browser. Select the address to copy it.",
  or: "or",
  writeLabel: "Use my default email app",
  closeLabel: "Close",
};
