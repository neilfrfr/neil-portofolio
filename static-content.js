// Content that ships with the site itself instead of living in Firestore.
// It renders next to the Firestore items but has no admin edit/delete
// controls: change it here and push. If a Firestore item with the same
// title is added later, the Firestore one wins and this one is hidden.

export const STATIC_PROJECTS = [
  {
    id: "static-cozy-palace",
    static: true,
    title: "Cozy Palace Hotel and Restaurant",
    description:
      "A hotel reservation prototype. Customers manage reservation drafts, staff move bookings through each stage, and administrators see an attributed activity log. Built as a Next.js app with Server Actions on a Supabase/PostgreSQL backend, with database migrations, seed data, concurrency tests, and CI.",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Playwright"],
    category: "Web app",
    status: "In progress",
    date: "2026-12-03",
    link: "https://cozy-palace-six.vercel.app",
    repoLink: "https://github.com/neilfrfr/cozy-palace"
  }
];

const COIL = "Certificate of Participation, Collaborative Online International Learning (COIL) Programme, Universiti Teknologi MARA";

function cert(id, title, module, date, file, code) {
  return {
    id: `static-cert-${id}`,
    static: true,
    category: "certificates",
    title,
    description: `${module} · ${COIL} · Verification code ${code}`,
    date,
    fileURL: `certificates/${file}`,
    fileName: file
  };
}

export const STATIC_RECORDS = [
  cert("aao-1", "Topic 1: Common Algorithm Design Strategies", "Algorithm Analysis and Optimization", "2026-11-20", "coil-algorithm-analysis-topic1.pdf", "UWP-2026-DHMPGLNL"),
  cert("aao-2", "Topic 2: Measuring Algorithm Performance and Efficiency & Optimizing Code for Better Performance", "Algorithm Analysis and Optimization", "2026-11-20", "coil-algorithm-analysis-topic2.pdf", "UWP-2026-KRH5PQZW"),
  cert("aao-3", "Topic 3: Performance Real-World Applications of Algorithms in Everyday Technology", "Algorithm Analysis and Optimization", "2026-11-20", "coil-algorithm-analysis-topic3.pdf", "UWP-2026-EXQKJSS6"),
  cert("aao-4", "Topic 4: Graph Algorithms for Network Optimization: Theory and Applications", "Algorithm Analysis and Optimization", "2026-11-20", "coil-algorithm-analysis-topic4.pdf", "UWP-2026-KKEQJMQY"),
  cert("hci-1", "Topic 1: Human-Computer Interaction Fundamentals", "Human Computer Interaction", "2026-11-13", "coil-hci-topic1.pdf", "UWP-2026-P0GFHWKV"),
  cert("hci-2", "Topic 2: Design Thinking: Designing for People", "Human Computer Interaction", "2026-11-13", "coil-hci-topic2.pdf", "UWP-2026-GRFQSJZX"),
  cert("hci-3", "Topic 3: Evaluating User Satisfaction Through Usability Testing", "Human Computer Interaction", "2026-11-13", "coil-hci-topic3.pdf", "UWP-2026-ETBA8B4A"),
  cert("hci-4", "Topic 4: Neuroinclusive HCI in Higher Education", "Human Computer Interaction", "2026-11-13", "coil-hci-topic4.pdf", "UWP-2026-ZVOGFIHL")
];

// Firestore items first; static items only if no Firestore item has the same title.
export function withStatic(firestoreItems, staticItems) {
  const titles = new Set(firestoreItems.map((i) => (i.title || "").trim().toLowerCase()));
  return [...firestoreItems, ...staticItems.filter((s) => !titles.has(s.title.trim().toLowerCase()))];
}
