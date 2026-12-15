// Company details, team members, projects and documents for the PixelPath Technologies website.
// Edit this file to change names, roles, links or contact details.

export const COMPANY = {
  name: 'PixelPath Technologies',
  short: 'PixelPath',
  sub: 'Technologies',
  legal: 'PixelPath Technologies',
  mark: 'PP', // letters shown in the logo badge
  motto: 'We research. We design. We build.',
  location: 'Upperhill, Nairobi, Kenya',
  coverage: 'Multiple counties in Kenya',
  founded: '2026',
  description:
    'PixelPath Technologies is a software company that designs and builds human-centred web and mobile systems. ' +
    'We start with research into the people who will use a product, test our designs with them, and ship accessible software that works on everyday phones and connections.',
  presence:
    'This website is our online home. It holds our portfolio, our project documents, our developer profiles and live versions of the systems we build, so clients can see and try our work without installing anything.',
  email: 'hello@pixelpath.co.ke', // replace with the group's real address
  address: 'Upperhill, Nairobi, Kenya',
  hours: 'Monday to Friday, 8:00 am to 5:00 pm',
  social: [
    { label: 'GitHub', href: 'https://github.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  ],
  course: 'BIT 2305 Human-Computer Interaction Group Project 2026',
};

// Used by the project pages.
export const GROUP = {
  problem:
    'Farmers and produce traders lose perishable produce because they cannot plan or manage shared cold storage. ' +
    'Information about requirements, availability, inspection outcomes, crate allocation, charges and produce status is held by facility staff and spread across phone calls, conversations and separate records.',
  statement:
    'Farmers and produce traders need a way to plan and manage shared cold storage for perishable produce quickly and confidently, because information about requirements, availability, inspection outcomes, crate allocation, charges and produce status is currently held by facility staff and spread across phone calls, conversations and separate records. ' +
    'The current approach is inadequate because customers cannot check capacity or costs before travelling, cannot see the status of their produce, and staff cannot rely on one consistent record of intake, capacity and collection. ' +
    'Our system addresses this with a user-centred interface that gives produce owners and authorised staff clear information, visible progress, fewer avoidable errors and access to human support.',
};

// Replace each social link with the member's own profile (e.g. https://github.com/username).
const social = (id) => ({
  github: 'https://github.com/',
  linkedin: 'https://www.linkedin.com/',
  portfolio: `/site/team/${id}`,
  instagram: 'https://www.instagram.com/',
});

export const TEAM = [
  {
    id: 'ireri-mark-muthoni',
    social: social('ireri-mark-muthoni'),
    name: 'Ireri Mark Muthoni',
    initials: 'IM',
    reg: 'SCT221-0098/2023',
    position: 'Chief Executive Officer (CEO)',
    department: 'Leadership and Research',
    reportsTo: null,
    role: 'Project Lead & UX Researcher',
    summary: 'Leads the company\'s projects and the research that shapes every design decision.',
    bio: [
      'As CEO, Ireri Mark Muthoni sets the direction of PixelPath Technologies and leads its projects, keeping the team aligned on goals, scope and deadlines. Ireri plans each piece of research and makes sure the voice of real users reaches every design review.',
      'On the Cold Storage Management System, Ireri led the desk research on post-harvest loss in Kenyan horticulture and the review of existing cold-storage services, and turned the findings into the personas and the problem statement that guided the rest of the project.',
    ],
    skills: ['Desk research', 'Service review', 'Personas and scenarios', 'Project planning', 'Problem framing'],
    contributions: [
      'Led the desk research on post-harvest loss and the Makueni mango value chain',
      'Reviewed ColdHubs, SokoFresh and the manual facility process',
      'Mapped users, stakeholders and the context of use',
      'Wrote the personas (Mwikali, Otieno, Wanjiru) and the problem statement',
    ],
  },
  {
    id: 'iddy-chesire',
    social: social('iddy-chesire'),
    name: 'Iddy Chesire',
    initials: 'IC',
    reg: 'SCT221-0119/2023',
    position: 'Chief Technology Officer (CTO)',
    department: 'Engineering',
    reportsTo: 'ireri-mark-muthoni',
    role: 'Lead Frontend Developer',
    summary: 'Builds fast, accessible web systems that work on everyday phones and connections.',
    bio: [
      'As CTO, Iddy Chesire leads engineering at PixelPath Technologies, turning designs into working, responsive software. Iddy focuses on performance on low-cost devices, resilience on poor connections, and accessibility built into every component.',
      'On the Cold Storage Management System, Iddy built the interactive prototype in React, including the guided booking workflow, the staff intake and allocation screens and the error-recovery paths, and also built this company website.',
    ],
    skills: ['React', 'JavaScript', 'Responsive layout', 'Accessibility (WCAG 2.2)', 'Performance'],
    contributions: [
      'Built the interactive Cold Storage prototype in React',
      'Implemented saved drafts and saved / pending / failed states for poor connections',
      'Implemented the capacity-conflict recovery and Retry after a failed booking',
      'Built and maintains the PixelPath Technologies website',
    ],
  },
  {
    id: 'denis-mwedia',
    social: social('denis-mwedia'),
    name: 'Denis Mwedia',
    initials: 'DM',
    reg: 'SCT221-0091/2023',
    position: 'Head of Design',
    department: 'Design',
    reportsTo: 'ireri-mark-muthoni',
    role: 'UI/UX & Interaction Designer',
    summary: 'Turns research into interfaces: flows, wireframes and the visual design system.',
    bio: [
      'As Head of Design, Denis Mwedia leads how people move through our products, from the first sketch to the finished visual design. Denis works in quick cycles of sketching, wireframing and testing, and cares about clear hierarchy, readable type and calm, consistent interfaces.',
      'On the Cold Storage Management System, Denis produced the three alternative designs, ran the comparison against design principles, and designed the screens and visual language of the final prototype.',
    ],
    skills: ['Wireframing', 'Interaction design', 'Visual design', 'Design systems', 'Prototyping in Figma'],
    contributions: [
      'Designed the dashboard-first, guided workflow and service-first alternatives for desktop and mobile',
      'Led the evaluation of the alternatives against design principles',
      'Designed the screens, colours and typography of the final prototype',
      'Designed the project presentation',
    ],
  },
  {
    id: 'jeremiah-nzai',
    social: social('jeremiah-nzai'),
    name: 'Jeremiah Nzai',
    initials: 'JN',
    reg: 'SCT221-0092/2023',
    position: 'Head of Quality and Accessibility',
    department: 'Quality and Accessibility',
    reportsTo: 'ireri-mark-muthoni',
    role: 'Usability & Accessibility Analyst',
    summary: 'Defines requirements and makes sure every design is tested with the people it serves.',
    bio: [
      'As Head of Quality and Accessibility, Jeremiah Nzai turns user needs into clear requirements and checks that our products meet them. Jeremiah plans our evaluations, from heuristic reviews and accessibility audits to usability tests, and turns the results into prioritised fixes.',
      'On the Cold Storage Management System, Jeremiah led the task, domain and technology analysis, wrote the 25 prioritised requirements, ran the cognitive walkthrough of the prototype and designed the evaluation plan.',
    ],
    skills: ['Requirements analysis', 'Task analysis (HTA, CTA)', 'Cognitive walkthrough', 'Accessibility audits', 'Evaluation planning'],
    contributions: [
      'Led the HTA and CTA of the customer and staff tasks',
      'Led the domain analysis and technology review',
      'Wrote and prioritised the 25 system requirements',
      'Ran the cognitive walkthrough and designed the evaluation plan',
    ],
  },
];

export const memberById = (id) => TEAM.find((m) => m.id === id);
export const LEADER = TEAM.find((m) => !m.reportsTo);
export const reportsOf = (id) => TEAM.filter((m) => m.reportsTo === id);

// Portfolio. The Cold Storage Management System is this semester's project (with its own case study);
// Somo is the team's earlier course registration project.
export const PROJECTS = [
  {
    slug: 'cold-storage',
    name: 'Cold Storage',
    title: 'Cold Storage Management System',
    sector: 'Agriculture',
    icon: 'Snowflake',
    tagline: 'Shared cold storage that farmers can plan, book and track from a phone.',
    to: '/site/projects/cold-storage/2',
  },
  {
    slug: 'somo',
    name: 'Somo',
    title: 'Somo: University Course Registration',
    sector: 'Education',
    icon: 'GraduationCap',
    tagline: 'Course registration that catches problems before students submit.',
    client: 'University course unit registration',
    year: '2026',
    status: 'Prototype complete',
    duration: 'One semester',
    summary:
      'Students register for course units once a semester, usually on a phone, under a deadline and over an unreliable connection. Somo checks seats, prerequisites, unit limits and clashes while students choose, so problems are caught before they submit, not after.',
    problem: [
      'The old portal showed seat availability, prerequisites and timetable clashes only after a student submitted.',
      'It was built for desktop screens, and a dropped connection lost the student\'s selections.',
      'Exceptions such as prerequisite overrides meant paper forms and queues at department offices.',
    ],
    users: [
      ['Students', 'From first-years registering for the first time to finalists, mostly on low-cost phones.'],
      ['Academic advisors', 'Approve exceptions such as prerequisite overrides.'],
      ['Registrar\'s office', 'Owns the registration rules, deadlines and records.'],
    ],
    approach: [
      ['Research', 'Interviews, observation during registration week and a student survey.'],
      ['Design', 'Three alternatives compared: a step-by-step wizard, search and add, and a semester checklist. The checklist was chosen.'],
      ['Prototype', 'An interactive React app for students and advisors.'],
      ['Evaluation', 'Heuristic review against Nielsen\'s heuristics and a WCAG 2.2 AA accessibility review.'],
    ],
    features: [
      ['Semester checklist', 'Core units are already ticked; students add electives and retakes, then press Register.'],
      ['Limits shown before mistakes', 'Units that would break the elective or unit limit cannot be ticked, with the reason shown.'],
      ['Online overrides', 'A missing prerequisite becomes an override request that the advisor approves in the app.'],
      ['Retry and undo', 'A failed submission keeps the ticks for a retry, and a dropped unit can be undone.'],
    ],
    outcomes: [
      ['17', 'prioritised requirements'],
      ['3', 'alternative designs compared'],
      ['6', 'usability-test tasks planned'],
    ],
    team: [
      ['ireri-mark-muthoni', 'Research lead'],
      ['denis-mwedia', 'Alternatives and screen design'],
      ['iddy-chesire', 'React prototype'],
      ['jeremiah-nzai', 'Requirements and evaluation'],
    ],
    tags: ['User research', 'Interaction design', 'React', 'Accessibility', 'Heuristic evaluation'],
  },
];

export const projectBySlug = (slug) => PROJECTS.find((p) => p.slug === slug);
export const projectHref = (p) => p.to || `/site/projects/${p.slug}`;

export const DOCS = [
  {
    id: 'presentation',
    type: 'pptx',
    title: 'Cold Storage project presentation',
    file: './docs/PixelPath-Cold-Storage-Presentation.pptx',
    download: 'PixelPath-Cold-Storage-Presentation.pptx',
    meta: 'PowerPoint presentation',
    blurb: 'The slides for our presentation: the problem, users and context, requirements, the three alternative designs, the prototype and the evaluation plan.',
  },
  {
    id: 'report',
    type: 'docx',
    title: 'Cold Storage project report',
    file: './docs/PixelPath-Cold-Storage-Report.docx',
    download: 'PixelPath-Cold-Storage-Report.docx',
    meta: 'Word document',
    blurb: 'The full written report: user research and the problem space, user, task and domain analysis, requirements, design alternatives, the prototype and the evaluation plan.',
  },
];

// How to try the prototype (shown where the reference site lists test accounts).
export const TRY_IT = [
  { label: 'Farmer or trader', value: '0712 345 678 · farmer123', note: 'Returning customer with booking history' },
  { label: 'Facility staff', value: 'STAFF-01 · staff123', note: 'Intake, inspection, allocation and release' },
  { label: 'New account', value: 'SMS code 4821', note: 'Create an account from the sign-in page' },
]
