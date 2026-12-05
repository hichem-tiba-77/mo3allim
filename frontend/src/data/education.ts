export interface CoursePostcard {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  duration: string;
  seats: string;
  format: string;
  price: number;
  tint: string;
  stampColor: string;
  initialRotate: number;
  image: string;
  alt: string;
  note: string;
  mentor: string;
}

export interface LearningMoment {
  id: string;
  time: string;
  hourDecimal: number;
  title: string;
  description: string;
  bgColor: string;
  sunColor: string;
  image: string;
  alt: string;
}

export interface AlumniLetter {
  id: string;
  quote: string;
  author: string;
  city: string;
  postmark: string;
  stampColor: string;
  stampLabel: string;
  rotate: number;
  offsetY: number;
}

export const HERO_IMAGE = {
  src: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
  alt: "Learners collaborating with laptops and notebooks during an AI education studio session",
};

export const COURSES: CoursePostcard[] = [
  {
    id: "agents",
    number: "01",
    title: "Agents",
    subtitle: "Autonomous AI Agents",
    duration: "6 weeks",
    seats: "12 seats",
    format: "Live studio & evals lab",
    price: 260,
    tint: "rgba(30, 74, 160, 0.36)",
    stampColor: "#1E4AA0",
    initialRotate: -2.5,
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80",
    alt: "Warm sunlit library shelves and architectural study tables",
    note: "Design tool-using agents that reason reliably. Memory, planning loops, and real-world evals without hype.",
    mentor: "Elena M.",
  },
  {
    id: "interfaces",
    number: "02",
    title: "Interfaces",
    subtitle: "AI Product Interfaces",
    duration: "4 weeks",
    seats: "10 seats",
    format: "Morning seminars & UI lab",
    price: 210,
    tint: "rgba(226, 104, 60, 0.34)",
    stampColor: "#E2683C",
    initialRotate: 3.5,
    image:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80",
    alt: "Open sketchbook and fountain pen on a sunlit wooden desk",
    note: "Move beyond chat boxes. Craft streaming canvases, inline copilot flows, and human-in-the-loop controls.",
    mentor: "Tomás R.",
  },
  {
    id: "rag",
    number: "04",
    title: "Retrieval",
    subtitle: "Applied RAG & Search",
    duration: "8 weeks",
    seats: "14 seats",
    format: "Live code & benchmark lab",
    price: 320,
    tint: "rgba(244, 182, 63, 0.34)",
    stampColor: "#F4B63F",
    initialRotate: -5,
    image:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80",
    alt: "Minimalist desk with laptop displaying clean interface work",
    note: "Hybrid search, reranking, and citation-backed synthesis. Build knowledge systems your users actually trust.",
    mentor: "Inês V.",
  },
  {
    id: "fullstack-ai",
    number: "06",
    title: "Systems",
    subtitle: "Full-Stack AI Apps",
    duration: "5 weeks",
    seats: "12 seats",
    format: "Pair programming & review",
    price: 230,
    tint: "rgba(19, 33, 61, 0.38)",
    stampColor: "#13213D",
    initialRotate: 4.5,
    image:
      "https://images.unsplash.com/photo-1497215842964-222b430dc094?auto=format&fit=crop&w=1000&q=80",
    alt: "Bright minimalist studio workspace with natural plants",
    note: "Wire streaming Next.js frontends to resilient Laravel & LLM pipelines. Latency budgets, queues, and clean APIs.",
    mentor: "Marco D.",
  },
  {
    id: "residency",
    number: "09",
    title: "Foundry",
    subtitle: "AI Capstone Residency",
    duration: "10 weeks",
    seats: "8 seats",
    format: "1-on-1 mentorship & demo day",
    price: 410,
    tint: "rgba(143, 176, 221, 0.4)",
    stampColor: "#1E4AA0",
    initialRotate: -1.5,
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80",
    alt: "Small cohort collaborating around a long wooden studio table",
    note: "Ship one production-grade AI product from dataset to deployment with weekly founder and engineer critiques.",
    mentor: "Elena & Tomás",
  },
];

export const LEARNING_MOMENTS: LearningMoment[] = [
  {
    id: "reading",
    time: "07:10",
    hourDecimal: 7.17,
    title: "Morning paper club",
    description:
      "One distilled AI paper or architecture breakdown lands on your desk before the noise begins. Read with your coffee, discuss at nine.",
    bgColor: "#DFE7EE",
    sunColor: "#F4B63F",
    image:
      "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=900&q=80",
    alt: "Morning coffee beside an open hardcover book in soft daylight",
  },
  {
    id: "critique",
    time: "09:00",
    hourDecimal: 9.0,
    title: "Prompt & eval critique",
    description:
      "Small tables of ten builders inspect model outputs, failure modes, and prompt traces together with AI mentors.",
    bgColor: "#F2ECDB",
    sunColor: "#F4B63F",
    image:
      "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=900&q=80",
    alt: "Focused learner sketching notes at a bright sunlit desk",
  },
  {
    id: "workshop",
    time: "12:30",
    hourDecimal: 12.5,
    title: "Live agent workshop",
    description:
      "Build tool-calling workflows, fine-tune embeddings, and test latency side by side in the courtyard studio.",
    bgColor: "#F7E6B4",
    sunColor: "#F29F3D",
    image:
      "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=900&q=80",
    alt: "Designers mapping out interactive AI flows on paper and screen",
  },
  {
    id: "pairing",
    time: "16:00",
    hourDecimal: 16.0,
    title: "AI pair engineering",
    description:
      "Afternoon sessions when deep work clicks. Debug context windows, guardrails, and streaming UI with a patient mentor.",
    bgColor: "#F5D6AD",
    sunColor: "#EC843B",
    image:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
    alt: "Two peers collaborating calmly over a shared screen",
  },
  {
    id: "fireside",
    time: "19:42",
    hourDecimal: 19.7,
    title: "Founder AI fireside",
    description:
      "An applied AI researcher or product builder shares what actually worked in production, followed by open Q&A at dusk.",
    bgColor: "#EFB898",
    sunColor: "#E2683C",
    image:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80",
    alt: "Warm evening gathering and discussion in a cozy studio room",
  },
];

export const ALUMNI_LETTERS: AlumniLetter[] = [
  {
    id: "hamburg",
    quote:
      "“We joined to understand AI agents and ended up shipping an internal copilot for our whole team. The weekly eval critiques changed how we build.”",
    author: "Clara & Jonas",
    city: "Hamburg",
    postmark: "HAMBURG · 14 JUL",
    stampColor: "#1E4AA0",
    stampLabel: "01",
    rotate: -4,
    offsetY: 0,
  },
  {
    id: "london",
    quote:
      "“Finally, AI education without the hype. Learning alongside real engineers at a calm table made complex RAG systems click in week two.”",
    author: "Amara",
    city: "London",
    postmark: "LONDON · 22 AUG",
    stampColor: "#F4B63F",
    stampLabel: "02",
    rotate: 3,
    offsetY: 36,
  },
  {
    id: "lagos",
    quote:
      "“No endless theory slides—just real datasets, live debugging, and honest feedback. I launched my AI studio product before demo day.”",
    author: "The Okafors",
    city: "Lagos",
    postmark: "LAGOS · 09 SEP",
    stampColor: "#E2683C",
    stampLabel: "03",
    rotate: -2,
    offsetY: 0,
  },
];

export const STUDIO_FACTS = [
  {
    value: "9",
    caption: "live AI studio tracks led by practicing engineers and researchers",
  },
  {
    value: "140",
    caption: "hours of hands-on model evals, code reviews, and AI office hours",
  },
  {
    value: "0",
    caption: "hollow prompt templates or passive pre-recorded video dumps",
  },
];
