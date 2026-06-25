import {
  MessageSquare,
  FileUp,
  Globe,
  Code2,
  Database,
  FileSearch,
  Workflow,
  Image as ImageIcon,
  KanbanSquare,
  Sparkles,
  Brain,
  Zap,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  href: string
}

export const NAV_LINKS: NavItem[] = [
  { label: 'Features', href: '#features' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'Demo', href: '#demo' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Customers', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
]

export interface Feature {
  icon: LucideIcon
  title: string
  description: string
  span?: 'sm' | 'md' | 'lg'
  accent?: 'pulse' | 'blue' | 'cyan' | 'green'
}

export const FEATURES: Feature[] = [
  {
    icon: MessageSquare,
    title: 'AI Chat',
    description:
      'Multi-turn conversations with GPT-class models. Cite sources, switch personas, attach files, and branch threads without losing context.',
    span: 'lg',
    accent: 'pulse',
  },
  {
    icon: FileUp,
    title: 'File Uploads',
    description:
      'Drop PDFs, slides, sheets, code, audio and video. Pulse parses everything into searchable vectors in seconds.',
    span: 'sm',
    accent: 'blue',
  },
  {
    icon: Database,
    title: 'Knowledge Base',
    description:
      'Connect Notion, Drive, GitHub, Slack and more. One unified index, always fresh, with role-aware retrieval.',
    span: 'sm',
    accent: 'cyan',
  },
  {
    icon: Globe,
    title: 'Website Generation',
    description:
      'Describe it once — Pulse ships a production-ready Next.js site with copy, layout, components and deploy preview.',
    span: 'md',
    accent: 'pulse',
  },
  {
    icon: Code2,
    title: 'Code Generation',
    description:
      'Scaffold APIs, components, tests, migrations. Multi-file edits with diffs you can review and accept.',
    span: 'md',
    accent: 'blue',
  },
  {
    icon: Workflow,
    title: 'Multi-Agent Workflows',
    description:
      'Chain specialized agents — researcher, writer, reviewer, deployer — and let them collaborate end-to-end on a single goal.',
    span: 'lg',
    accent: 'pulse',
  },
  {
    icon: FileSearch,
    title: 'Document Analysis',
    description:
      'Ask questions across thousands of pages. Get cited answers, summaries and extracted tables on demand.',
    span: 'sm',
    accent: 'cyan',
  },
  {
    icon: ImageIcon,
    title: 'Image Generation',
    description:
      'Generate hero shots, illustrations, icons and OG images in your brand style — directly inside any chat.',
    span: 'sm',
    accent: 'green',
  },
  {
    icon: KanbanSquare,
    title: 'Project Management',
    description:
      'Every chat, file and generated asset rolls up into a project board with statuses, owners and deadlines.',
    span: 'md',
    accent: 'pulse',
  },
]

export interface WorkflowStep {
  icon: LucideIcon
  title: string
  description: string
  role: string
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    icon: FileUp,
    title: 'Ingest',
    description: 'Upload docs, connect sources, scrape URLs.',
    role: 'You',
  },
  {
    icon: Brain,
    title: 'Plan',
    description: 'Planner agent decomposes the goal into tasks.',
    role: 'Planner',
  },
  {
    icon: FileSearch,
    title: 'Research',
    description: 'Researcher retrieves relevant context from your KB.',
    role: 'Researcher',
  },
  {
    icon: Code2,
    title: 'Build',
    description: 'Builder drafts code, copy, and assets in parallel.',
    role: 'Builder',
  },
  {
    icon: ShieldCheck,
    title: 'Review',
    description: 'Reviewer validates output and surfaces risks.',
    role: 'Reviewer',
  },
  {
    icon: Zap,
    title: 'Ship',
    description: 'Deploy to preview, collect feedback, iterate.',
    role: 'Deployer',
  },
]

export interface PricingTier {
  name: string
  tagline: string
  monthly: number
  annual: number
  highlight?: boolean
  cta: string
  features: string[]
  badge?: string
}

export const PRICING_TIERS: PricingTier[] = [
  {
    name: 'Free',
    tagline: 'For individuals exploring the platform.',
    monthly: 0,
    annual: 0,
    cta: 'Start free',
    features: [
      '500 AI messages / month',
      '5 connected knowledge sources',
      '1 GB file storage',
      'Community support',
      'Single workspace',
    ],
  },
  {
    name: 'Pro',
    tagline: 'For professionals shipping every day.',
    monthly: 24,
    annual: 19,
    highlight: true,
    badge: 'Most popular',
    cta: 'Start 14-day trial',
    features: [
      'Unlimited AI messages',
      '25 connected knowledge sources',
      '100 GB file storage',
      'Multi-agent workflows',
      'Website & code generation',
      'Image generation (1,000 / mo)',
      'Priority support',
    ],
  },
  {
    name: 'Enterprise',
    tagline: 'For teams that need control & scale.',
    monthly: 0,
    annual: 0,
    cta: 'Talk to sales',
    features: [
      'Everything in Pro, plus:',
      'Unlimited knowledge sources',
      'SSO / SAML & SCIM',
      'Audit logs & role-based access',
      'Custom model routing',
      'Dedicated success manager',
      '99.9% uptime SLA',
    ],
  },
]

export interface Testimonial {
  quote: string
  author: string
  role: string
  company: string
  initials: string
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Pulse replaced six tools in our stack. The multi-agent workflows alone save my team twenty hours a week — it feels like hiring three extra engineers.',
    author: 'Sara Chen',
    role: 'Head of Product',
    company: 'Northwind',
    initials: 'SC',
  },
  {
    quote:
      'We connected our entire knowledge base in an afternoon. Now every answer is grounded in our own docs, with citations. The trust lift has been enormous.',
    author: 'Marcus Okafor',
    role: 'CTO',
    company: 'Helix Labs',
    initials: 'MO',
  },
  {
    quote:
      'The website generator is uncanny. We shipped a marketing site in a weekend — copy, design, code, deploy. My cofounder thought I had outsourced it.',
    author: 'Priya Raman',
    role: 'Founder',
    company: 'Lumen Health',
    initials: 'PR',
  },
  {
    quote:
      'Project management baked into the AI workspace is the unlock. Nothing gets lost. Every chat becomes a ticket, every artifact becomes a deliverable.',
    author: 'Diego Alvarez',
    role: 'VP Engineering',
    company: 'Orbital',
    initials: 'DA',
  },
  {
    quote:
      'Onboarding new engineers used to take weeks. With Pulse they can ask the knowledge base anything about our codebase and get cited, accurate answers.',
    author: 'Aisha Patel',
    role: 'Director of Eng',
    company: 'Vertex AI',
    initials: 'AP',
  },
  {
    quote:
      'We replaced our project management tool, our docs tool, and our AI subscription with Pulse. The ROI was visible in the first month.',
    author: 'Tom Becker',
    role: 'COO',
    company: 'Stratos',
    initials: 'TB',
  },
]

export interface TrustedByCompany {
  name: string
}

export const TRUSTED_BY: TrustedByCompany[] = [
  { name: 'Northwind' },
  { name: 'Helix Labs' },
  { name: 'Lumen' },
  { name: 'Orbital' },
  { name: 'Vertex' },
  { name: 'Stratos' },
  { name: 'Quanta' },
  { name: 'Aperture' },
]

export interface FAQItem {
  question: string
  answer: string
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'What models power Pulse.ai?',
    answer:
      'Pulse routes intelligently between frontier models (GPT-class, Claude-class, Gemini-class, and open-source models) based on the task. Pro and Enterprise customers can pin specific models or bring their own API keys for cost control.',
  },
  {
    question: 'How does the knowledge base stay in sync?',
    answer:
      'Connected sources (Notion, Google Drive, GitHub, Slack, Confluence, etc.) are re-indexed on a configurable schedule — every 5 minutes for active workspaces, or on webhooks for real-time updates. Permissions are respected end-to-end.',
  },
  {
    question: 'Is my data used to train models?',
    answer:
      'Never. Your conversations, files, and generated content are private to your workspace. We are SOC 2 Type II compliant and offer zero-retention API routing on Enterprise plans.',
  },
  {
    question: 'Can I bring my own model or API key?',
    answer:
      'Yes. Pro and Enterprise plans support BYOK (bring your own key) for OpenAI, Anthropic, Google, Azure OpenAI, and self-hosted open-source models via a compatible endpoint.',
  },
  {
    question: 'What does multi-agent workflow actually mean?',
    answer:
      'Instead of one AI doing everything poorly, Pulse spins up specialized agents — Planner, Researcher, Builder, Reviewer, Deployer — each with their own tools and prompts. They collaborate in a directed graph you can inspect, edit, and replay.',
  },
  {
    question: 'Can I self-host Pulse.ai?',
    answer:
      'Enterprise customers can deploy Pulse in their own VPC on AWS, GCP, or Azure. We provide Helm charts, Terraform modules, and 24/7 support during onboarding.',
  },
  {
    question: 'How does the website generator work?',
    answer:
      'Describe the site you want in natural language. Pulse plans the information architecture, drafts copy, designs components in your brand system, and ships a deployable Next.js codebase. You can iterate in chat or edit the code directly.',
  },
  {
    question: 'Do you offer a free trial?',
    answer:
      'The Free plan is yours forever with 500 AI messages per month. Pro is free for 14 days — no credit card required. Enterprise customers can request a guided pilot with a dedicated solutions engineer.',
  },
]

export interface FooterLink {
  label: string
  href: string
}

export interface FooterSection {
  title: string
  links: FooterLink[]
}

export const FOOTER_SECTIONS: FooterSection[] = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Workflow', href: '#workflow' },
      { label: 'Demo', href: '#demo' },
      { label: 'Changelog', href: '#' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Blog', href: '#' },
      { label: 'Press', href: '#' },
      { label: 'Contact', href: '#' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '#' },
      { label: 'API Reference', href: '#' },
      { label: 'Community', href: '#' },
      { label: 'Tutorials', href: '#' },
      { label: 'Status', href: '#' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '#' },
      { label: 'Terms', href: '#' },
      { label: 'Security', href: '#' },
      { label: 'SOC 2', href: '#' },
      { label: 'DPA', href: '#' },
    ],
  },
]

/* ============ DASHBOARD DATA ============ */

export interface DashboardNav {
  id: string
  label: string
  icon: LucideIcon
  badge?: string
}

export const DASHBOARD_NAV: DashboardNav[] = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
]

export interface ChatThread {
  id: string
  title: string
  preview: string
  timestamp: string
  unread?: boolean
  pinned?: boolean
}

export const CHAT_THREADS: ChatThread[] = [
  {
    id: 't1',
    title: 'Q3 product launch plan',
    preview: 'Drafting the launch sequence for the new agent SDK…',
    timestamp: '2m ago',
    pinned: true,
  },
  {
    id: 't2',
    title: 'Refactor auth middleware',
    preview: 'I reviewed your PR. The JWT refresh logic needs…',
    timestamp: '1h ago',
    unread: true,
  },
  {
    id: 't3',
    title: 'Marketing site copy v3',
    preview: 'Here are three headline variations for the hero…',
    timestamp: '3h ago',
    unread: true,
  },
  {
    id: 't4',
    title: 'Customer interview synthesis',
    preview: 'Extracted 14 themes from the 8 transcripts you uploaded…',
    timestamp: 'Yesterday',
  },
  {
    id: 't5',
    title: 'Database schema review',
    preview: 'The many-to-many on `tags` should be normalized…',
    timestamp: 'Yesterday',
  },
  {
    id: 't6',
    title: 'Onboarding flow redesign',
    preview: 'Wireframes attached. Three screens, mobile-first…',
    timestamp: '2d ago',
  },
  {
    id: 't7',
    title: 'Competitor analysis — Q2',
    preview: 'Pulled pricing pages from 12 competitors. Summary…',
    timestamp: '3d ago',
  },
  {
    id: 't8',
    title: 'Investor update — May',
    preview: 'Outlined the deck structure. Eight slides, focus…',
    timestamp: '5d ago',
  },
]

export interface ActivityFile {
  name: string
  action: 'create' | 'edit' | 'delete'
  language?: string
  code?: string
  preview?: string
  additions?: number
  deletions?: number
}

export interface Citation {
  title: string
  url: string
  snippet?: string
  host?: string
  date?: string
}

export interface FileActivity {
  files: ActivityFile[]
}

export interface TodoItem {
  id: string
  text: string
  done: boolean
}

export interface Attachment {
  name: string
  r2Key?: string          // present after upload to R2
  section: string
  folder: string
  mimeType: string
  publicUrl?: string | null  // present after upload
  size?: number
  localUrl?: string       // local object URL for preview before upload
  file?: File             // the local File object (before upload)
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  tokens?: number
  inputTokens?: number
  outputTokens?: number
  citations?: Citation[]
  fileActivity?: FileActivity
  todos?: TodoItem[]
  thoughtProcess?: string
  attachments?: Attachment[]
}

export const CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    role: 'user',
    content:
      'I need to ship a landing page for our new agent SDK by Friday. Can you draft the hero copy, suggest three feature bullets, and scaffold the Next.js page?',
    timestamp: '10:42 AM',
    tokens: 38,
  },
  {
    id: 'm2',
    role: 'assistant',
    content:
      "On it. Here's a draft for the hero — let me know which direction resonates, then I'll spin up the Next.js scaffold with three feature cards below.\n\n**Headline options:**\n1. \"Agents that ship, not just demo.\"\n2. \"One SDK. Every model. Production-ready.\"\n3. \"The fastest path from prompt to production.\"\n\nI'd lean toward option 2 — it sets up the feature bullets cleanly.",
    timestamp: '10:42 AM',
    tokens: 96,
    citations: [
      { label: 'Brand voice guide', ref: 'notion://brand-voice' },
      { label: 'Q3 positioning doc', ref: 'gdocs://q3-positioning' },
    ],
  },
  {
    id: 'm3',
    role: 'user',
    content: 'Option 2. Now generate the page — keep it dark, minimal, with a white accent.',
    timestamp: '10:44 AM',
    tokens: 18,
  },
  {
    id: 'm4',
    role: 'assistant',
    content:
      "Scaffolded the page and deployed a preview. Three files created — hero, feature card, and the page route itself. Preview is live at pulse-preview-9f2.vercel.app. Want me to wire up email capture next?",
    timestamp: '10:44 AM',
    tokens: 52,
    thoughtProcess:
      "The user wants a landing page for the agent SDK by Friday. I'll break this into three steps: (1) draft hero copy that aligns with the brand voice guide — confident, future-facing; (2) design three feature bullets covering multi-agent workflows, knowledge search, and code generation; (3) scaffold a Next.js page with a Hero component, a FeatureCard component, and a Footer. I checked the existing design tokens in Figma — the dark theme with white accent is confirmed. I'll use Framer Motion for the hero animation to match the rest of the site. The page should be responsive (mobile-first) and deploy to Vercel automatically.",
    citations: [{ label: 'Design tokens', ref: 'figma://design-tokens' }],
    fileActivity: {
      files: [
        {
          name: 'app/page.tsx',
          action: 'create',
          language: 'tsx',
          code: `import { Hero } from '@/components/hero'
import { FeatureCard } from '@/components/feature-card'
import { Footer } from '@/components/footer'

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Hero
        title="One workspace. Infinite intelligence."
        subtitle="The AI workspace that thinks with you."
      />
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <FeatureCard
            icon="zap"
            title="Multi-agent workflows"
            description="Chain specialized agents that collaborate end-to-end."
          />
          <FeatureCard
            icon="search"
            title="Knowledge search"
            description="Cited answers grounded in your own docs."
          />
          <FeatureCard
            icon="code"
            title="Code generation"
            description="Scaffold APIs, components, tests in seconds."
          />
        </div>
      </section>
      <Footer />
    </main>
  )
}`,
          preview: `<!DOCTYPE html>
<html>
  <body style="background:#0a0a0f;color:#fff;font-family:system-ui;padding:48px">
    <h1 style="font-size:48px;margin:0 0 16px">
      One workspace. <span style="color:#999">Infinite intelligence.</span>
    </h1>
    <p style="color:#888;font-size:18px;margin:0 0 48px">
      The AI workspace that thinks with you.
    </p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
      <div style="background:#15151c;padding:24px;border-radius:12px">
        <div style="font-weight:600;margin-bottom:8px">Multi-agent workflows</div>
        <div style="color:#888;font-size:14px">Chain specialized agents.</div>
      </div>
      <div style="background:#15151c;padding:24px;border-radius:12px">
        <div style="font-weight:600;margin-bottom:8px">Knowledge search</div>
        <div style="color:#888;font-size:14px">Cited answers from your docs.</div>
      </div>
      <div style="background:#15151c;padding:24px;border-radius:12px">
        <div style="font-weight:600;margin-bottom:8px">Code generation</div>
        <div style="color:#888;font-size:14px">Scaffold in seconds.</div>
      </div>
    </div>
  </body>
</html>`,
        },
        {
          name: 'components/hero.tsx',
          action: 'create',
          language: 'tsx',
          code: `'use client'

import { motion } from 'framer-motion'

interface HeroProps {
  title: string
  subtitle: string
}

export function Hero({ title, subtitle }: HeroProps) {
  return (
    <section className="relative overflow-hidden py-32">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-4xl text-center"
      >
        <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">
          {title}
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          {subtitle}
        </p>
        <div className="mt-10 flex justify-center gap-3">
          <button className="rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background">
            Launch App
          </button>
          <button className="rounded-lg border border-border px-6 py-3 text-sm font-medium">
            Watch demo
          </button>
        </div>
      </motion.div>
    </section>
  )
}`,
        },
        {
          name: 'components/feature-card.tsx',
          action: 'create',
          language: 'tsx',
          code: `import { Zap, Search, Code } from 'lucide-react'

const ICONS = { zap: Zap, search: Search, code: Code }

interface FeatureCardProps {
  icon: keyof typeof ICONS
  title: string
  description: string
}

export function FeatureCard({ icon, title, description }: FeatureCardProps) {
  const Icon = ICONS[icon]
  return (
    <div className="group rounded-xl border border-border/60 bg-card/40 p-6 transition-all hover:border-foreground/20">
      <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg bg-accent">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}`,
        },
        {
          name: 'app/layout.tsx',
          action: 'edit',
          language: 'tsx',
          additions: 8,
          deletions: 2,
          code: `import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Pulse.ai — One workspace. Infinite intelligence.',
  description: 'The AI workspace that thinks with you.',
}

+ export const viewport = {
+   themeColor: '#0a0a0f',
+   width: 'device-width',
+ }

export default function RootLayout({ children }: { children: React.ReactNode }) {
+ return (
+   <html lang="en" className="dark">
+     <body className={inter.className}>{children}</body>
+   </html>
+ )
- return (
-   <html lang="en">
-     <body className={inter.className}>{children}</body>
-   </html>
- )
}`,
        },
        {
          name: 'public/landing.html',
          action: 'create',
          language: 'html',
          code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pulse.ai — One workspace. Infinite intelligence.</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0a0a0f;
      color: #f4f4f5;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      min-height: 100vh;
    }
    .hero {
      max-width: 800px;
      margin: 0 auto;
      padding: 120px 24px 80px;
      text-align: center;
    }
    .hero h1 {
      font-size: 56px;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.05;
      margin-bottom: 24px;
    }
    .hero h1 .accent {
      background: linear-gradient(135deg, #fff 0%, #888 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero p {
      font-size: 20px;
      color: #a1a1aa;
      margin-bottom: 40px;
    }
    .cta-group {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
    .btn-primary {
      background: #fff;
      color: #0a0a0f;
      padding: 14px 28px;
      border-radius: 8px;
      font-weight: 600;
      border: none;
      cursor: pointer;
    }
    .btn-secondary {
      background: transparent;
      color: #f4f4f5;
      padding: 14px 28px;
      border-radius: 8px;
      font-weight: 600;
      border: 1px solid #27272a;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <section class="hero">
    <h1>One workspace.<br><span class="accent">Infinite intelligence.</span></h1>
    <p>The AI workspace that thinks with you. Chat, generate, search and ship — all in one place.</p>
    <div class="cta-group">
      <button class="btn-primary">Launch App</button>
      <button class="btn-secondary">Watch demo</button>
    </div>
  </section>
</body>
</html>`,
          preview: `<!DOCTYPE html>
<html>
<head><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0a0a0f; color: #f4f4f5; font-family: system-ui; min-height: 100vh; }
  .hero { max-width: 800px; margin: 0 auto; padding: 80px 24px; text-align: center; }
  .hero h1 { font-size: 48px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.05; margin-bottom: 20px; }
  .accent { background: linear-gradient(135deg, #fff 0%, #888 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .hero p { font-size: 18px; color: #a1a1aa; margin-bottom: 32px; }
  .cta-group { display: flex; gap: 12px; justify-content: center; }
  .btn-primary { background: #fff; color: #0a0a0f; padding: 12px 24px; border-radius: 8px; font-weight: 600; border: none; cursor: pointer; font-size: 14px; }
  .btn-secondary { background: transparent; color: #f4f4f5; padding: 12px 24px; border-radius: 8px; font-weight: 600; border: 1px solid #27272a; cursor: pointer; font-size: 14px; }
</style></head>
<body>
  <section class="hero">
    <h1>One workspace.<br><span class="accent">Infinite intelligence.</span></h1>
    <p>The AI workspace that thinks with you. Chat, generate, search and ship.</p>
    <div class="cta-group">
      <button class="btn-primary">Launch App</button>
      <button class="btn-secondary">Watch demo</button>
    </div>
  </section>
</body>
</html>`,
        },
      ],
    },
    todos: [
      { id: 'td1', text: 'Draft hero copy', done: true },
      { id: 'td2', text: 'Scaffold Next.js page', done: true },
      { id: 'td3', text: 'Wire up email capture', done: false },
      { id: 'td4', text: 'Generate OG image', done: false },
    ],
  },
]

export interface FileItem {
  id: string
  name: string
  type: 'pdf' | 'doc' | 'sheet' | 'image' | 'code' | 'audio'
  size: string
  modified: string
  source?: 'upload' | 'notion' | 'drive' | 'github'
}

export const FILE_ITEMS: FileItem[] = [
  { id: 'f1', name: 'Q3-positioning.pdf', type: 'pdf', size: '2.4 MB', modified: '2h ago', source: 'upload' },
  { id: 'f2', name: 'Customer-interviews/', type: 'doc', size: '8 files', modified: '5h ago', source: 'drive' },
  { id: 'f3', name: 'agent-sdk-spec.md', type: 'doc', size: '48 KB', modified: 'Yesterday', source: 'github' },
  { id: 'f4', name: 'brand-tokens.json', type: 'code', size: '12 KB', modified: 'Yesterday', source: 'github' },
  { id: 'f5', name: 'logo-system.fig', type: 'image', size: '6.1 MB', modified: '2d ago', source: 'drive' },
  { id: 'f6', name: 'pricing-model-v3.xlsx', type: 'sheet', size: '94 KB', modified: '3d ago', source: 'upload' },
  { id: 'f7', name: 'onboarding-call.mp3', type: 'audio', size: '18 MB', modified: '4d ago', source: 'upload' },
  { id: 'f8', name: 'competitor-pricing/', type: 'doc', size: '12 files', modified: '5d ago', source: 'notion' },
]

export interface Project {
  id: string
  name: string
  description: string
  status: 'active' | 'review' | 'shipped' | 'planning'
  progress: number
  members: number
  due: string
  agents: string[]
}

export const PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Agent SDK launch site',
    description: 'Marketing site + docs for the v1 release.',
    status: 'active',
    progress: 78,
    members: 4,
    due: 'Jun 28',
    agents: ['Planner', 'Builder', 'Reviewer'],
  },
  {
    id: 'p2',
    name: 'Customer interview synthesis',
    description: '8 transcripts → 14 themes → 1 report.',
    status: 'review',
    progress: 92,
    members: 2,
    due: 'Jun 24',
    agents: ['Researcher', 'Writer'],
  },
  {
    id: 'p3',
    name: 'Internal docs migration',
    description: 'Confluence → Pulse knowledge base.',
    status: 'shipped',
    progress: 100,
    members: 3,
    due: 'Jun 18',
    agents: ['Migrator'],
  },
  {
    id: 'p4',
    name: 'Pricing page A/B test',
    description: 'Two variations, traffic split, 14-day window.',
    status: 'planning',
    progress: 22,
    members: 5,
    due: 'Jul 12',
    agents: ['Planner', 'Builder', 'Reviewer', 'Deployer'],
  },
  {
    id: 'p5',
    name: 'Brand refresh — icons',
    description: '300 icons in the new system, all formats.',
    status: 'active',
    progress: 64,
    members: 2,
    due: 'Jul 02',
    agents: ['Builder'],
  },
  {
    id: 'p6',
    name: 'Onboarding flow redesign',
    description: 'Mobile-first, three screens, shipping July.',
    status: 'active',
    progress: 41,
    members: 4,
    due: 'Jul 18',
    agents: ['Planner', 'Builder', 'Reviewer'],
  },
]
