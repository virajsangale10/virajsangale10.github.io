/* ============================================================
   YOUR PROFILE — edit everything in this file.
   The whole site is generated from this data.
   ============================================================ */
window.PROFILE = {
  name: "Viraj Sangale",
  initials: "VS",
  title: "Founder's Office · Product & Operations",
  location: "Nashik, Maharashtra",
  email: "virajsangale12@gmail.com",
  avatar: "",                 // e.g. "assets/avatar.jpg" — leave empty to show initials
  photo: "",                  // desktop photo widget, e.g. "assets/me.jpg" — empty shows a placeholder
  status: "Open to work",
  links: {
    github: "https://github.com/virajsangale10",
    linkedin: "",             // paste your LinkedIn profile URL here — the dock icon appears once it's set
  },
  // Instagram — save your favourite pictures into assets/insta/ and list them in "photos".
  // They fill the Instagram app grid, the Instagram widget and the photo widget slideshow.
  instagram: {
    handle: "viraj.logs",
    url: "https://www.instagram.com/viraj.logs/",
    bio: "Runner · builder · Nashik",
    photos: [
      // "assets/insta/1.jpg",
      // "assets/insta/2.jpg",
    ],
  },
  bio: "Founder's Office operator at Datachamps, working directly with the CEO for close to two years. I take ambiguous problems, break them into plans with owners and dates, and see them through to shipped outcomes, including three internal platforms. I'd rather build systems than play the hero, and I'm hands-on enough to prototype a solution myself when that's the fastest way to a decision.",
  resumeFile: "",             // e.g. "assets/resume.pdf" — if empty, Download prints the built-in resume

  // The yellow sticky note on the desktop
  sticky: {
    title: "VIRAJ",
    lines: [
      "🏃 Runner — half marathon & 30 km trail finisher, training for a full",
      "💡 Product enthusiast — always asking “why would someone use this?”",
      "🧭 Chief-of-Staff-type generalist — CEO's list → plans → shipped",
      "✨ …and a little bit of everything else",
    ],
    sign: "say hi →",
  },

  // Shows in the panel that opens when you click the clock
  today: [
    { time: "6:00 AM", title: "Weekly run with DTBM", color: "#34c759" },
    { time: "10:00 AM", title: "Priorities review with the CEO", color: "#0a7aff" },
    { time: "4:00 PM", title: "Free for a chat — say hi!", color: "#ff9f0a" },
  ],

  projects: [
    {
      id: "creditdesk",
      name: "CreditDesk",
      year: "2026",
      tagline: "The central bank for your AI credits.",
      description: "AI SaaS companies sell credits but can't see, per account and per action, whether those credits make or lose money — and when they reprice, customers are caught off guard. CreditDesk sets what each AI action costs in credits, protects a margin floor when model costs or token use change, and shows customers what they'll pay before they click. It's the decision and trust layer above billing: Stripe or Orb still invoice, CreditDesk decides the exchange rate, who a change hurts, and how to roll it out. A PM portfolio project with a full PRD, a pure-TypeScript engine and a calibrated synthetic dataset.",
      features: [
        "Exchange-rate table: action × model → credits, cost per call and margin, with a margin floor per plan",
        "Margin radar: finds the 8% of accounts using 61% of inference and ranks fixes by margin and customer impact",
        "Rollout desk: previews bill shock, then grandfathering and per-bill caps take shocked accounts from 22 to 0",
        "Customer widget shows “~16 credits · 847 left” and a month-end forecast before every click",
        "AI explains but never decides — a human approves every price change",
      ],
      stack: ["Product (PRD)", "React", "TypeScript", "Vite", "Tailwind", "Recharts"],
      color: "#0b7a70",
      image: "",
      live: "",
      code: "",
    },
    {
      id: "upstream",
      name: "Upstream",
      year: "2026",
      tagline: "Fix payroll at the source, not on payday.",
      description: "Payroll errors start upstream — a manager enters a raise, a recruiter sends an offer — but they're found days before payday. Upstream checks every pay change the moment it's entered, against real labour law in Germany, Spain, the Netherlands and India, and warns when a change widens the gender pay gap under the EU Pay Transparency Directive. A PM portfolio project built on versioned, sourced rule packs and a synthetic 330-person company.",
      features: [
        "Pay Change Check: live findings with severity, law citation and a suggested fix",
        "Flags when a raise pushes a category's pay gap past the 5% Art. 10 trigger — and suggests a salary that doesn't",
        "Rule-Change Radar: upcoming law changes, who they affect and what they cost",
        "Pay-gap readiness per EU entity, with rule packs that store value, effective date and source",
      ],
      stack: ["Product (PRD)", "React", "TypeScript", "Vite", "Tailwind"],
      color: "#2f5fd0",
      image: "",
      live: "",
      code: "https://github.com/virajsangale10/upstream",
    },
    {
      id: "batchlens",
      name: "BatchLens",
      year: "2026",
      tagline: "Review-by-exception batch release for pharma QA.",
      description: "Before a medicine batch is released, a QA reviewer reads 300+ record entries, then checks calibration, lab, training and SOP systems one by one to investigate anything odd. BatchLens shows reviewers only what broke, explains why, and finds every other batch it touched. A clickable prototype: all data is synthetic, and the agent's investigation in the UI is scripted rather than a live LLM.",
      features: [
        "Rule checks surface only the exceptions: 4 of 42 entries in the demo",
        "Investigates each one by following links between entries, equipment, calibration records and material lots",
        "Finds the blast radius: 3 other batches affected in the demo, one already released to market",
        "The agent proposes, a named reviewer e-signs, and everything lands in a hash-chained audit trail",
        "Data model, rule checks and impact query written in working SQL",
      ],
      stack: ["Product (PRD)", "HTML / JavaScript", "SQL", "Python", "Agent tools"],
      color: "#0e8fb3",
      image: "",
      live: "https://virajsangale10.github.io/batchlens/",
      code: "https://github.com/virajsangale10/batchlens",
    },
    {
      id: "internal-platforms",
      name: "Internal Platforms",
      year: "2025",
      tagline: "HRM, LMS and project tracking — owned end to end at Datachamps.",
      description: "Owned three internal platforms from user discovery through requirements, prioritisation, roadmap, launch and outcome tracking. Used data to trace inefficiencies across HR, training and project management.",
      features: [
        "Three platforms: HRM, LMS and project tracking",
        "Cut manual overhead by 50–60%",
        "Post-launch feedback loops tracking adoption, usability and workflow outcomes",
      ],
      stack: ["Product owner", "React", "FastAPI", "Python"],
      color: "#8e5cf7",
      image: "",
      live: "",
      code: "",
    },
  ],

  skills: {
    "Strategy & Ops": ["Problem solving", "Operating cadence", "Cross-functional execution", "Stakeholder management", "GTM strategy", "Process design"],
    Product: ["0-to-1 products", "PRDs", "Roadmapping", "Prioritisation", "User research", "Design thinking"],
    Technical: ["Python", "FastAPI", "React", "TypeScript", "RAG / LLM apps", "Data analysis"],
  },

  experience: [
    {
      role: "Founder's Office / Junior Platform Engineer",
      org: "Datachamps Pvt Ltd · Nashik",
      period: "Jan 2025 — Present",
      points: [
        "Joined as a direct extension of the CEO: structured CEO priorities into plans with owners and timelines, and drove them across product, operations and strategy until they closed",
        "Turned business needs into requirement documents and trade-off calls for leadership across engineering, ops, finance and compliance-sensitive workflows",
        "Built SOPs and workflows that turned CEO-level vision into repeatable processes",
        "Owned three internal platforms (HRM, LMS, project tracking) end to end; cut manual overhead by 50–60%",
        "Prototyped in React, FastAPI and Python, including a RAG system",
      ],
    },
    {
      role: "Founding Member",
      org: "OG Foods · Nashik",
      period: "Jun 2024 — Sep 2024",
      points: [
        "Co-founded a street food startup from zero; owned go-to-market, brand positioning and vendor acquisition",
        "Tested product-market fit through lean experiments, changing the offering based on early customer and vendor feedback",
      ],
    },
    {
      role: "Research Intern",
      org: "WeKalp (TCS-incubated startup) · Nashik",
      period: "Nov 2023 — Jan 2024",
      points: [
        "Assessed market opportunities in solar farming and renewable energy distribution",
        "Contributed to the business model and investor-facing documents; ran outreach to farmers and industry stakeholders",
      ],
    },
    {
      role: "Internship Trainee",
      org: "Mercedes-Benz Silver Star · Nashik",
      period: "Feb 2023",
      points: ["Trained at an automotive workshop on engines and vehicle components"],
    },
  ],

  leadership: [
    {
      role: "Coordinator",
      org: "Nashik Innovators' Club & Kumbhathon Buildthon",
      period: "Kumbh Mela 2027",
      points: ["Coordinated a 2-day (1.0) and 3-day (2.0) buildthon with 200+ participants, guiding seven sustainability-focused teams alongside entrepreneurs, designers and mentors — with no formal authority over any of them"],
    },
    {
      role: "Founding Member & Race Director",
      org: "DTBM — Nashik's largest run club",
      period: "Ongoing",
      points: ["Race Director for flagship events and weekly runs, partnering with brands such as Starbucks, Fast & Up, Zostel and Sweetmate", "Half marathon (21.1 km) and 30 km trail run finisher, training for a full marathon"],
    },
  ],

  education: [
    { degree: "B.E. Mechanical Engineering", school: "MVP's KBTCOE, Nashik · SPPU · CGPA 7.3/10", period: "Jun 2024" },
    { degree: "Diploma in Mechanical Engineering", school: "K K Wagh Polytechnic, Nashik · MSBTE · 91.95%", period: "Aug 2021" },
  ],

  notes: [
    { title: "Hello 👋", date: "Today", body: "Thanks for visiting my desktop.\nPoke around — open the Projects folder, read my resume, or try the Terminal.\nIf something here makes you want to talk, Mail is in the dock." },
    { title: "How I work", date: "Always", body: "I take the messy, ambiguous problems and turn them into plans with owners and dates.\nI'd rather build a system than play the hero — the goal is that execution never depends on one person.\nAnd when a working prototype is the fastest way to a decision, I build it myself." },
    { title: "Training for a full marathon", date: "This season", body: "Half marathon and a 30 km trail run done. The full is next.\nI'm a founding member of DTBM, Nashik's largest run club, and Race Director for our flagship events.\nRunning is where I do my best thinking." },
  ],

  readme: `Hi, I'm Viraj 👋

Founder's Office operator, product person and runner from Nashik.

How to look around:
  •  Double-click the Projects folder to see my work
  •  Open Resume.pdf for my resume
  •  Use the dock at the bottom to open apps
  •  Open Terminal and type "help"
  •  Press Ctrl + K to search everything

Want to talk? Open Mail from the dock.`,
};
