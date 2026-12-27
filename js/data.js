/* ============================================================
   YOUR PROFILE — edit everything in this file.
   The whole site is generated from this data.
   ============================================================ */
window.PROFILE = {
  name: "Viraj Sangale",
  title: "Founder's Office · builds business apps",
  email: "virajsangle2019@gmail.com",
  phone: "+91 7796518137",
  linkedin: "https://www.linkedin.com/in/viraj-sangale-4a5597210",
  github: "https://github.com/virajsangale10",
  instagram: { handle: "viraj.logs", url: "https://www.instagram.com/viraj.logs/" },
  photo: "assets/me-running.jpg",
  resumeFile: "assets/Viraj_Sangale_CV.pdf",

  // First screen
  headline: "I turn a CEO's ideas into apps people use at work.",
  intro: "I work in the founder's office at Datachamps. The CEO sets the direction. I work out the details, build the app with AI coding tools, and keep fixing it once people use it.",
  stats: [
    ["4", "business apps built and in use at work"],
    ["2", "of them also used by client companies"],
    ["2025", "the year I started working directly with the CEO"],
  ],

  // The lead case study
  lead: {
    id: "monthly-close",
    name: "Monthly Close",
    for: "Finance app, used by client companies",
    line: "GST, TDS and cash reconciliation in one app.",
    lanes: ["GST", "TDS", "Cash"],
    done: "Month closed",
    parts: [
      ["The problem", "Before a company can close its books each month, someone has to match its GST, TDS and cash records and explain every difference."],
      ["What I did", "The CEO decided what the app should do. I turned that into screens, rules and edge cases, and built it with Claude Code. I guided an intern on part of the build, and a tech advisor advised us."],
      ["Where it is now", "Client companies use it. I have not measured the time it saves yet, so there is no percentage here. It is company work, so there is no public demo."],
    ],
  },

  platformsTitle: "Three apps our own team uses",
  platformsIntro: "Built the same way: direction from the CEO, details and build by me, changes from the people using them.",
  platforms: [
    ["Tasks and tickets", "Work used to be spread over WhatsApp messages and task sheets. Now tasks, timesheets and approvals sit in one place. One client company uses it too."],
    ["HR", "Leave, joining, leaving and policy sign-offs, plus a chatbot that answers questions from company policies."],
    ["Learning", "Training with points and rewards, and AI that helps grade assignments."],
  ],
  quote: null, // e.g. { text: "…", name: "…", role: "CEO, Datachamps" }

  // Self-initiated products. The card shows the problem and one decision; the rest opens on click.
  projects: [
    {
      id: "upstream",
      name: "Upstream",
      for: "For payroll teams",
      line: "Catches a raise that is legal today but illegal on the day it starts.",
      shot: "assets/shots/upstream.jpg",
      live: "https://virajsangale10.github.io/upstream/",
      code: "https://github.com/virajsangale10/upstream",
      problem: "A manager in Germany enters a 1% raise that starts in January. It is above today's minimum wage, so it looks fine. In January the minimum goes up, and the raise is illegal on its first day.",
      role: "My own project. I researched the rules, chose the scope and designed the screens. The code was written with Claude Code.",
      decisions: [
        ["Check the law on the start date", "A check that uses today's rules misses raises that start after a change in the law."],
        ["A pay-gap warning is a question, not a no", "My first version suggested a smaller raise. That is the wrong lesson from an equal-pay rule, so it is now the last option."],
        ["No AI in the decision", "Pay and law need the same answer every time. Each alert links to its source."],
      ],
      result: "Reviewing my own work, I found that it flagged pay gaps in a 40-person office, though the EU rule starts at 100 people. My test had the same mistake, so it had passed. Both are fixed.",
      honest: "Working demo with made-up people and published laws. It covers pay rules in 20 countries, or a law you upload. No payroll team has tested it yet. Not legal advice.",
    },
    {
      id: "creditdesk",
      name: "CreditDesk",
      for: "For companies that sell AI credits",
      line: "Shows who a price change hurts before it ships.",
      shot: "assets/shots/creditdesk.jpg",
      live: "https://virajsangale10.github.io/creditdesk/",
      code: "https://github.com/virajsangale10/creditdesk",
      problem: "AI companies sell credits, but the cost of running AI keeps changing. When a team corrects its prices, some customers see a sudden jump in their bill.",
      role: "My own project. I set the pricing rules and designed the screens. The code was written with Claude Code.",
      decisions: [
        ["Never recommend a bill shock", "My first version suggested bills 2.5 to 9 times larger for 24 loss-making customers. A cheaper AI model for one task stops the loss for 23 of them, with the same bill."],
        ["Say when no fix is safe", "For the last customer every option hurts, so the app says to talk to them."],
        ["Accept a missed target", "The gentler choice leaves 84% of revenue above the margin floor. I had aimed for 95%."],
      ],
      result: "In the demo, rolling out a new price in steps takes sudden jumps of more than 20% from 22 customers to 0. They still end up paying 38–48% more, and the app shows that.",
      honest: "Working demo with 300 made-up customers. It assumes nobody leaves after a price rise. No pricing team has tested it yet.",
    },
  ],

  experience: [
    {
      role: "Founder's Office / Junior Platform Engineer",
      org: "Datachamps Pvt Ltd, Nashik",
      period: "Jan 2025 – Present",
      points: [
        "Built four business apps from the CEO's direction. Two are also used by client companies.",
        "Set the apps up for clients, and changed them from user feedback after each release.",
        "Handled data, documents, evidence and incident reports for two management system certifications (ISMS and AIMS).",
        "Ran the company's AIMA event in Nashik, from planning and content to visitors on the day.",
        "Guide an intern who builds parts of the apps.",
      ],
    },
    {
      role: "Founding Member",
      org: "OG Foods, Nashik",
      period: "Jun – Sep 2024",
      points: ["Co-founded a street food startup. Handled launch, branding and finding vendors."],
    },
    {
      role: "Research Intern",
      org: "WeKalp, Nashik",
      period: "Nov 2023 – Jan 2024",
      points: ["Researched solar farming and renewable energy markets for a TCS-incubated startup, and contributed to its business model and investor documents."],
    },
  ],
  education: [
    ["B.E. Mechanical Engineering", "MVP's KBTCOE, Nashik", "2024"],
    ["Diploma in Mechanical Engineering, 91.95%", "K K Wagh Polytechnic, Nashik", "2021"],
  ],
  skills: ["Requirements and PRDs", "User feedback", "Figma", "Building with Claude Code", "SQL", "Python", "FastAPI", "React", "RAG chatbots", "SOPs and process", "Events"],

  beyondTitle: "I organize people outside work too",
  beyond: [
    ["200+", "people at two buildathons", "Coordinated the Kumbhathon Buildthon and guided seven teams alongside entrepreneurs, designers and mentors."],
    ["Race Director", "of Nashik's largest run club", "Founding member of DTBM. I run its flagship events, with partners such as Starbucks, Fast & Up and Zostel."],
    ["21.1 km", "half marathon finisher", "Also finished a 30 km trail run. Now training for a full marathon."],
  ],

  contactTitle: "Let's talk",
  contactIntro: "I'm looking for Founder's Office, Chief of Staff and Associate Product Manager roles. Based in Nashik, Maharashtra.",

  // Two extra versions, for sending to specific roles:
  //   /p/  → product roles      /c/  → Founder's Office / Chief of Staff roles
  // Anything not set here comes from the main data above.
  versions: {
    pm: {
      title: "Associate Product Manager roles · B2B software",
      headline: "I build B2B apps, put them in front of users and fix what's wrong.",
      intro: "At Datachamps I turn the CEO's direction into requirements, screens and working apps. Client companies use two of them. I build with AI coding tools, so I can test an idea quickly.",
      contactIntro: "I'm looking for Associate Product Manager and product roles in B2B software. Based in Nashik, Maharashtra.",
      resumeFile: "assets/Viraj_Sangale_CV_PM.pdf",
    },
    cos: {
      title: "Founder's Office · Chief of Staff roles",
      headline: "I take work off a founder's plate and finish it.",
      intro: "At Datachamps I work directly with the CEO: business apps, client setup, certification work and events. Client companies use two of the apps I built.",
      contactIntro: "I'm looking for Founder's Office and Chief of Staff roles. Based in Nashik, Maharashtra.",
      resumeFile: "assets/Viraj_Sangale_Founders_Office_CV.pdf",
    },
  },
};
