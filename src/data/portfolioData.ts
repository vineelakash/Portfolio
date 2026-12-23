import premaluPoster from "@/assets/shelf/premalu.png"
import wolfPoster from "@/assets/shelf/wolf-of-wall-street.jpeg"
import tokyoDriftPoster from "@/assets/shelf/tokyo-drift.jpeg"
import fightClubPoster from "@/assets/shelf/fight-club.jpeg"
import theFounderPoster from "@/assets/shelf/the-founder.jpeg"

/**
 * Centralized Portfolio Template Data
 * -----------------------------------
 * Fork or edit this single file to adapt the template for any developer,
 * AI builder, or product founder while preserving the Golden Ratio design
 * system and interactive Virtual AI Office simulation.
 */

export type BotRoleId =
  | "receptionist"
  | "manager"
  | "developer"
  | "designer"
  | "intern"
export type OfficeActorId = BotRoleId

export interface OfficeBotSpec {
  id: BotRoleId
  deskCode: string
  name: string
  shortRole: string
  workstation: string
  accent: "main" | "accent" | "light"
}

export interface CapabilityPillar {
  index: string
  rank: string
  suit: "♠" | "♦" | "♣" | "♥"
  kpi: string
  title: string
  eyebrow: string
  summary: string
  highlights: string[]
}

export type ShelfCategory = "book" | "movie" | "artist"

export interface ShelfLink {
  label: string
  url: string
  variant?: "primary" | "secondary"
}

export interface ShelfItem {
  id: string
  slotNumber: 1 | 2 | 3 | 4 | 5
  category: ShelfCategory
  title: string
  creator: string
  genre: string
  oneLiner: string
  imageUrl: string
  links: ShelfLink[]
}

export const PORTFOLIO_PROFILE = {
  name: "Vineelakash Chichadi",
  shortName: "Vineelakash",
  monogram: "VC",
  navSubtitle: "AI Offices",
  title: "Multi-Agent AI Office Builder",
  headline:
    "Autonomous AI Offices · Soft Skills & Human-Centered Product Systems",
  heroLead: "I design autonomous AI offices",
  heroEmphasis: "and the employees inside them.",
  heroSubtitle:
    "I build agents that talk with each other, solve problems together, and partner efficiently alongside human teams to deliver reliable output.",
  priority: {
    label: "Core Priority",
    title: "Soft Skills & Empathy",
    detail: "Clear communication, listening & human team alignment first",
  },
  focus: {
    label: "Architecture",
    title: "Agents + Human Teams",
    detail: "Bots that coordinate cleanly to amplify real people",
  },
  experience: {
    role: "AI Office Architect & Builder",
    subtitle: "Collaborative Agents & Human-Team Systems",
    bio: "Over time, I realized soft skills matter even more than raw code. Building useful AI isn't about isolated tools — it's about teaching specialized agents to communicate clearly, solve blockers together, and work smoothly alongside real human teams to ship meaningful output.",
  },
  contact: {
    email: "vineelcontent@gmail.com",
    phone: "+91 7396708919",
    phoneHref: "tel:+917396708919",
    linkedin: "https://www.linkedin.com/in/vineelakash-chichadi-9757943bb",
    github: "https://github.com/vineelakash",
    instagram:
      "https://www.instagram.com/vineelthepuzzl?evlk=ZmQ3YWk1YTNnbzAw",
  },
  topSkills: [
    "Soft Skills & Communication",
    "Empathy & Alignment",
    "Multi-Agent Collaboration",
    "Human + AI Workflows",
    "Product Thinking",
    "Systems Leadership",
  ],
  teamCapabilities: [
    "Inter-Agent Problem Solving",
    "Human-in-the-Loop Clarity",
    "Virtual Reception & Triage",
    "Shared Context Handoffs",
    "CRM & Workflow Integrations",
    "Stakeholder Communication",
    "Autonomous Task Coordination",
    "Consistent Real-World Output",
  ],
} as const

export const OFFICE_BOTS: OfficeBotSpec[] = [
  {
    id: "intern",
    deskCode: "DESK 01",
    name: "Intern",
    shortRole: "Intern",
    workstation: "Front-Left Desk · Laptop",
    accent: "light",
  },
  {
    id: "manager",
    deskCode: "CABIN",
    name: "Manager",
    shortRole: "Manager",
    workstation: "Glass Cabin · Executive Desk",
    accent: "accent",
  },
  {
    id: "developer",
    deskCode: "DESK 02",
    name: "Developer",
    shortRole: "Developer",
    workstation: "Workstation · Big PC",
    accent: "main",
  },
  {
    id: "designer",
    deskCode: "DESK 03",
    name: "Designer",
    shortRole: "Designer",
    workstation: "Studio Table · Big PC",
    accent: "accent",
  },
  {
    id: "receptionist",
    deskCode: "DESK 04",
    name: "Receptionist",
    shortRole: "Receptionist",
    workstation: "Front-Right Counter · Phone & PC",
    accent: "main",
  },
]

export const BOT_BLAH_PHRASES = [
  "Blah blah bleep-bloop!",
  "Bzz-blah? Blah bloop!",
  "Bip-bop blah blah!",
  "Blah-bloop, blee blah!",
  "Mmm-blah? Bippity blah!",
  "Blah blah! Boop-bleep.",
] as const

export const MANAGER_HUDDLE_PROMPT = "Blah-blah team sync! Status?"
export const MANAGER_RECEPTION_BRIEF =
  "Blah-blah brief! Routing to Mr.Vineel."
export const RECEPTION_MANAGER_REPLY = "Blah-bloop! Updating PC!"
export const MANAGER_REPORT_REPLY = "I will report to Mr.Vineel"

export const RECEPTION_CALL_NOTES = [
  "Attending call...",
  "Updating PC...",
] as const

export const CAPABILITY_PILLARS: CapabilityPillar[] = [
  {
    index: "01",
    rank: "A",
    suit: "♠",
    kpi: "Inter-Agent Coordination",
    title: "Multi-Agent Virtual Offices",
    eyebrow: "Agent Collaboration",
    summary:
      "Designing virtual offices where AI Receptionists, Managers, Developers, and Designers talk with each other, resolve dependencies, and coordinate cleanly before handing results to people.",
    highlights: [
      "Agents That Talk & Solve Together",
      "Shared Context Across Roles",
      "Reliable Autonomous Handoffs",
    ],
  },
  {
    index: "02",
    rank: "K",
    suit: "♦",
    kpi: "Human-First Priority",
    title: "Soft Skills & Communication",
    eyebrow: "Prioritizing People",
    summary:
      "Over time, soft skills have become my highest priority: listening closely, reading nuance, calming ambiguity, and keeping human rapport at the center of every workflow.",
    highlights: [
      "Active Listening & Empathy",
      "Clear Narrative Over Jargon",
      "Calm Stakeholder Alignment",
    ],
  },
  {
    index: "03",
    rank: "Q",
    suit: "♣",
    kpi: "Human + AI Flow",
    title: "Human-Team Integration",
    eyebrow: "Shared Output",
    summary:
      "Pairing autonomous agent squads directly with real human teammates so repetitive triage runs invisibly while humans focus on judgment, taste, and high-trust decisions.",
    highlights: [
      "Zero-Friction Team Handoffs",
      "Human-in-the-Loop Decisions",
      "Faster Turnaround Without Noise",
    ],
  },
  {
    index: "04",
    rank: "J",
    suit: "♥",
    kpi: "Systems & Outcomes",
    title: "Product & Company Building",
    eyebrow: "Practical Execution",
    summary:
      "Translating messy operational bottlenecks into dependable systems shaped by clarity, accountability, and consistent real-world execution.",
    highlights: [
      "Bottleneck Discovery & Scoping",
      "Conversion & Retention Focus",
      "Cohesive End-to-End Ownership",
    ],
  },
]

export const BEYOND_CODE_SHELF: {
  books: ShelfItem[]
  movies: ShelfItem[]
  artists: ShelfItem[]
} = {
  books: [
    {
      id: "book-jeevitham",
      slotNumber: 1,
      category: "book",
      title: "జీవించడం ఒక కళ",
      creator: "Vikram Aditya",
      genre: "Philosophy & Life Craft",
      oneLiner:
        "I don't take great decisions. I take a decision and make it right.",
      imageUrl: "https://m.media-amazon.com/images/I/81+kBlL3lFL.jpg",
      links: [
        {
          label: "Kindle / Store",
          url: "https://www.amazon.in/s?k=Jeevitham+Oka+Kala+Vikram+Aditya",
          variant: "primary",
        },
      ],
    },
    {
      id: "book-zero-to-one",
      slotNumber: 2,
      category: "book",
      title: "Zero to One",
      creator: "Peter Thiel",
      genre: "Startup Strategy & Innovation",
      oneLiner:
        "All happy companies are different: each one earns a monopoly by solving a unique problem. All failed companies are the same: they failed to escape competition.",
      imageUrl:
        "https://m.media-amazon.com/images/I/71uAI28kJuL._UF1000,1000_QL80_.jpg",
      links: [
        {
          label: "Kindle Edition",
          url: "https://www.amazon.in/s?k=Zero+to+One+Peter+Thiel&i=digital-text",
          variant: "primary",
        },
      ],
    },
    {
      id: "book-win-friends",
      slotNumber: 3,
      category: "book",
      title: "How to Win Friends and Influence People",
      creator: "Dale Carnegie",
      genre: "Soft Skills & Psychology",
      oneLiner:
        "You can make more friends in two months by becoming interested in other people than you can in two years by trying to get other people interested in you.",
      imageUrl:
        "https://m.media-amazon.com/images/I/71vK0WVQ4rL._AC_UF1000,1000_QL80_.jpg",
      links: [
        {
          label: "Kindle Edition",
          url: "https://www.amazon.in/s?k=How+to+Win+Friends+and+Influence+People+Dale+Carnegie&i=digital-text",
          variant: "primary",
        },
      ],
    },
    {
      id: "book-rich-dad",
      slotNumber: 4,
      category: "book",
      title: "Rich Dad Poor Dad",
      creator: "Robert T. Kiyosaki",
      genre: "Personal Finance & Wealth",
      oneLiner:
        "The poor and the middle class work for money. The rich have money work for them.",
      imageUrl:
        "https://www.bookishadda.com/cdn/shop/files/240_1f619642-5185-4dc5-8489-4c4bcb27c876.png?v=1701691051&width=1946",
      links: [
        {
          label: "Kindle Edition",
          url: "https://www.amazon.in/Rich-Dad-Poor-Teach-Middle/dp/B07C7R6PHS",
          variant: "primary",
        },
      ],
    },
    {
      id: "book-naval",
      slotNumber: 5,
      category: "book",
      title: "The Almanack of Naval Ravikant",
      creator: "Eric Jorgenson",
      genre: "Wealth, Leverage & Judgment",
      oneLiner:
        "A calm mind, a fit body, and a house full of love. These things cannot be bought—they must be earned.",
      imageUrl:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIJE_BW7Z63lzsPKj7wIe1F68yIer8mhaZ-9ljFbBnkQ&s",
      links: [
        {
          label: "Kindle Edition",
          url: "https://www.amazon.in/Almanack-Naval-Ravikant-Guide-Wealth-ebook/dp/B08FF84VXX",
          variant: "primary",
        },
      ],
    },
  ],
  movies: [
    {
      id: "movie-premalu",
      slotNumber: 1,
      category: "movie",
      title: "Premalu (2024)",
      creator: "Girish A. D.",
      genre: "Romantic Comedy",
      oneLiner: "Endhuku respond avvali Reenu? Nenu alisipoya...",
      imageUrl: premaluPoster,
      links: [
        {
          label: "Watch Trailer",
          url: "https://youtu.be/_Hy0C-HD77g?si=4i8eaYkbMIG0EpqZ",
          variant: "primary",
        },
      ],
    },
    {
      id: "movie-wolf",
      slotNumber: 2,
      category: "movie",
      title: "The Wolf of Wall Street",
      creator: "Martin Scorsese",
      genre: "Biographical Crime Drama",
      oneLiner:
        "There's no nobility in poverty. I've been a rich man and I've been a poor man. And I choose rich every f***ing time.",
      imageUrl: wolfPoster,
      links: [
        {
          label: "Watch Trailer",
          url: "https://youtu.be/iszwuX1AK6A?si=MMN6C_DwGHklVm5p",
          variant: "primary",
        },
      ],
    },
    {
      id: "movie-tokyo-drift",
      slotNumber: 3,
      category: "movie",
      title: "Fast & Furious: Tokyo Drift",
      creator: "Justin Lin",
      genre: "Action & Street Racing",
      oneLiner: "Life's simple. You make choices and you don't look back.",
      imageUrl: tokyoDriftPoster,
      links: [
        {
          label: "Watch Trailer",
          url: "https://youtu.be/GEa2GtCNolU?si=QuzZz87qTYU7z7Fu",
          variant: "primary",
        },
      ],
    },
    {
      id: "movie-fight-club",
      slotNumber: 4,
      category: "movie",
      title: "Fight Club",
      creator: "David Fincher",
      genre: "Psychological Thriller",
      oneLiner:
        "The things you own end up owning you. It's only after you lose everything that you're free to do anything.",
      imageUrl: fightClubPoster,
      links: [
        {
          label: "Watch Trailer",
          url: "https://youtu.be/O1nDozs-LxI?si=Yb2L9m9Rj8cfZFG4",
          variant: "primary",
        },
      ],
    },
    {
      id: "movie-founder",
      slotNumber: 5,
      category: "movie",
      title: "The Founder",
      creator: "John Lee Hancock",
      genre: "Business Biopic & Ambition",
      oneLiner:
        "Nothing in this world can take the place of good old persistence. Talent won't. Genius won't. Persistence and determination alone are all-powerful.",
      imageUrl: theFounderPoster,
      links: [
        {
          label: "Watch Trailer",
          url: "https://youtu.be/AX2uz2XYkbo?si=IPf0cJ1N8xtN1abt",
          variant: "primary",
        },
      ],
    },
  ],
  artists: [
    {
      id: "artist-weeknd",
      slotNumber: 1,
      category: "artist",
      title: "The Weeknd",
      creator: "Abel Tesfaye",
      genre: "Synth-Pop & Dark R&B",
      oneLiner: "Im a motherf***ing STARBOY",
      imageUrl:
        "https://image-cdn-ak.spotifycdn.com/image/ab6761610000517489d3ba07127dd8c954bcb70f",
      links: [
        {
          label: "Spotify",
          url: "https://open.spotify.com/artist/1Xyo4u8uXC1ZmMpatF05PJ",
          variant: "primary",
        },
        {
          label: "Apple Music",
          url: "https://music.apple.com/us/artist/the-weeknd/475224955",
          variant: "secondary",
        },
      ],
    },
    {
      id: "artist-anirudh",
      slotNumber: 2,
      category: "artist",
      title: "Anirudh Ravichander",
      creator: "Composer & Producer",
      genre: "Indian Film Score & Pop",
      oneLiner:
        "Melodies will stand the test of time. For a particular time frame fast songs will rule, but soft melody songs will stay for long.",
      imageUrl:
        "https://image-cdn-fa.spotifycdn.com/image/ab676161000051740f0be2054fe9594026a6b843",
      links: [
        {
          label: "Spotify",
          url: "https://open.spotify.com/artist/4zCH9qm4R2DADamUHMCa6O",
          variant: "primary",
        },
        {
          label: "Apple Music",
          url: "https://music.apple.com/us/artist/anirudh-ravichander/559282723",
          variant: "secondary",
        },
      ],
    },
    {
      id: "artist-ariana",
      slotNumber: 3,
      category: "artist",
      title: "Ariana Grande",
      creator: "Vocalist & Songwriter",
      genre: "Pop & R&B Vocals",
      oneLiner:
        "I went to the studio the day after the Met Gala and stayed for like 10 days and I was literally living there.",
      imageUrl:
        "https://image-cdn-fa.spotifycdn.com/image/ab6761610000517468412f2d0177a9ebc265ff58",
      links: [
        {
          label: "Spotify",
          url: "https://open.spotify.com/artist/66CXWjxzNUsdJxJ2JdwvnR",
          variant: "primary",
        },
        {
          label: "Apple Music",
          url: "https://music.apple.com/us/artist/ariana-grande/414575689",
          variant: "secondary",
        },
      ],
    },
    {
      id: "artist-lana",
      slotNumber: 4,
      category: "artist",
      title: "Lana Del Rey",
      creator: "Singer-Songwriter",
      genre: "Dream Pop & Americana",
      oneLiner:
        "Writing is not my thing: I'm writing's thing. When the writing has got me, I'm on its schedule.",
      imageUrl:
        "https://image-cdn-ak.spotifycdn.com/image/ab67616100005174b99cacf8acd5378206767261",
      links: [
        {
          label: "Spotify",
          url: "https://open.spotify.com/artist/00FQb4jTyendYWaN8pK0wa",
          variant: "primary",
        },
        {
          label: "Apple Music",
          url: "https://music.apple.com/us/artist/lana-del-rey/479139798",
          variant: "secondary",
        },
      ],
    },
    {
      id: "artist-thaman",
      slotNumber: 5,
      category: "artist",
      title: "Thaman S",
      creator: "Composer & Percussionist",
      genre: "Telugu Cinema & Electronic Score",
      oneLiner:
        "I go all out when it comes to interludes and background scores, but when it comes to melodies, I have to give that extra space for lyricists.",
      imageUrl:
        "https://image-cdn-fa.spotifycdn.com/image/ab676161000051741edc6d40afbea5426d0cfe0f",
      links: [
        {
          label: "Spotify",
          url: "https://open.spotify.com/artist/2FgHPfRprDaylrSRVf1UlN",
          variant: "primary",
        },
        {
          label: "Apple Music",
          url: "https://music.apple.com/us/artist/s-s-thaman/373970221",
          variant: "secondary",
        },
      ],
    },
  ],
}
