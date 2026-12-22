// Single source of truth for Prashant Deuja's portfolio content.
// Every unverified metric, URL, or outcome is flagged explicitly as isPlaceholder: true
// so nothing is ever fabricated. Swap real facts right here to update the whole site.

export const profile = {
  firstName: "PRASHANT",
  lastName: "DEUJA",
  fullName: "Prashant Deuja",
  monogram: "PD",
  role: "UI/UX Designer & Front-end Developer",
  valueProp:
    "Clear digital interfaces designed in Figma and built with React and Tailwind.",
  location: "Kathmandu, Nepal",
  email: "deujaprashant21@gmail.com",
  availability: {
    label: "Open to internships",
    isPlaceholder: true, // confirm exact availability status text
  },
  about: {
    heading: "Mobile-first, accessible interfaces from research to React.",
    paragraphs: [
      "I am a fourth-semester BSc. Information Technology student at Techspire College in Kathmandu, focused on user-centered design across research, wireframing, and high-fidelity prototyping.",
      "I work with Figma and Canva to shape clear interfaces and design systems, then bring them into responsive, accessible front-end builds using React, JavaScript, HTML, CSS, and Tailwind CSS.",
    ],
    resumePlaceholder: "Resume PDF link [PLACEHOLDER — upload PDF to public/]",
  },
  socials: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/prashant-deuja-16a899339",
      icon: "linkedin",
    },
    {
      label: "GitHub",
      href: "https://github.com/Prashant471-cmd",
      icon: "github",
    },
    {
      label: "Email",
      href: "mailto:deujaprashant21@gmail.com",
      icon: "mail",
    },
  ],
};

export const projects = [
  {
    slug: "attendance-system",
    title: "Attendance System",
    subtitle: "Techspire College Dashboard",
    year: "2026",
    role: "UI/UX & Front-end",
    tools: ["Figma", "React", "Tailwind CSS"],
    layout: "desktop",
    cardImages: ["/media/attendance-1.webp"],
    outcomeSummary: "8+ screens & custom design system built in React",
    outcomeIsPlaceholder: false,
    liveUrl: null,
    repoUrl: null,
    overview:
      "A role-based college attendance platform (faculty, admin, and student) designed from usability research and implemented in React and Tailwind CSS for live demonstration.",
    problem:
      "Traditional classroom attendance suffered from proxy attendance and faculty alert fatigue, making it slow to spot absent or at-risk students early.",
    myRole:
      "End-to-end UI/UX design in Figma and front-end development in React and Tailwind CSS — covering usability research, design system creation across 8+ screens, and a working demo build. [PLACEHOLDER: confirm solo vs. team and exact timeframe.]",
    process: [
      {
        step: "01",
        title: "Structure daily priorities",
        detail:
          "Grouped the overview into three scannable KPIs (Total Attendance, Absences Today, Late Arrivals) above Today's Schedule and Critical Alerts so urgent action appears without scrolling.",
      },
      {
        step: "02",
        title: "Design filtering & logs",
        detail:
          "Built a dedicated Attendance Log with search and a slide-out filter panel covering intake, class type (Lecture, Tutorial, Practical), section, and date.",
      },
      {
        step: "03",
        title: "Surface at-risk trends",
        detail:
          "Created the Student Analytics screen highlighting students below the 75% threshold with semantic Critical / Warning / Good tags.",
      },
    ],
    decisions: [
      {
        title: "Semantic color restraint",
        detail:
          "Kept the dashboard chrome calm and neutral white so red/amber/green pills signal attendance status instantly instead of competing visually.",
      },
      {
        title: "Actionable schedule rows",
        detail:
          "Paired live session tags with direct Start Session controls right inside Today's Schedule to shorten the faculty workflow.",
      },
    ],
    outcome:
      "Built a reusable component library and custom design system spanning 8+ screens, plus a live-demonstrable React and Tailwind CSS front-end. [PLACEHOLDER: add course grade, faculty/peer feedback, or repo/live links.]",
    gallery: [
      {
        src: "/media/attendance-1.webp",
        alt: "Attendance System dashboard showing total attendance KPI cards, today's class schedule, and critical student alerts",
        caption: "Dashboard overview — daily KPIs, live schedule, and critical alerts.",
      },
      {
        src: "/media/attendance-2.webp",
        alt: "Attendance Log screen with search input, status badges, and an open filter drawer for intake, class type, section, and date",
        caption: "Attendance Log — searchable records with multi-facet filter drawer.",
      },
      {
        src: "/media/attendance-3.webp",
        alt: "Student Analytics view showing below-75% summary metrics and individual attendance percentage cards",
        caption: "Student Analytics — quick identification of students below 75%.",
      },
    ],
  },
  {
    slug: "melo-web-app",
    title: "melo Web App",
    subtitle: "Responsive Music Player Build",
    year: "2025",
    role: "Design & React Developer",
    tools: ["React", "JavaScript", "CSS"],
    layout: "dual-web",
    cardImages: ["/media/webapp-1.webp", "/media/webapp-2.webp"],
    outcomeSummary: "Live build at melo.prashantdeuja.com.np",
    outcomeIsPlaceholder: false,
    liveUrl: "https://melo.prashantdeuja.com.np",
    repoUrl: null,
    overview:
      "A dark-mode music web application built in React and JavaScript, featuring home recommendations, genre discovery, library collections, and a persistent mini-player bar.",
    problem:
      "[PLACEHOLDER] Describe why you built the web version of melo (e.g., translating your Figma music concept into working React state, audio controls, and responsive navigation).",
    myRole:
      "End-to-end UI design and React/JavaScript front-end build. [PLACEHOLDER: confirm solo build, duration, and any APIs or local mock data used.]",
    process: [
      {
        step: "01",
        title: "Component architecture",
        detail:
          "Split the app into reusable views (Home, Search/Browse, Library) anchored by a persistent bottom player bar and four-tab mobile navigation.",
      },
      {
        step: "02",
        title: "Dark-mode hierarchy",
        detail:
          "Paired a pure dark listening canvas with crisp white song titles, muted artist labels, and vivid genre tiles inside Browse.",
      },
      {
        step: "03",
        title: "Deploy & test on mobile",
        detail:
          "Published to melo.prashantdeuja.com.np and verified playback UI and thumb-zone tab navigation at mobile viewport widths.",
      },
    ],
    decisions: [
      {
        title: "Persistent mini-player",
        detail:
          "Anchored play/pause and track skip controls directly above the bottom navigation so playback stays reachable from any screen.",
      },
      {
        title: "Separate visual mode for Browse",
        detail:
          "Used distinct saturated genre tiles on Search to break up dark album lists and make scanning categories fast.",
      },
    ],
    outcome:
      "Deployed live at melo.prashantdeuja.com.np. [PLACEHOLDER: add real learnings, playback features implemented, GitHub repo link, or user feedback.]",
    gallery: [
      {
        src: "/media/webapp-1.webp",
        alt: "melo Web App home screen with recently played albums, popular songs list, and persistent mini-player",
        caption: "Home feed — quick resume row, popular tracks, and mini-player.",
      },
      {
        src: "/media/webapp-2.webp",
        alt: "melo Web App search and browse screen displaying Pop, Hip-Hop, Rock, Indie, Workout, and Chill genre cards",
        caption: "Search & Browse — color-coded genre discovery tiles.",
      },
      {
        src: "/media/webapp-3.webp",
        alt: "melo Web App library screen with an On Repeat banner and saved album cards",
        caption: "Your Library — featured repeat track and saved albums.",
      },
    ],
  },
  {
    slug: "courier-management-system",
    title: "Courier Management",
    subtitle: "On-the-Go Mobile App UI",
    year: "2025",
    role: "Mobile UI/UX Designer",
    tools: ["Figma", "Canva"],
    layout: "dual-phone",
    cardImages: ["/media/courier-2.webp", "/media/courier-3.webp"],
    outcomeSummary: "Status: Outcome / metric to be added",
    outcomeIsPlaceholder: true,
    liveUrl: null,
    repoUrl: null,
    overview:
      "A mobile UI/UX concept for the On-the-Go Courier Management System covering authentication, quick shipment actions, an operational dashboard, and an admin overview.",
    problem:
      "[PLACEHOLDER] Add the exact logistics/delivery problem you designed for (e.g., separating courier operator tasks from admin reporting inside one small mobile screen).",
    myRole:
      "Mobile UI/UX design and prototyping in Figma. [PLACEHOLDER: confirm solo/team and Figma link.]",
    process: [
      {
        step: "01",
        title: "Entry & quick actions",
        detail:
          "Reduced the welcome screen to two unmistakable primary actions: Start New Delivery and Track Shipment.",
      },
      {
        step: "02",
        title: "Main courier dashboard",
        detail:
          "Highlighted total shipments, pending orders, and a chronological Recent Activity Feed for rapid status checks on the move.",
      },
      {
        step: "03",
        title: "Admin overview view",
        detail:
          "Grouped high-level user counts, active/completed deliveries, and revenue charts into dark-navy summary cards.",
      },
    ],
    decisions: [
      {
        title: "Two-tap home workflow",
        detail:
          "Placed Start New Delivery and Track Shipment side-by-side right over the dark-navy header band so first-time users see core tasks immediately.",
      },
      {
        title: "Timeline activity feed",
        detail:
          "Used a vertical connector line between pickup, delivery, and special instructions to express delivery sequence visually.",
      },
    ],
    outcome:
      "[PLACEHOLDER] Add real outcomes, usability feedback, or specific improvements you noticed (e.g., contrast adjustments on cyan metric cards) after reviewing the prototype.",
    gallery: [
      {
        src: "/media/courier-2.webp",
        alt: "On-the-Go mobile welcome screen showing Start New Delivery and Track Shipment quick action cards",
        caption: "Welcome screen — focused two-action entry point.",
      },
      {
        src: "/media/courier-3.webp",
        alt: "On-the-Go main dashboard displaying Total Shipments, Pending Orders, Reply Costs, and Recent Activity Feed",
        caption: "Main Dashboard — shipment counts and chronological activity feed.",
      },
      {
        src: "/media/courier-4.webp",
        alt: "On-the-Go admin dashboard displaying user total, active shipments, completed deliveries chart, and revenue bars",
        caption: "Admin Dashboard — high-level operational snapshot.",
      },
      {
        src: "/media/courier-1.webp",
        alt: "On-the-Go login screen with email, password visibility toggle, and log in button",
        caption: "Sign-in screen — clean form with password visibility toggle.",
      },
    ],
  },
  {
    slug: "melo-mobile-ui",
    title: "melo Mobile UI",
    subtitle: "Music App Design Concept",
    year: "2025",
    role: "UI/UX Designer",
    tools: ["Figma", "Canva"],
    layout: "dual-phone",
    cardImages: ["/media/music-1.webp", "/media/music-4.webp"],
    outcomeSummary: "Gesture-first prototype & unified component library",
    outcomeIsPlaceholder: false,
    liveUrl: null,
    repoUrl: null,
    overview:
      "A complete dark-mode mobile music streaming UI concept (onboarding, home, player, and playlist) built with gesture-first navigation and a reusable component library.",
    problem:
      "[PLACEHOLDER] Note the specific user pain points you targeted (e.g., clutter in streaming home/player flows and one-handed mobile reachability).",
    myRole:
      "UI/UX design in Figma and Canva — designing flows from onboarding to playback, building a high-fidelity interactive prototype with micro-interactions for stakeholder demos, and maintaining a unified component library.",
    process: [
      {
        step: "01",
        title: "Home & quick resume",
        detail:
          "Structured the home feed around 'Pick up where you left', personalized mixes, and Popular songs with generous tap targets.",
      },
      {
        step: "02",
        title: "Search & recent artists",
        detail:
          "Combined recent artist/album shortcuts with 2×2 mood-mix cards so discovery works with minimal typing.",
      },
      {
        step: "03",
        title: "Album & now-playing focus",
        detail:
          "Stripped the now-playing view down to artwork atmosphere, track title, favorite/download actions, scrub bar, and three core playback buttons.",
      },
    ],
    decisions: [
      {
        title: "Three-tab mobile navigation",
        detail:
          "Kept bottom navigation strictly to Home, Search, and Library to reduce choice overload inside one-handed use.",
      },
      {
        title: "Unified playback accent",
        detail:
          "Reserved the soft periwinkle-indigo button tint exclusively for active playback controls and progress tracking.",
      },
    ],
    outcome:
      "Delivered an interactive high-fidelity prototype with micro-interactions for stakeholder demos and a reusable component library, later adapted into the live React web app (melo.prashantdeuja.com.np). [PLACEHOLDER: add Figma link or demo feedback.]",
    gallery: [
      {
        src: "/media/music-1.webp",
        alt: "melo mobile home screen with Pick up where you left cards, For you row, and Popular songs list",
        caption: "Home — quick resume, curated rows, and popular tracks.",
      },
      {
        src: "/media/music-2.webp",
        alt: "melo mobile search screen listing recent artists and genre mix tiles",
        caption: "Search — recent shortcuts and mood-based mixes.",
      },
      {
        src: "/media/music-3.webp",
        alt: "melo mobile album detail screen showing cover art, play trigger, and tracklist",
        caption: "Album view — clear track hierarchy with single play trigger.",
      },
      {
        src: "/media/music-4.webp",
        alt: "melo mobile now-playing screen with song metadata, progress scrubber, and playback controls",
        caption: "Now Playing — focused, thumb-friendly playback controls.",
      },
    ],
  },
];

export const capabilities = [
  {
    id: "uiux-design",
    title: "UI/UX Design",
    summary:
      "Designing clear, scalable interfaces for dashboards, mobile apps, and responsive websites.",
    details: [
      "User flows & information architecture",
      "Low-fidelity wireframes to high-fidelity prototypes",
      "Mobile-first & desktop dashboard layouts",
    ],
    tools: "Figma · Canva",
    preview: {
      src: "/media/music-1.webp",
      srcSecondary: "/media/music-4.webp",
      alt: "melo mobile app interface screens",
      kind: "phones",
    },
  },
  {
    id: "frontend-dev",
    title: "Front-end Development",
    summary:
      "Turning approved Figma files into fast, accessible, responsive web interfaces.",
    details: [
      "Semantic HTML5, modern CSS & Tailwind CSS",
      "Component-based React & JavaScript architecture",
      "Keyboard navigation & prefers-reduced-motion",
    ],
    tools: "React.js · Tailwind CSS · JavaScript",
    preview: {
      src: "/media/webapp-1.webp",
      srcSecondary: "/media/webapp-2.webp",
      alt: "melo React web application screens",
      kind: "web",
    },
  },
  {
    id: "design-systems",
    title: "Design Systems",
    summary:
      "Building consistent tokens, spacing scales, and reusable UI components that stay maintainable.",
    details: [
      "Colour tokens verified for WCAG 2.2 AA contrast",
      "8px spacing rhythm & modular typography scales",
      "Hover, focus, active, and disabled component states",
    ],
    tools: "Figma Variables · CSS Custom Properties",
    preview: {
      src: "/media/attendance-1.webp",
      alt: "Techspire College Attendance System dashboard",
      kind: "desktop",
    },
  },
  {
    id: "research-testing",
    title: "Research & Testing",
    summary:
      "Checking assumptions early through structured flows, task walkthroughs, and iteration.",
    details: [
      "Basic user research & problem framing",
      "Wireframe reviews & usability testing",
      "Heuristic and accessibility audits",
    ],
    tools: "Wireframing · Usability Testing · User Flows",
    preview: {
      src: "/media/courier-2.webp",
      srcSecondary: "/media/courier-3.webp",
      alt: "On-the-Go Courier Management mobile screens",
      kind: "phones",
    },
  },
];

export const skillsList = [
  "Wireframing",
  "User flows",
  "High-fidelity prototyping",
  "Responsive web design",
  "Mobile app design",
  "User research",
  "Usability testing",
  "Design systems",
];

export const stackGroups = [
  { label: "Languages", items: "JavaScript, HTML, CSS, Python, Java" },
  { label: "Frameworks", items: "React.js, Tailwind CSS" },
  { label: "Tools", items: "Figma, Canva, MySQL, Git, GitHub" },
];

export const timeline = [
  {
    date: "Sep 2024 — 2027",
    title: "BSc. Information Technology",
    org: "Techspire College · Kathmandu",
    note: "Fourth-semester student building a foundation in software systems, front-end development, and human-centered UI/UX design.",
  },
  {
    date: "2024",
    title: "+2 NEB Boards",
    org: "Rehdon College",
    note: "",
  },
  {
    date: "2022",
    title: "Secondary Education Examination (SEE)",
    org: "Manakamana English Boarding School · Lamjung",
    note: "",
  },
];

export const certifications = [
  { title: "Advanced UI/UX Design", issuer: "Non-Credit Course · Techspire College" },
  { title: "Basics of UI/UX Design", issuer: "Simplilearn" },
  { title: "Basic of Figma", issuer: "Simplilearn" },
  { title: "JS Basics", issuer: "Udemy" },
];
