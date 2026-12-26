/* ============================================================
   YOUR PROFILE — edit everything in this file.
   The whole site is generated from this data.
   Lines called "todo" only show in the private preview, never on the live site.
   ============================================================ */
window.PROFILE = {
  name: "Viraj Sangale",
  title: "Founder's Office · Product & Operations",
  email: "virajsangle2019@gmail.com",
  phone: "+91 7796518137",
  linkedin: "https://www.linkedin.com/in/viraj-sangale-4a5597210",
  github: "https://github.com/virajsangale10",
  instagram: { handle: "viraj.logs", url: "https://www.instagram.com/viraj.logs/" },
  photo: "assets/me-running.jpg",
  resumeFile: "assets/Viraj_Sangale_CV.pdf",

  // First screen
  headline: "I turn a CEO's messy problems into products people pay for.",
  intro: "Founder's Office and product at Datachamps. I led a finance app that paying clients now use, and cut manual work by 50–60% across three internal platforms.",
  stats: [
    ["2", "products I led that external clients now use"],
    ["50–60%", "less manual work across HR, training and projects"],
    ["30%+", "higher efficiency for clients on those products"],
  ],
  statsTodo: "Say what the 30% and 50–60% measured, with a before and after. An interviewer will ask.",

  // The lead case study
  lead: {
    id: "monthly-close",
    name: "Monthly Close",
    for: "Finance app, used by paying external clients",
    line: "GST, TDS and cash reconciliation in one app.",
    lanes: ["GST", "TDS", "Cash"],
    done: "Month closed",
    parts: [
      ["The problem", "Finance work was eating hours. I sat with the finance team to see where those hours went."],
      ["My role", "I led product. I wrote the PRDs, mapped the flows and edge cases, and built parts of the app in React, FastAPI and Python."],
      ["The result", "Paying clients now use it alongside our ticketing app, with efficiency up 30% or more. I kept improving it after launch."],
    ],
    todo: "Add two decisions you made and what you rejected, the number of clients, and a blurred or redrawn screen.",
  },

  platformsTitle: "Three internal platforms, from first interview to launch",
  platformsIntro: "Together they cut manual work across HR, training and projects by 50–60%.",
  platforms: [
    ["HR platform", "Leave, onboarding, offboarding and policy sign-offs, plus a chatbot that answers employees' questions from company policies."],
    ["Learning platform", "AI-powered training with points and rewards. I set the roadmap and tracked KPIs after launch."],
    ["Project tracking", "The app teams use to follow their projects, with features prioritized from user feedback."],
  ],
  quote: null, // e.g. { text: "…", name: "…", role: "CEO, Datachamps" }
  quoteTodo: "Add one line from your CEO or a client, with their name and permission.",

  // Self-initiated products. The card shows the problem and one decision; the rest opens on click.
  projects: [
    {
      id: "upstream",
      name: "Upstream",
      for: "For HR and payroll teams",
      line: "Catches payroll mistakes when a raise is entered, not on payday.",
      shot: "assets/shots/upstream.webp",
      live: "https://virajsangale10.github.io/upstream/",
      code: "https://github.com/virajsangale10/upstream",
      problem: "Payroll errors often start upstream, when a manager enters a raise or HR sets up a new hire. They get found days before payday, or after it. The people who made the entry never hear about it.",
      role: "Self-initiated. I researched the problem, wrote the PRD and designed the screens in Figma.",
      decisions: [
        ["Check at the moment of entry", "The person making the change can still fix it, instead of payroll repairing it later."],
        ["Alert only when a raise makes the pay gap worse", "The simpler rule flags every group over the 5% limit, even when the raise narrows the gap. False alarms teach managers to ignore alerts."],
        ["Use the law in force on the raise's start date", "A simple check uses today's minimum wage, so it misses raises that start after the wage goes up."],
      ],
      result: "In testing it caught all 32 planted errors. A simple checker missed two and raised one false alarm.",
      honest: "Working prototype on made-up company data, with real labour rules. Not legal advice, and not yet tested on real payroll.",
    },
    {
      id: "creditdesk",
      name: "CreditDesk",
      for: "For companies that sell AI credits",
      line: "Reprices AI credits without shocking customers.",
      shot: "assets/shots/creditdesk.webp",
      live: "https://virajsangale10.github.io/creditdesk/",
      code: "https://github.com/virajsangale10/creditdesk",
      problem: "AI companies sell credits, but the cost of running AI keeps changing. A price that made money in August can lose money by November. When teams finally raise it, customers get a bill they didn't expect.",
      role: "Self-initiated. I wrote the PRD and the pricing rules.",
      decisions: [
        ["Offer a cheaper route next to every price rise", "In the demo, a price rise alone needs 50% more credits. Sending short queries to a cheaper model cuts that to 33%."],
        ["Show who gets hurt before anyone approves", "The team sees which customers would pay over 20% more, and can phase the change in."],
        ["Rules decide, AI only explains", "AI never changes a live price. A person approves every change."],
      ],
      result: "In the demo, a phased rollout takes customers with a shock bill from 22 to 0 at the same new price.",
      honest: "Working prototype on 300 made-up accounts. It assumes nobody leaves after a price change, so real results would differ.",
    },
    {
      id: "batchlens",
      name: "BatchLens",
      for: "For pharma quality teams",
      line: "Shows reviewers only what went wrong in a batch, and why.",
      shot: "assets/shots/batchlens.webp",
      live: "https://virajsangale10.github.io/batchlens/",
      code: "https://github.com/virajsangale10/batchlens",
      problem: "A quality reviewer reads 300+ entries before releasing one batch of medicine, then checks several other systems to investigate anything odd.",
      role: "Self-initiated. I wrote the PRD and designed the review flow.",
      decisions: [
        ["Show only the exceptions", "In the demo, 4 of 42 entries need a person. The other 38 passed the rules."],
        ["Follow each cause to other batches", "One overdue temperature probe also affects a batch that has already been released."],
        ["A named person always signs", "The assistant proposes. It never releases a batch, and every step goes into an audit trail."],
      ],
      result: "In the demo, four exceptions lead to three other affected batches that a single-batch review could miss.",
      honest: "Prototype on made-up data. The rules and data checks are real, but the assistant's investigation in the demo is scripted.",
    },
  ],

  experience: [
    {
      role: "Founder's Office / Product Owner",
      org: "Datachamps Pvt Ltd, Nashik",
      period: "Jan 2025 – Present",
      points: [
        "Started as a direct extension of the CEO and grew into owning product, operations and strategy work.",
        "Led ISO compliance end to end.",
        "Wrote SOPs that turned the CEO's vision into systems that don't depend on one person.",
        "Guide a junior team member, and make trade-off calls across engineering, finance and operations.",
      ],
    },
    {
      role: "Founding Member",
      org: "OG Foods, Nashik",
      period: "Jun – Sep 2024",
      points: ["Co-founded a street food startup. Led go-to-market, brand positioning and vendor acquisition from zero."],
    },
    {
      role: "Research Intern",
      org: "WeKalp, Nashik",
      period: "Nov 2023 – Jan 2024",
      points: ["Researched solar farming and renewable energy markets for a TCS-incubated startup, and contributed to its business model and investor documents."],
    },
  ],
  experienceTodo: "Your old site said \"Junior Platform Engineer\". This uses the title on all three CVs. Confirm it's the one your employer would give.",
  education: [
    ["B.E. Mechanical Engineering", "MVP's KBTCOE, Nashik", "2024"],
    ["Diploma in Mechanical Engineering, 91.95%", "K K Wagh Polytechnic, Nashik", "2021"],
  ],
  skills: ["PRDs", "User research", "Roadmapping", "Go-to-market", "SOPs", "Figma", "SQL", "Python", "FastAPI", "React", "TypeScript", "RAG / LLM apps"],

  beyondTitle: "I organize people outside work too",
  beyond: [
    ["200+", "people at two buildathons", "Coordinated the Kumbhathon Buildthon and guided seven teams alongside entrepreneurs, designers and mentors."],
    ["Race Director", "of Nashik's largest run club", "Founding member of DTBM. I run its flagship events, with partners such as Starbucks, Fast & Up and Zostel."],
    ["21.1 km", "half marathon finisher", "Also finished a 30 km trail run. Now training for a full marathon."],
  ],

  contactTitle: "Let's talk",
  contactIntro: "I'm looking for Founder's Office, Chief of Staff and product roles. Based in Nashik, Maharashtra.",
  contactTodo: "Add your notice period, and whether you'd relocate or work remotely.",

  // Two extra versions, for sending to specific roles:
  //   /p/  → product roles      /c/  → Founder's Office / Chief of Staff roles
  // Anything not set here comes from the main data above.
  versions: {
    pm: {
      title: "Product Owner · 0-to-1 B2B products",
      headline: "I take B2B products from first user interview to paying clients.",
      intro: "Product owner at Datachamps. I led a finance app that external clients now pay for, launched three internal platforms, and build MVPs myself in React and FastAPI.",
      contactIntro: "I'm looking for product roles, especially 0-to-1 work. Based in Nashik, Maharashtra.",
      resumeFile: "assets/Viraj_Sangale_CV_PM.pdf",
    },
    cos: {
      title: "Founder's Office · Strategy & Operations",
      headline: "I turn a CEO's priorities into plans, systems and shipped products.",
      intro: "Two years working directly with the CEO at Datachamps. I led a finance app that paying clients now use, ran ISO compliance end to end, and cut manual work by 50–60%.",
      contactIntro: "I'm looking for Founder's Office and Chief of Staff roles. Based in Nashik, Maharashtra.",
      resumeFile: "assets/Viraj_Sangale_Founders_Office_CV.pdf",
    },
  },
};
