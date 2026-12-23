import type { PageBlock, CaseStudyBlock } from "@/lib/validators/blocks";

export const DEFAULT_THEME_TOKENS = {
  colors: {
    "--color-ink": "#2C2926",
    "--color-ink-hover": "#3C3834",
    "--color-canvas": "#E7E4DD",
    "--color-surface": "#EFEAE2",
    "--color-surface-subtle": "#E0DCD3",
    "--color-grey": "#A7A197",
    "--color-border": "#D4CFC5",
    "--color-muted": "#56514B",
    "--color-muted-on-dark": "#BFB8AD",
    "--color-accent": "#F97316",
    "--color-accent-text": "#A8320A",
    "--color-accent-on-dark": "#FB923C",
    "--color-status-ok": "#15803D",
    "--color-status-bg": "#ABD8C1",
  },
  fonts: {
    display: "Archivo" as const,
    sans: "Plus Jakarta Sans" as const,
  },
  typeScale: {
    hero: "clamp(2.35rem, 12.2vw, 4.5rem)",
    h1: "clamp(2.25rem, 4.8vw, 4rem)",
    h2: "clamp(2rem, 3.6vw, 3rem)",
    h3: "clamp(1.25rem, 1.8vw, 1.5rem)",
    body: "1rem",
    sm: "0.875rem",
    xs: "0.75rem",
  },
  spacing: {
    "--space-1": "4px",
    "--space-2": "8px",
    "--space-3": "16px",
    "--space-4": "24px",
    "--space-5": "32px",
    "--space-6": "48px",
    "--space-7": "64px",
    "--space-8": "96px",
    "--space-9": "128px",
  },
  radii: {
    "--radius-sm": "10px",
    "--radius-md": "16px",
    "--radius-lg": "22px",
    "--radius-pill": "9999px",
  },
  shadows: {
    "--shadow-xs":
      "3px 3px 6px rgba(110, 102, 88, 0.28), -3px -3px 6px rgba(255, 253, 248, 0.80)",
    "--shadow-sm":
      "3px 3px 6px rgba(110, 102, 88, 0.28), -3px -3px 6px rgba(255, 253, 248, 0.80)",
    "--shadow-md":
      "6px 6px 13px rgba(110, 102, 88, 0.28), -6px -6px 13px rgba(255, 253, 248, 0.80)",
    "--shadow-frame":
      "10px 10px 22px rgba(110, 102, 88, 0.28), -9px -9px 20px rgba(255, 254, 250, 0.94)",
    "--shadow-frame-hover":
      "14px 14px 28px rgba(88, 80, 66, 0.36), -12px -12px 24px rgba(255, 254, 250, 0.94)",
    "--shadow-dark-pill":
      "12px 14px 28px rgba(40, 36, 30, 0.28), -8px -8px 20px rgba(255, 253, 248, 0.80)",
    "--shadow-dark-pill-hover":
      "14px 16px 32px rgba(40, 36, 30, 0.34), -8px -8px 22px rgba(255, 253, 248, 0.80)",
    "--shadow-dark-slab":
      "12px 14px 28px rgba(40, 36, 30, 0.28), -8px -8px 20px rgba(255, 253, 248, 0.80)",
    "--shadow-float": "0 22px 44px rgba(0, 0, 0, 0.32)",
  },
  containerMax: "1280px",
  customCssRaw: "",
};

export const DEFAULT_SITE_SETTINGS = {
  siteName: "Prashant Deuja — UI/UX Designer & Front-end Developer",
  monogram: "PD",
  firstName: "PRASHANT",
  lastName: "DEUJA",
  roleTitle: "UI/UX Designer & Front-end Developer",
  valueProp:
    "Clear digital interfaces designed in Figma and built with React and Tailwind.",
  location: "Kathmandu, Nepal",
  email: "deujaprashant21@gmail.com",
  availabilityLabel: "Open to internships",
  availabilityEnabled: true,
  faviconUrl: "/favicon.svg",
  defaultOgImageUrl: "/og-image.png",
  canonicalUrl: "https://prashantdeuja.com.np/",
  language: "en",
  analyticsId: "",
  robotsTxt: "User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n",
  copyrightText: "© 2026 Prashant Deuja",
};

export const DEFAULT_NAV_ITEMS = [
  {
    location: "header" as const,
    label: "Work",
    href: "#work",
    iconName: "" as const,
    isCta: false,
    showCountFrom: "work" as const,
    openNewTab: false,
    sortOrder: 0,
    visible: true,
  },
  {
    location: "header" as const,
    label: "Process",
    href: "#process",
    iconName: "" as const,
    isCta: false,
    showCountFrom: "process" as const,
    openNewTab: false,
    sortOrder: 1,
    visible: true,
  },
  {
    location: "header" as const,
    label: "About",
    href: "#about",
    iconName: "" as const,
    isCta: false,
    showCountFrom: null,
    openNewTab: false,
    sortOrder: 2,
    visible: true,
  },
  {
    location: "header" as const,
    label: "Contact",
    href: "#contact",
    iconName: "message-square" as const,
    isCta: true,
    showCountFrom: null,
    openNewTab: false,
    sortOrder: 3,
    visible: true,
  },
];

export const DEFAULT_SOCIAL_LINKS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/prashant-deuja-16a899339",
    iconName: "linkedin" as const,
    placement: "both" as const,
    sortOrder: 0,
    visible: true,
  },
  {
    label: "GitHub",
    href: "https://github.com/Prashant471-cmd",
    iconName: "github" as const,
    placement: "both" as const,
    sortOrder: 1,
    visible: true,
  },
  {
    label: "Email",
    href: "mailto:deujaprashant21@gmail.com",
    iconName: "mail" as const,
    placement: "both" as const,
    sortOrder: 2,
    visible: true,
  },
];

export const DEFAULT_HOME_BLOCKS: PageBlock[] = [
  {
    id: "home-hero",
    type: "hero",
    visible: true,
    variant: "default",
    background: "canvas",
    spacingTop: "md",
    spacingBottom: "none",
    revealEnabled: false,
    revealDurationMs: 600,
    revealStyle: "none",
    data: {
      firstName: "PRASHANT",
      lastName: "DEUJA",
      role: "UI/UX Designer & Front-end Developer",
      valueProp:
        "Clear digital interfaces designed in Figma and built with React and Tailwind.",
      ctaLabel: "View my work",
      ctaHref: "#work",
      ctaIcon: "layout-grid",
      portraitUrl: "/media/portrait-hero.webp",
      portraitSmUrl: "/media/portrait-hero-sm.webp",
      portraitAlt: "Portrait of Prashant Deuja, UI/UX designer and front-end developer",
    },
  },
  {
    id: "home-work",
    type: "case_study_grid",
    visible: true,
    variant: "default",
    background: "canvas",
    spacingTop: "md",
    spacingBottom: "md",
    revealEnabled: true,
    revealDurationMs: 600,
    revealStyle: "fade-up",
    data: {
      heading: "Selected work",
      subtitle:
        "Four real projects across college dashboards, mobile apps, and a live React music player.",
      showCount: true,
      onlyFeatured: true,
    },
  },
  {
    id: "home-process",
    type: "skills",
    visible: true,
    variant: "default",
    background: "subtle",
    spacingTop: "md",
    spacingBottom: "md",
    revealEnabled: true,
    revealDurationMs: 600,
    revealStyle: "fade-up",
    data: {
      heading: "Skills & process",
      subtitle:
        "Select a discipline to see how I approach the work, the tools I use, and an example from my projects.",
      items: [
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
          previewKind: "phones",
          previewPrimaryUrl: "/media/music-1.webp",
          previewSecondaryUrl: "/media/music-4.webp",
          previewAlt: "melo mobile app interface screens",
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
          previewKind: "web",
          previewPrimaryUrl: "/media/webapp-1.webp",
          previewSecondaryUrl: "/media/webapp-2.webp",
          previewAlt: "melo React web application screens",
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
          previewKind: "desktop",
          previewPrimaryUrl: "/media/attendance-1.webp",
          previewSecondaryUrl: "",
          previewAlt: "Techspire College Attendance System dashboard",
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
          previewKind: "phones",
          previewPrimaryUrl: "/media/courier-2.webp",
          previewSecondaryUrl: "/media/courier-3.webp",
          previewAlt: "On-the-Go Courier Management mobile screens",
        },
      ],
    },
  },
  {
    id: "home-about",
    type: "about",
    visible: true,
    variant: "split",
    background: "canvas",
    spacingTop: "md",
    spacingBottom: "md",
    revealEnabled: true,
    revealDurationMs: 600,
    revealStyle: "fade-up",
    data: {
      heading: "About & journey",
      lead: "Mobile-first, accessible interfaces from research to React.",
      paragraphs: [
        "I am a fourth-semester BSc. Information Technology student at Techspire College in Kathmandu, focused on user-centered design across research, wireframing, and high-fidelity prototyping.",
        "I work with Figma and Canva to shape clear interfaces and design systems, then bring them into responsive, accessible front-end builds using React, JavaScript, HTML, CSS, and Tailwind CSS.",
      ],
      resumeLabel: "Resume PDF link [PLACEHOLDER — upload PDF]",
      resumeUrl: null,
      skillsTitle: "Core focus areas",
      skills: [
        "Wireframing",
        "User flows",
        "High-fidelity prototyping",
        "Responsive web design",
        "Mobile app design",
        "User research",
        "Usability testing",
        "Design systems",
      ],
      timeline: [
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
      ],
      certificationsTitle: "Certifications & achievements",
      certifications: [
        { title: "Advanced UI/UX Design", issuer: "Non-Credit Course · Techspire College" },
        { title: "Basics of UI/UX Design", issuer: "Simplilearn" },
        { title: "Basic of Figma", issuer: "Simplilearn" },
        { title: "JS Basics", issuer: "Udemy" },
      ],
      stackGroups: [
        { label: "Languages", items: "JavaScript, HTML, CSS, Python, Java" },
        { label: "Frameworks", items: "React.js, Tailwind CSS" },
        { label: "Tools", items: "Figma, Canva, MySQL, Git, GitHub" },
      ],
    },
  },
  {
    id: "home-cta",
    type: "cta",
    visible: true,
    variant: "centered",
    background: "subtle",
    spacingTop: "lg",
    spacingBottom: "lg",
    revealEnabled: true,
    revealDurationMs: 600,
    revealStyle: "fade-up",
    data: {
      showAvailability: true,
      heading: "Have a role or project in mind?",
      body: "Let's build something clear and genuinely useful. Reach out for internships, junior roles, or thoughtful collaborations.",
      primaryLabel: "Email me",
      primaryHref: "mailto:deujaprashant21@gmail.com",
      primaryIcon: "send",
      showCopyEmail: true,
    },
  },
  {
    id: "home-contact-form",
    type: "contact_form",
    visible: true,
    variant: "default",
    background: "canvas",
    spacingTop: "md",
    spacingBottom: "lg",
    revealEnabled: true,
    revealDurationMs: 600,
    revealStyle: "fade-up",
    data: {
      heading: "Send a message",
      subtitle:
        "Messages sent here go straight to my private portfolio inbox. Prefer email? Use the button above.",
      submitLabel: "Send message",
    },
  },
];

export interface SeedCaseStudy {
  slug: string;
  title: string;
  subtitle: string;
  year: string;
  role: string;
  timeline: string;
  tools: string[];
  cardLayout: "desktop" | "dual-web" | "dual-phone";
  cardImages: Array<{ url: string; alt: string; width?: number; height?: number }>;
  overview: string;
  outcomeSummary: string;
  outcomeIsPlaceholder: boolean;
  liveUrl: string | null;
  repoUrl: string | null;
  figmaUrl: string | null;
  status: "published" | "draft";
  featured: boolean;
  sortOrder: number;
  blocks: CaseStudyBlock[];
}

export const DEFAULT_CASE_STUDIES: SeedCaseStudy[] = [
  {
    slug: "attendance-system",
    title: "Attendance System",
    subtitle: "Techspire College Dashboard",
    year: "2026",
    role: "UI/UX & Front-end",
    timeline: "2026",
    tools: ["Figma", "React", "Tailwind CSS"],
    cardLayout: "desktop",
    cardImages: [
      {
        url: "/media/attendance-1.webp",
        alt: "Attendance System dashboard overview",
        width: 1360,
        height: 626,
      },
    ],
    overview:
      "A role-based college attendance platform (faculty, admin, and student) designed from usability research and implemented in React and Tailwind CSS for live demonstration.",
    outcomeSummary: "8+ screens & custom design system built in React",
    outcomeIsPlaceholder: false,
    liveUrl: null,
    repoUrl: null,
    figmaUrl: null,
    status: "published",
    featured: true,
    sortOrder: 0,
    blocks: [
      {
        id: "att-gallery",
        type: "gallery",
        heading: "",
        autoplay: true,
        intervalMs: 2000,
        transition: "fade",
        images: [
          {
            url: "/media/attendance-1.webp",
            alt: "Attendance System dashboard showing total attendance KPI cards, today's class schedule, and critical student alerts",
            caption: "Dashboard overview — daily KPIs, live schedule, and critical alerts.",
          },
          {
            url: "/media/attendance-2.webp",
            alt: "Attendance Log screen with search input, status badges, and an open filter drawer",
            caption: "Attendance Log — searchable records with multi-facet filter drawer.",
          },
          {
            url: "/media/attendance-3.webp",
            alt: "Student Analytics view showing below-75% summary metrics and individual cards",
            caption: "Student Analytics — quick identification of students below 75%.",
          },
        ],
      },
      {
        id: "att-problem",
        type: "text",
        number: "01",
        heading: "Problem",
        html: "<p>Traditional classroom attendance suffered from proxy attendance and faculty alert fatigue, making it slow to spot absent or at-risk students early.</p>",
      },
      {
        id: "att-role",
        type: "text",
        number: "02",
        heading: "My role",
        html: "<p>End-to-end UI/UX design in Figma and front-end development in React and Tailwind CSS — covering usability research, design system creation across 8+ screens, and a working demo build.</p>",
      },
      {
        id: "att-process",
        type: "process_steps",
        number: "03",
        heading: "Process",
        steps: [
          {
            step: "01",
            title: "Structure daily priorities",
            detail:
              "Grouped the overview into three scannable KPIs above Today's Schedule and Critical Alerts so urgent action appears without scrolling.",
          },
          {
            step: "02",
            title: "Design filtering & logs",
            detail:
              "Built a dedicated Attendance Log with search and a slide-out filter panel covering intake, class type, section, and date.",
          },
          {
            step: "03",
            title: "Surface at-risk trends",
            detail:
              "Created the Student Analytics screen highlighting students below the 75% threshold with semantic Critical / Warning / Good tags.",
          },
        ],
      },
      {
        id: "att-decisions",
        type: "text",
        number: "04",
        heading: "Key decisions",
        html: "<p><strong>Semantic color restraint:</strong> Kept the dashboard chrome calm and neutral white so red/amber/green pills signal attendance status instantly.</p><p><strong>Actionable schedule rows:</strong> Paired live session tags with direct Start Session controls right inside Today's Schedule.</p>",
      },
      {
        id: "att-outcome",
        type: "text",
        number: "05",
        heading: "Outcome & learnings",
        html: "<p>Built a reusable component library and custom design system spanning 8+ screens, plus a live-demonstrable React and Tailwind CSS front-end.</p>",
      },
    ],
  },
  {
    slug: "melo-web-app",
    title: "melo Web App",
    subtitle: "Responsive Music Player Build",
    year: "2025",
    role: "Design & React Developer",
    timeline: "2025",
    tools: ["React", "JavaScript", "CSS"],
    cardLayout: "dual-web",
    cardImages: [
      { url: "/media/webapp-1.webp", alt: "melo Web App home screen", width: 700, height: 867 },
      { url: "/media/webapp-2.webp", alt: "melo Web App browse screen", width: 716, height: 867 },
    ],
    overview:
      "A dark-mode music web application built in React and JavaScript, featuring home recommendations, genre discovery, library collections, and a persistent mini-player bar.",
    outcomeSummary: "Live build at melo.prashantdeuja.com.np",
    outcomeIsPlaceholder: false,
    liveUrl: "https://melo.prashantdeuja.com.np",
    repoUrl: null,
    figmaUrl: null,
    status: "published",
    featured: true,
    sortOrder: 1,
    blocks: [
      {
        id: "mw-gallery",
        type: "gallery",
        heading: "",
        autoplay: true,
        intervalMs: 2000,
        transition: "fade",
        images: [
          {
            url: "/media/webapp-1.webp",
            alt: "melo Web App home screen with recently played albums and mini-player",
            caption: "Home feed — quick resume row, popular tracks, and mini-player.",
          },
          {
            url: "/media/webapp-2.webp",
            alt: "melo Web App search and browse screen displaying genre cards",
            caption: "Search & Browse — color-coded genre discovery tiles.",
          },
          {
            url: "/media/webapp-3.webp",
            alt: "melo Web App library screen with On Repeat banner and saved albums",
            caption: "Your Library — featured repeat track and saved albums.",
          },
        ],
      },
      {
        id: "mw-problem",
        type: "text",
        number: "01",
        heading: "Problem",
        html: "<p>Translating the mobile music concept into a responsive React web experience with working playback state and uncluttered navigation.</p>",
      },
      {
        id: "mw-role",
        type: "text",
        number: "02",
        heading: "My role",
        html: "<p>End-to-end UI design and React/JavaScript front-end build deployed to melo.prashantdeuja.com.np.</p>",
      },
      {
        id: "mw-process",
        type: "process_steps",
        number: "03",
        heading: "Process",
        steps: [
          {
            step: "01",
            title: "Component architecture",
            detail:
              "Split the app into reusable Home, Search/Browse, and Library views anchored by a persistent bottom player bar.",
          },
          {
            step: "02",
            title: "Dark-mode hierarchy",
            detail:
              "Paired a dark listening canvas with crisp song titles, muted artist labels, and vivid genre tiles inside Browse.",
          },
          {
            step: "03",
            title: "Deploy & test on mobile",
            detail:
              "Published to melo.prashantdeuja.com.np and verified playback controls and bottom-tab reachability.",
          },
        ],
      },
      {
        id: "mw-outcome",
        type: "text",
        number: "04",
        heading: "Outcome",
        html: "<p>Deployed live at <a href=\"https://melo.prashantdeuja.com.np\" target=\"_blank\" rel=\"noopener noreferrer\">melo.prashantdeuja.com.np</a> with playback and browsing features.</p>",
      },
    ],
  },
  {
    slug: "courier-management-system",
    title: "Courier Management",
    subtitle: "On-the-Go Mobile App UI",
    year: "2025",
    role: "Mobile UI/UX Designer",
    timeline: "2025",
    tools: ["Figma", "Canva"],
    cardLayout: "dual-phone",
    cardImages: [
      { url: "/media/courier-2.webp", alt: "On-the-Go welcome screen", width: 395, height: 820 },
      { url: "/media/courier-3.webp", alt: "On-the-Go main dashboard", width: 393, height: 820 },
    ],
    overview:
      "A mobile UI/UX concept for the On-the-Go Courier Management System covering authentication, quick shipment actions, an operational dashboard, and an admin overview.",
    outcomeSummary: "Status: Outcome / metric to be added",
    outcomeIsPlaceholder: true,
    liveUrl: null,
    repoUrl: null,
    figmaUrl: null,
    status: "published",
    featured: true,
    sortOrder: 2,
    blocks: [
      {
        id: "cm-gallery",
        type: "gallery",
        heading: "",
        autoplay: true,
        intervalMs: 2000,
        transition: "fade",
        images: [
          {
            url: "/media/courier-2.webp",
            alt: "On-the-Go mobile welcome screen showing Start New Delivery and Track Shipment",
            caption: "Welcome screen — focused two-action entry point.",
          },
          {
            url: "/media/courier-3.webp",
            alt: "On-the-Go main dashboard with shipment KPIs and activity feed",
            caption: "Main Dashboard — shipment counts and chronological activity feed.",
          },
          {
            url: "/media/courier-4.webp",
            alt: "On-the-Go admin dashboard with completed delivery and revenue charts",
            caption: "Admin Dashboard — high-level operational snapshot.",
          },
          {
            url: "/media/courier-1.webp",
            alt: "On-the-Go login screen with password visibility toggle",
            caption: "Sign-in screen — clean form with password visibility toggle.",
          },
        ],
      },
      {
        id: "cm-problem",
        type: "text",
        number: "01",
        heading: "Problem",
        html: "<p>[PLACEHOLDER] Add the exact logistics/delivery problem you designed for.</p>",
      },
      {
        id: "cm-process",
        type: "process_steps",
        number: "02",
        heading: "Process",
        steps: [
          {
            step: "01",
            title: "Entry & quick actions",
            detail:
              "Reduced the welcome screen to Start New Delivery and Track Shipment.",
          },
          {
            step: "02",
            title: "Main courier dashboard",
            detail:
              "Highlighted total shipments, pending orders, and a chronological activity feed.",
          },
          {
            step: "03",
            title: "Admin overview",
            detail:
              "Grouped user counts, active/completed deliveries, and revenue summaries into navy cards.",
          },
        ],
      },
    ],
  },
  {
    slug: "melo-mobile-ui",
    title: "melo Mobile UI",
    subtitle: "Music App Design Concept",
    year: "2025",
    role: "UI/UX Designer",
    timeline: "2025",
    tools: ["Figma", "Canva"],
    cardLayout: "dual-phone",
    cardImages: [
      { url: "/media/music-1.webp", alt: "melo mobile home screen", width: 395, height: 820 },
      { url: "/media/music-4.webp", alt: "melo mobile now-playing screen", width: 396, height: 820 },
    ],
    overview:
      "A complete dark-mode mobile music streaming UI concept (onboarding, home, player, and playlist) built with gesture-first navigation and a reusable component library.",
    outcomeSummary: "Gesture-first prototype & unified component library",
    outcomeIsPlaceholder: false,
    liveUrl: null,
    repoUrl: null,
    figmaUrl: null,
    status: "published",
    featured: true,
    sortOrder: 3,
    blocks: [
      {
        id: "mm-gallery",
        type: "gallery",
        heading: "",
        autoplay: true,
        intervalMs: 2000,
        transition: "fade",
        images: [
          {
            url: "/media/music-1.webp",
            alt: "melo mobile home screen",
            caption: "Home — quick resume, curated rows, and popular tracks.",
          },
          {
            url: "/media/music-2.webp",
            alt: "melo mobile search screen",
            caption: "Search — recent shortcuts and mood-based mixes.",
          },
          {
            url: "/media/music-3.webp",
            alt: "melo mobile album detail screen",
            caption: "Album view — clear track hierarchy with single play trigger.",
          },
          {
            url: "/media/music-4.webp",
            alt: "melo mobile now-playing screen",
            caption: "Now Playing — focused, thumb-friendly playback controls.",
          },
        ],
      },
      {
        id: "mm-role",
        type: "text",
        number: "01",
        heading: "My role",
        html: "<p>UI/UX design in Figma and Canva — designing flows from onboarding to playback, building an interactive prototype with micro-interactions for stakeholder demos, and maintaining a unified component library.</p>",
      },
      {
        id: "mm-outcome",
        type: "text",
        number: "02",
        heading: "Outcome",
        html: "<p>Delivered a high-fidelity gesture-first prototype and component library later adapted into the live React web app (melo.prashantdeuja.com.np).</p>",
      },
    ],
  },
  // Additional resume projects seeded cleanly as DRAFTS until screenshots/links are uploaded
  {
    slug: "dotm-website-redesign",
    title: "DOTM Website Redesign",
    subtitle: "Department of Transport Management",
    year: "2026",
    role: "UI/UX Designer",
    timeline: "2026",
    tools: ["Figma"],
    cardLayout: "desktop",
    cardImages: [],
    overview:
      "Redesigned the Department of Transport Management website from wireframes to high-fidelity responsive UI with a reusable component system and interactive Figma prototype.",
    outcomeSummary: "Draft — upload screenshots from admin media library",
    outcomeIsPlaceholder: true,
    liveUrl: null,
    repoUrl: null,
    figmaUrl: null,
    status: "draft",
    featured: false,
    sortOrder: 4,
    blocks: [
      {
        id: "dotm-overview",
        type: "text",
        number: "01",
        heading: "Project notes (from resume)",
        html: "<ul><li>Redesigned the Department of Transport Management website from wireframes to high-fidelity responsive UI.</li><li>Built a reusable component system with variants and interaction states for consistent design across pages.</li><li>Created a complete interactive Figma prototype covering navigation, user flows, and key interactions.</li></ul>",
      },
    ],
  },
  {
    slug: "tmtn-travel-website",
    title: "TMTN — Take me to Nepal",
    subtitle: "Tour & Travel Agency Website",
    year: "2026",
    role: "UI/UX Designer",
    timeline: "2026",
    tools: ["Figma"],
    cardLayout: "desktop",
    cardImages: [],
    overview:
      "Full landing page UX redesign for Take me to Nepal, a tour and travel agency website.",
    outcomeSummary: "Draft — upload screenshots & add case study details",
    outcomeIsPlaceholder: true,
    liveUrl: null,
    repoUrl: null,
    figmaUrl: null,
    status: "draft",
    featured: false,
    sortOrder: 5,
    blocks: [
      {
        id: "tmtn-overview",
        type: "text",
        number: "01",
        heading: "Project notes (from resume)",
        html: "<p>Redesigned the full landing page to improve user experience, hierarchy, and clarity. Upload screenshots and Figma embeds here before publishing.</p>",
      },
    ],
  },
  {
    slug: "restaurant-website",
    title: "Restaurant Website",
    subtitle: "Responsive Web Design",
    year: "2025",
    role: "UI/UX Designer",
    timeline: "2025",
    tools: ["Figma", "Canva"],
    cardLayout: "desktop",
    cardImages: [],
    overview:
      "Wireframed and prototyped a responsive restaurant website covering menu, reservations, and contact — improving menu discoverability through iterative layout testing.",
    outcomeSummary: "Draft — upload screenshots & add case study details",
    outcomeIsPlaceholder: true,
    liveUrl: null,
    repoUrl: null,
    figmaUrl: null,
    status: "draft",
    featured: false,
    sortOrder: 6,
    blocks: [
      {
        id: "rest-overview",
        type: "text",
        number: "01",
        heading: "Project notes (from resume)",
        html: "<ul><li>Wireframed and prototyped a responsive restaurant website (menu, reservations, contact).</li><li>Improved menu discoverability through iterative layout testing.</li></ul>",
      },
    ],
  },
];

export const DEFAULT_MEDIA_ASSETS = [
  { key: "seed-portrait-hero", file: "portrait-hero.webp", w: 859, h: 1100, alt: "Portrait of Prashant Deuja", tags: ["portrait", "hero"] },
  { key: "seed-portrait-hero-sm", file: "portrait-hero-sm.webp", w: 531, h: 680, alt: "Portrait of Prashant Deuja (mobile)", tags: ["portrait", "hero"] },
  { key: "seed-portrait-avatar", file: "portrait-avatar.webp", w: 160, h: 160, alt: "Avatar of Prashant Deuja", tags: ["portrait", "avatar"] },
  { key: "seed-attendance-1", file: "attendance-1.webp", w: 1360, h: 626, alt: "Attendance System dashboard overview", tags: ["attendance", "dashboard"] },
  { key: "seed-attendance-2", file: "attendance-2.webp", w: 1360, h: 626, alt: "Attendance Log screen with filters", tags: ["attendance", "dashboard"] },
  { key: "seed-attendance-3", file: "attendance-3.webp", w: 1360, h: 626, alt: "Student Analytics view", tags: ["attendance", "dashboard"] },
  { key: "seed-webapp-1", file: "webapp-1.webp", w: 700, h: 867, alt: "melo Web App home screen", tags: ["melo", "web"] },
  { key: "seed-webapp-2", file: "webapp-2.webp", w: 716, h: 867, alt: "melo Web App browse screen", tags: ["melo", "web"] },
  { key: "seed-webapp-3", file: "webapp-3.webp", w: 696, h: 866, alt: "melo Web App library screen", tags: ["melo", "web"] },
  { key: "seed-courier-1", file: "courier-1.webp", w: 394, h: 820, alt: "On-the-Go login screen", tags: ["courier", "mobile"] },
  { key: "seed-courier-2", file: "courier-2.webp", w: 395, h: 820, alt: "On-the-Go welcome screen", tags: ["courier", "mobile"] },
  { key: "seed-courier-3", file: "courier-3.webp", w: 393, h: 820, alt: "On-the-Go main dashboard", tags: ["courier", "mobile"] },
  { key: "seed-courier-4", file: "courier-4.webp", w: 394, h: 820, alt: "On-the-Go admin dashboard", tags: ["courier", "mobile"] },
  { key: "seed-music-1", file: "music-1.webp", w: 395, h: 820, alt: "melo mobile home screen", tags: ["melo", "mobile"] },
  { key: "seed-music-2", file: "music-2.webp", w: 395, h: 820, alt: "melo mobile search screen", tags: ["melo", "mobile"] },
  { key: "seed-music-3", file: "music-3.webp", w: 394, h: 820, alt: "melo mobile album view", tags: ["melo", "mobile"] },
  { key: "seed-music-4", file: "music-4.webp", w: 396, h: 820, alt: "melo mobile now-playing screen", tags: ["melo", "mobile"] },
];
