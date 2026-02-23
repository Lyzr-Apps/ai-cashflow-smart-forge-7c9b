'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  RiDashboardLine,
  RiBookmarkLine,
  RiSettings3Line,
  RiMenuLine,
  RiCloseLine,
  RiSendPlaneFill,
  RiDeleteBinLine,
  RiArrowRightSLine,
  RiArrowDownSLine,
  RiCheckLine,
  RiLightbulbFlashLine,
  RiSearchLine,
  RiRefreshLine,
  RiChat3Line,
  RiBookmarkFill,
  RiMagicLine,
  RiCoinLine,
  RiTimeLine,
  RiBarChartBoxLine,
  RiRocketLine,
  RiFlashlightLine,
  RiCodeSSlashLine,
  RiShoppingBagLine,
  RiQuillPenLine,
  RiWalletLine,
  RiStackLine,
  RiToolsLine,
  RiInformationLine,
  RiCheckboxCircleLine,
  RiCheckboxBlankCircleLine,
  RiArrowLeftSLine,
  RiEmotionSadLine,
  RiSunLine,
  RiMoonLine
} from 'react-icons/ri'
import { HiOutlineSparkles } from 'react-icons/hi2'

// ============================================================
// CONSTANTS
// ============================================================

const AGENT_ID = '699b9b2f6aebb68b8d73f303'
const LS_SAVED_IDEAS_KEY = 'moneymint_saved_ideas'

const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 15%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--border': '30 35% 88%',
  '--ring': '24 95% 53%',
  '--sidebar-background': '30 38% 95%',
  '--sidebar-foreground': '20 40% 10%',
  '--sidebar-primary': '24 95% 53%',
  '--sidebar-border': '30 35% 88%',
  '--radius': '0.875rem',
} as React.CSSProperties

const CATEGORIES = [
  { label: 'All', icon: RiStackLine },
  { label: 'AI Services', icon: RiCodeSSlashLine },
  { label: 'Digital Products', icon: RiShoppingBagLine },
  { label: 'Freelancing', icon: RiQuillPenLine },
  { label: 'Passive Income', icon: RiWalletLine },
  { label: 'Quick Cash', icon: RiFlashlightLine },
]

// ============================================================
// INTERFACES
// ============================================================

interface IdeaStep {
  stepNumber: number
  title: string
  description: string
  tools: string[]
  proTip: string
}

interface IdeaResponse {
  title: string
  category: string
  difficulty: string
  estimatedEarnings: string
  timeToFirstDollar: string
  summary: string
  steps: IdeaStep[]
  answer?: string
  additionalResources?: string[]
  relatedSteps?: number[]
}

interface SavedIdea {
  id: string
  title: string
  category: string
  difficulty: string
  estimatedEarnings: string
  timeToFirstDollar: string
  summary: string
  steps: IdeaStep[]
  completedSteps: number[]
  savedAt: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  additionalResources?: string[]
  relatedSteps?: number[]
}

// ============================================================
// SAMPLE DATA
// ============================================================

const SAMPLE_IDEA: IdeaResponse = {
  title: 'AI-Powered Resume Optimization Service',
  category: 'AI Services',
  difficulty: 'Beginner-Intermediate',
  estimatedEarnings: '$2,000 - $8,000/month',
  timeToFirstDollar: '3-7 days',
  summary: 'Launch an AI-powered resume optimization service that helps job seekers tailor their resumes for specific job postings. Use GPT-based tools to analyze job descriptions, identify keyword gaps, and rewrite bullet points for maximum ATS compatibility and recruiter appeal.',
  steps: [
    { stepNumber: 1, title: 'Research the Market', description: 'Study existing resume services on Fiverr, Upwork, and dedicated platforms. Identify pricing gaps and underserved niches like tech resumes or executive CVs.', tools: ['Google Trends', 'Fiverr', 'LinkedIn'], proTip: 'Focus on a niche industry first - specialized services command 2-3x higher prices.' },
    { stepNumber: 2, title: 'Set Up Your AI Workflow', description: 'Create a prompt engineering pipeline using ChatGPT or Claude to analyze job descriptions and optimize resume bullet points for ATS compatibility.', tools: ['ChatGPT', 'Claude', 'Google Docs'], proTip: 'Build a library of 20+ proven prompt templates for different industries.' },
    { stepNumber: 3, title: 'Create Service Packages', description: 'Design tiered service packages: Basic (ATS scan + keyword optimization), Standard (full rewrite), and Premium (resume + cover letter + LinkedIn).', tools: ['Canva', 'Google Docs', 'Stripe'], proTip: 'Your Premium package should be at least 3x the price of Basic - most buyers choose the middle option.' },
    { stepNumber: 4, title: 'Build a Simple Landing Page', description: 'Create a professional one-page website showcasing your service, pricing tiers, before/after examples, and a clear call-to-action.', tools: ['Carrd', 'Framer', 'Stripe'], proTip: 'Include a free ATS score checker as a lead magnet to capture emails.' },
    { stepNumber: 5, title: 'Launch on Freelance Platforms', description: 'Create gigs on Fiverr, Upwork, and PeoplePerHour with compelling descriptions and competitive introductory pricing.', tools: ['Fiverr', 'Upwork', 'PeoplePerHour'], proTip: 'Offer your first 5 clients a 50% discount in exchange for detailed reviews.' },
    { stepNumber: 6, title: 'Develop a Quality Assurance Process', description: 'Create a checklist to review every resume before delivery: ATS compatibility, keyword density, quantified achievements, formatting consistency.', tools: ['Jobscan', 'Grammarly', 'Notion'], proTip: 'Always run the final resume through at least 2 different ATS simulators.' },
    { stepNumber: 7, title: 'Build an Email Marketing Funnel', description: 'Set up automated email sequences for leads who download your free ATS checker. Nurture them with resume tips before pitching your paid services.', tools: ['Mailchimp', 'ConvertKit', 'Zapier'], proTip: 'A 5-email nurture sequence converts 3x better than a single pitch email.' },
    { stepNumber: 8, title: 'Create Social Proof', description: 'Collect testimonials, before/after resume transformations, and success stories from clients who landed interviews after using your service.', tools: ['Loom', 'Canva', 'Trustpilot'], proTip: 'Video testimonials convert 80% better than text-only reviews.' },
    { stepNumber: 9, title: 'Scale with Templates', description: 'Build industry-specific resume templates that speed up your workflow. Create templates for tech, finance, healthcare, marketing, and more.', tools: ['Google Docs', 'Canva', 'Notion'], proTip: 'Templates should cut your per-resume work time by 60% while maintaining quality.' },
    { stepNumber: 10, title: 'Add LinkedIn Optimization', description: 'Expand your service to include LinkedIn profile optimization, headline writing, and summary crafting for an additional upsell.', tools: ['LinkedIn', 'Shield Analytics', 'ChatGPT'], proTip: 'LinkedIn optimization can be priced at 50% of your resume price for a high-margin add-on.' },
    { stepNumber: 11, title: 'Content Marketing Strategy', description: 'Post daily resume tips on LinkedIn and Twitter. Share anonymized before/after transformations to showcase your expertise.', tools: ['LinkedIn', 'Twitter', 'Buffer'], proTip: 'Posts showing specific resume mistakes get 5x more engagement than generic advice.' },
    { stepNumber: 12, title: 'Partner with Career Coaches', description: 'Reach out to career coaches and offer white-label resume services or referral commissions for sending clients your way.', tools: ['LinkedIn', 'Email', 'Calendly'], proTip: 'Offer career coaches 20% referral commission - they become your best sales channel.' },
    { stepNumber: 13, title: 'Automate Client Onboarding', description: 'Set up automated intake forms, payment processing, and delivery workflows to handle more clients without increasing work hours.', tools: ['Typeform', 'Stripe', 'Zapier', 'Google Drive'], proTip: 'A smooth onboarding experience reduces refund requests by 40%.' },
    { stepNumber: 14, title: 'Launch a Group Program', description: 'Create a "Resume Bootcamp" workshop where you teach 10-20 people at once. Charge $97-197 per person for a 2-hour live session.', tools: ['Zoom', 'Teachable', 'Stripe'], proTip: 'Group programs scale your income without scaling your time linearly.' },
    { stepNumber: 15, title: 'Build Passive Income Products', description: 'Create downloadable resume template packs, ATS optimization guides, and interview prep courses that sell on autopilot.', tools: ['Gumroad', 'Canva', 'Notion'], proTip: 'Digital products have 95% margins and can generate revenue while you sleep.' },
  ],
}

const SAMPLE_SAVED_IDEAS: SavedIdea[] = [
  {
    id: 'sample-1',
    title: 'AI-Powered Resume Optimization Service',
    category: 'AI Services',
    difficulty: 'Beginner-Intermediate',
    estimatedEarnings: '$2,000 - $8,000/month',
    timeToFirstDollar: '3-7 days',
    summary: 'Launch an AI-powered resume optimization service that helps job seekers tailor their resumes for specific job postings.',
    steps: SAMPLE_IDEA.steps,
    completedSteps: [1, 2, 3],
    savedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'sample-2',
    title: 'Print-on-Demand Store with AI Designs',
    category: 'Digital Products',
    difficulty: 'Beginner',
    estimatedEarnings: '$500 - $3,000/month',
    timeToFirstDollar: '7-14 days',
    summary: 'Use AI image generation tools to create unique designs and sell them on print-on-demand platforms with zero inventory.',
    steps: [
      { stepNumber: 1, title: 'Choose Your Niche', description: 'Pick a target market with passionate buyers.', tools: ['Google Trends', 'Etsy'], proTip: 'Niche-specific designs outsell generic ones by 5x.' },
      { stepNumber: 2, title: 'Generate AI Designs', description: 'Use Midjourney or DALL-E to create unique artwork.', tools: ['Midjourney', 'DALL-E', 'Canva'], proTip: 'Create designs in batches of 20+ for efficiency.' },
      { stepNumber: 3, title: 'List on Platforms', description: 'Upload to Redbubble, TeeSpring, and Merch by Amazon.', tools: ['Redbubble', 'TeeSpring'], proTip: 'Optimize titles and tags for search visibility.' },
    ],
    completedSteps: [1],
    savedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: 'sample-3',
    title: 'Freelance Prompt Engineering',
    category: 'Freelancing',
    difficulty: 'Intermediate',
    estimatedEarnings: '$3,000 - $10,000/month',
    timeToFirstDollar: '1-3 days',
    summary: 'Offer prompt engineering services to businesses looking to integrate AI into their workflows. Help them craft effective prompts for marketing, customer service, and content creation.',
    steps: [
      { stepNumber: 1, title: 'Build a Portfolio', description: 'Create 10-15 case studies showing prompt engineering results.', tools: ['ChatGPT', 'Notion', 'GitHub'], proTip: 'Show measurable improvements like time saved or quality gains.' },
      { stepNumber: 2, title: 'Set Up on Upwork', description: 'Create an optimized Upwork profile targeting prompt engineering gigs.', tools: ['Upwork', 'LinkedIn'], proTip: 'Use the "Prompt Engineer" title - it stands out in search.' },
    ],
    completedSteps: [],
    savedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
]

// ============================================================
// HELPERS
// ============================================================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function parseIdeaResponse(rawResult: unknown): IdeaResponse | null {
  if (!rawResult) return null
  let parsed = rawResult as Record<string, unknown>
  if (typeof parsed === 'string') {
    try { parsed = JSON.parse(parsed) } catch { return null }
  }
  if (typeof parsed !== 'object' || parsed === null) return null
  return {
    title: (parsed.title as string) ?? '',
    category: (parsed.category as string) ?? '',
    difficulty: (parsed.difficulty as string) ?? '',
    estimatedEarnings: (parsed.estimatedEarnings as string) ?? '',
    timeToFirstDollar: (parsed.timeToFirstDollar as string) ?? '',
    summary: (parsed.summary as string) ?? '',
    steps: Array.isArray(parsed.steps) ? (parsed.steps as IdeaStep[]) : [],
    answer: (parsed.answer as string) ?? undefined,
    additionalResources: Array.isArray(parsed.additionalResources) ? (parsed.additionalResources as string[]) : undefined,
    relatedSteps: Array.isArray(parsed.relatedSteps) ? (parsed.relatedSteps as number[]) : undefined,
  }
}

function getDifficultyColor(difficulty: string): string {
  const d = difficulty?.toLowerCase() ?? ''
  if (d.includes('beginner')) return 'bg-green-100 text-green-700 border-green-200'
  if (d.includes('intermediate')) return 'bg-yellow-100 text-yellow-700 border-yellow-200'
  if (d.includes('advanced') || d.includes('expert')) return 'bg-red-100 text-red-700 border-red-200'
  return 'bg-secondary text-secondary-foreground'
}

function getCategoryColor(category: string): string {
  const c = category?.toLowerCase() ?? ''
  if (c.includes('ai')) return 'bg-purple-100 text-purple-700 border-purple-200'
  if (c.includes('digital')) return 'bg-blue-100 text-blue-700 border-blue-200'
  if (c.includes('freelanc')) return 'bg-emerald-100 text-emerald-700 border-emerald-200'
  if (c.includes('passive')) return 'bg-amber-100 text-amber-700 border-amber-200'
  if (c.includes('quick')) return 'bg-rose-100 text-rose-700 border-rose-200'
  return 'bg-secondary text-secondary-foreground'
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

function SkeletonIdeaCard() {
  return (
    <div className="rounded-[0.875rem] border border-border bg-card p-6 space-y-4 animate-pulse">
      <div className="flex gap-2">
        <div className="h-6 w-24 bg-muted rounded-full" />
        <div className="h-6 w-20 bg-muted rounded-full" />
      </div>
      <div className="h-8 w-3/4 bg-muted rounded-lg" />
      <div className="flex gap-4">
        <div className="h-5 w-32 bg-muted rounded" />
        <div className="h-5 w-28 bg-muted rounded" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-full bg-muted rounded" />
        <div className="h-4 w-5/6 bg-muted rounded" />
        <div className="h-4 w-4/6 bg-muted rounded" />
      </div>
      <div className="space-y-3 pt-4">
        {[1, 2, 3].map(n => (
          <div key={n} className="h-12 w-full bg-muted rounded-lg" />
        ))}
      </div>
    </div>
  )
}

function IdeaCardDisplay({
  idea,
  isSaved,
  onSave,
  onUnsave,
  onGenerateAnother,
  onAskQuestion,
  loading,
}: {
  idea: IdeaResponse
  isSaved: boolean
  onSave: () => void
  onUnsave: () => void
  onGenerateAnother: () => void
  onAskQuestion: () => void
  loading: boolean
}) {
  const [expandedSteps, setExpandedSteps] = useState<Record<number, boolean>>({})

  const toggleStep = (stepNumber: number) => {
    setExpandedSteps(prev => ({ ...prev, [stepNumber]: !prev[stepNumber] }))
  }

  const steps = Array.isArray(idea?.steps) ? idea.steps : []

  return (
    <div className="space-y-4">
      <div className="rounded-[0.875rem] border border-border bg-card/80 backdrop-blur-md p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {idea?.category && (
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getCategoryColor(idea.category)}`}>
              {idea.category}
            </span>
          )}
          {idea?.difficulty && (
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getDifficultyColor(idea.difficulty)}`}>
              {idea.difficulty}
            </span>
          )}
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-foreground leading-tight">
          {idea?.title ?? 'Untitled Idea'}
        </h2>

        <div className="flex flex-wrap gap-4 text-sm">
          {idea?.estimatedEarnings && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <RiCoinLine className="w-4 h-4 text-primary" />
              <span className="font-medium text-foreground">{idea.estimatedEarnings}</span>
            </div>
          )}
          {idea?.timeToFirstDollar && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <RiTimeLine className="w-4 h-4 text-primary" />
              <span className="font-medium text-foreground">{idea.timeToFirstDollar}</span>
            </div>
          )}
        </div>

        {idea?.summary && (
          <div className="text-sm text-muted-foreground leading-relaxed">
            {renderMarkdown(idea.summary)}
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
          <button
            onClick={isSaved ? onUnsave : onSave}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${isSaved ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-primary/10'}`}
          >
            {isSaved ? <RiBookmarkFill className="w-3.5 h-3.5" /> : <RiBookmarkLine className="w-3.5 h-3.5" />}
            {isSaved ? 'Saved' : 'Save Idea'}
          </button>
          <button
            onClick={onGenerateAnother}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground hover:bg-primary/10 transition-all duration-200 disabled:opacity-50"
          >
            <RiRefreshLine className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Generate Another
          </button>
          <button
            onClick={onAskQuestion}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground hover:bg-primary/10 transition-all duration-200"
          >
            <RiChat3Line className="w-3.5 h-3.5" />
            Ask a Question
          </button>
        </div>
      </div>

      {/* Steps Accordion */}
      {steps.length > 0 && (
        <div className="rounded-[0.875rem] border border-border bg-card/80 backdrop-blur-md overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <RiRocketLine className="w-4 h-4 text-primary" />
              Implementation Walkthrough
              <Badge variant="secondary" className="text-xs">{steps.length} steps</Badge>
            </h3>
          </div>
          <div className="divide-y divide-border">
            {steps.map((step) => {
              const isExpanded = expandedSteps[step?.stepNumber ?? 0]
              const tools = Array.isArray(step?.tools) ? step.tools : []
              return (
                <div key={step?.stepNumber ?? Math.random()}>
                  <button
                    onClick={() => toggleStep(step?.stepNumber ?? 0)}
                    className="w-full flex items-center gap-3 px-6 py-3.5 text-left hover:bg-muted/50 transition-colors duration-200"
                  >
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                      {step?.stepNumber ?? '?'}
                    </span>
                    <span className="flex-1 text-sm font-medium text-foreground">{step?.title ?? 'Step'}</span>
                    {isExpanded ? (
                      <RiArrowDownSLine className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    ) : (
                      <RiArrowRightSLine className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    )}
                  </button>
                  {isExpanded && (
                    <div className="px-6 pb-4 pl-16 space-y-3">
                      {step?.description && (
                        <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                      )}
                      {tools.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          <RiToolsLine className="w-3.5 h-3.5 text-muted-foreground mt-0.5" />
                          {tools.map((tool, idx) => (
                            <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted text-xs text-muted-foreground font-medium">
                              {tool}
                            </span>
                          ))}
                        </div>
                      )}
                      {step?.proTip && (
                        <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
                          <RiLightbulbFlashLine className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                          <p className="text-xs text-foreground leading-relaxed">
                            <strong className="font-semibold">Pro Tip:</strong> {step.proTip}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function ChatPanel({
  isOpen,
  onClose,
  ideaTitle,
}: {
  isOpen: boolean
  onClose: () => void
  ideaTitle: string
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(async () => {
    if (!input.trim() || chatLoading) return
    const userMsg = input.trim()
    setInput('')
    setChatError('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setChatLoading(true)

    try {
      const agentMessage = `Regarding the idea '${ideaTitle}': ${userMsg}`
      const result = await callAIAgent(agentMessage, AGENT_ID)
      if (result.success && result?.response?.result) {
        let parsed = result.response.result as Record<string, unknown>
        if (typeof parsed === 'string') {
          try { parsed = JSON.parse(parsed) } catch { /* keep as is */ }
        }
        const answer = typeof parsed === 'object' && parsed !== null
          ? (parsed.answer as string) ?? (parsed.summary as string) ?? (parsed.text as string) ?? JSON.stringify(parsed)
          : String(parsed)
        const resources = typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as Record<string, unknown>).additionalResources)
          ? (parsed as Record<string, unknown>).additionalResources as string[]
          : undefined
        const related = typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as Record<string, unknown>).relatedSteps)
          ? (parsed as Record<string, unknown>).relatedSteps as number[]
          : undefined
        setMessages(prev => [...prev, { role: 'assistant', content: answer, additionalResources: resources, relatedSteps: related }])
      } else {
        setChatError(result?.error ?? 'Failed to get a response. Please try again.')
      }
    } catch {
      setChatError('Network error. Please try again.')
    }
    setChatLoading(false)
  }, [input, chatLoading, ideaTitle])

  if (!isOpen) return null

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 z-50 bg-card border-l border-border shadow-2xl flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <RiChat3Line className="w-4 h-4 text-primary" />
          Ask about this idea
        </h3>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-muted transition-colors">
          <RiCloseLine className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground text-sm py-8">
              <RiChat3Line className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>Ask anything about &quot;{ideaTitle}&quot;</p>
              <p className="text-xs mt-1">e.g., &quot;How do I get started with no budget?&quot;</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>
                {msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}
                {msg.role === 'assistant' && Array.isArray(msg.additionalResources) && msg.additionalResources.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-border/30">
                    <p className="text-xs font-semibold mb-1 opacity-70">Resources:</p>
                    {msg.additionalResources.map((r, ri) => (
                      <p key={ri} className="text-xs opacity-80">{r}</p>
                    ))}
                  </div>
                )}
                {msg.role === 'assistant' && Array.isArray(msg.relatedSteps) && msg.relatedSteps.length > 0 && (
                  <div className="mt-1.5">
                    <p className="text-xs opacity-70">Related steps: {msg.relatedSteps.join(', ')}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-xl px-4 py-3 text-sm flex items-center gap-2 text-muted-foreground">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0.15s' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0.3s' }} />
                </div>
                Thinking...
              </div>
            </div>
          )}
          {chatError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              {chatError}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-border flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }}
          placeholder="Ask a question..."
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || chatLoading}
          className="px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <RiSendPlaneFill className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

function SavedIdeaExpanded({
  idea,
  onBack,
  onToggleStep,
  onDelete,
}: {
  idea: SavedIdea
  onBack: () => void
  onToggleStep: (ideaId: string, stepNumber: number) => void
  onDelete: (ideaId: string) => void
}) {
  const steps = Array.isArray(idea?.steps) ? idea.steps : []
  const completedSteps = Array.isArray(idea?.completedSteps) ? idea.completedSteps : []
  const progressPercent = steps.length > 0 ? Math.round((completedSteps.length / steps.length) * 100) : 0

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <RiArrowLeftSLine className="w-4 h-4" />
        Back to Saved Ideas
      </button>

      <div className="rounded-[0.875rem] border border-border bg-card/80 backdrop-blur-md p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {idea?.category && (
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getCategoryColor(idea.category)}`}>
              {idea.category}
            </span>
          )}
          {idea?.difficulty && (
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getDifficultyColor(idea.difficulty)}`}>
              {idea.difficulty}
            </span>
          )}
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-foreground">{idea?.title ?? 'Untitled'}</h2>

        <div className="flex flex-wrap gap-4 text-sm">
          {idea?.estimatedEarnings && (
            <div className="flex items-center gap-1.5">
              <RiCoinLine className="w-4 h-4 text-primary" />
              <span className="font-medium">{idea.estimatedEarnings}</span>
            </div>
          )}
          {idea?.timeToFirstDollar && (
            <div className="flex items-center gap-1.5">
              <RiTimeLine className="w-4 h-4 text-primary" />
              <span className="font-medium">{idea.timeToFirstDollar}</span>
            </div>
          )}
        </div>

        {idea?.summary && (
          <div className="text-sm text-muted-foreground leading-relaxed">
            {renderMarkdown(idea.summary)}
          </div>
        )}

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium text-foreground">{completedSteps.length}/{steps.length} steps ({progressPercent}%)</span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>

        <button
          onClick={() => onDelete(idea.id)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
        >
          <RiDeleteBinLine className="w-3.5 h-3.5" />
          Delete Idea
        </button>
      </div>

      {/* Steps with checkboxes */}
      {steps.length > 0 && (
        <div className="rounded-[0.875rem] border border-border bg-card/80 backdrop-blur-md overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <RiCheckLine className="w-4 h-4 text-primary" />
              Step Checklist
            </h3>
          </div>
          <div className="divide-y divide-border">
            {steps.map((step) => {
              const isCompleted = completedSteps.includes(step?.stepNumber ?? -1)
              const tools = Array.isArray(step?.tools) ? step.tools : []
              return (
                <button
                  key={step?.stepNumber ?? Math.random()}
                  onClick={() => onToggleStep(idea.id, step?.stepNumber ?? 0)}
                  className="w-full flex items-start gap-3 px-6 py-3.5 text-left hover:bg-muted/50 transition-colors duration-200"
                >
                  <span className="flex-shrink-0 mt-0.5">
                    {isCompleted ? (
                      <RiCheckboxCircleLine className="w-5 h-5 text-primary" />
                    ) : (
                      <RiCheckboxBlankCircleLine className="w-5 h-5 text-muted-foreground" />
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      Step {step?.stepNumber}: {step?.title ?? 'Step'}
                    </p>
                    {step?.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{step.description}</p>
                    )}
                    {tools.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {tools.map((tool, idx) => (
                          <span key={idx} className="inline-flex items-center px-1.5 py-0.5 rounded bg-muted text-xs text-muted-foreground">
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                    {step?.proTip && (
                      <div className="flex items-start gap-1.5 mt-2 p-2 rounded-md bg-primary/5">
                        <RiLightbulbFlashLine className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-foreground">{step.proTip}</p>
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function Page() {
  // Navigation
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'saved' | 'settings'>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Dashboard state
  const [idea, setIdea] = useState<IdeaResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['All'])
  const [chatOpen, setChatOpen] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Saved ideas
  const [savedIdeas, setSavedIdeas] = useState<SavedIdea[]>([])
  const [savedSearch, setSavedSearch] = useState('')
  const [savedCategoryFilter, setSavedCategoryFilter] = useState<string[]>(['All'])
  const [savedStatusFilter, setSavedStatusFilter] = useState<string>('All')
  const [expandedSavedId, setExpandedSavedId] = useState<string | null>(null)

  // Load saved ideas from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LS_SAVED_IDEAS_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setSavedIdeas(parsed)
        }
      }
    } catch { /* ignore parse errors */ }
  }, [])

  // Save to localStorage when savedIdeas change
  useEffect(() => {
    try {
      localStorage.setItem(LS_SAVED_IDEAS_KEY, JSON.stringify(savedIdeas))
    } catch { /* ignore */ }
  }, [savedIdeas])

  // Toggle category filter
  const toggleCategory = useCallback((cat: string) => {
    setSelectedCategories(prev => {
      if (cat === 'All') return ['All']
      const withoutAll = prev.filter(c => c !== 'All')
      if (withoutAll.includes(cat)) {
        const result = withoutAll.filter(c => c !== cat)
        return result.length === 0 ? ['All'] : result
      }
      return [...withoutAll, cat]
    })
  }, [])

  const toggleSavedCategory = useCallback((cat: string) => {
    setSavedCategoryFilter(prev => {
      if (cat === 'All') return ['All']
      const withoutAll = prev.filter(c => c !== 'All')
      if (withoutAll.includes(cat)) {
        const result = withoutAll.filter(c => c !== cat)
        return result.length === 0 ? ['All'] : result
      }
      return [...withoutAll, cat]
    })
  }, [])

  // Generate idea
  const generateIdea = useCallback(async () => {
    setLoading(true)
    setError('')
    setActiveAgentId(AGENT_ID)
    try {
      const cats = selectedCategories.includes('All')
        ? 'any category'
        : selectedCategories.join(', ')
      const message = `Generate a random money-making idea in the category: ${cats}. Make it unique and actionable. Return a detailed implementation plan with 15-20 steps.`
      const result = await callAIAgent(message, AGENT_ID)
      if (result.success && result?.response?.result) {
        const parsed = parseIdeaResponse(result.response.result)
        if (parsed) {
          setIdea(parsed)
        } else {
          setError('Failed to parse the response. Please try again.')
        }
      } else {
        setError(result?.error ?? 'Failed to generate idea. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
    }
    setLoading(false)
    setActiveAgentId(null)
  }, [selectedCategories])

  // Save/Unsave idea
  const isIdeaSaved = useCallback((title: string) => {
    return savedIdeas.some(s => s.title === title)
  }, [savedIdeas])

  const saveCurrentIdea = useCallback(() => {
    if (!idea) return
    const newSavedIdea: SavedIdea = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      title: idea.title ?? 'Untitled',
      category: idea.category ?? '',
      difficulty: idea.difficulty ?? '',
      estimatedEarnings: idea.estimatedEarnings ?? '',
      timeToFirstDollar: idea.timeToFirstDollar ?? '',
      summary: idea.summary ?? '',
      steps: Array.isArray(idea.steps) ? idea.steps : [],
      completedSteps: [],
      savedAt: new Date().toISOString(),
    }
    setSavedIdeas(prev => [...prev, newSavedIdea])
  }, [idea])

  const unsaveCurrentIdea = useCallback(() => {
    if (!idea) return
    setSavedIdeas(prev => prev.filter(s => s.title !== idea.title))
  }, [idea])

  const deleteSavedIdea = useCallback((id: string) => {
    setSavedIdeas(prev => prev.filter(s => s.id !== id))
    setExpandedSavedId(null)
  }, [])

  const toggleStepCompletion = useCallback((ideaId: string, stepNumber: number) => {
    setSavedIdeas(prev => prev.map(idea => {
      if (idea.id !== ideaId) return idea
      const completed = Array.isArray(idea.completedSteps) ? [...idea.completedSteps] : []
      const idx = completed.indexOf(stepNumber)
      if (idx >= 0) {
        completed.splice(idx, 1)
      } else {
        completed.push(stepNumber)
      }
      return { ...idea, completedSteps: completed }
    }))
  }, [])

  // Clear all data
  const clearAllData = useCallback(() => {
    setSavedIdeas([])
    setIdea(null)
    setShowSample(false)
    localStorage.removeItem(LS_SAVED_IDEAS_KEY)
  }, [])

  // Filter saved ideas
  const filteredSavedIdeas = savedIdeas.filter(item => {
    const matchesSearch = !savedSearch || (item?.title ?? '').toLowerCase().includes(savedSearch.toLowerCase()) || (item?.category ?? '').toLowerCase().includes(savedSearch.toLowerCase())
    const matchesCategory = savedCategoryFilter.includes('All') || savedCategoryFilter.some(c => (item?.category ?? '').toLowerCase().includes(c.toLowerCase()))
    const steps = Array.isArray(item?.steps) ? item.steps : []
    const completed = Array.isArray(item?.completedSteps) ? item.completedSteps : []
    const matchesStatus = savedStatusFilter === 'All'
      || (savedStatusFilter === 'In Progress' && completed.length > 0 && completed.length < steps.length)
      || (savedStatusFilter === 'Not Started' && completed.length === 0)
      || (savedStatusFilter === 'Completed' && steps.length > 0 && completed.length === steps.length)
    return matchesSearch && matchesCategory && matchesStatus
  })

  // What to display for idea
  const displayIdea = showSample && !idea ? SAMPLE_IDEA : idea
  const displaySaved = showSample && savedIdeas.length === 0 ? SAMPLE_SAVED_IDEAS : filteredSavedIdeas

  const expandedSavedIdea = expandedSavedId
    ? (showSample && savedIdeas.length === 0
      ? SAMPLE_SAVED_IDEAS.find(s => s.id === expandedSavedId)
      : savedIdeas.find(s => s.id === expandedSavedId))
    : null

  return (
    <InlineErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        {/* Background gradient */}
        <div className="fixed inset-0 -z-10" style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }} />

        <div className="flex min-h-screen">
          {/* ---- SIDEBAR ---- */}
          <aside className={`fixed lg:sticky top-0 left-0 h-screen z-40 transition-all duration-300 ease-in-out flex flex-col ${sidebarOpen ? 'w-60' : 'w-0 lg:w-16'} bg-card/90 backdrop-blur-md border-r border-border overflow-hidden`}>
            {/* Logo */}
            <div className={`flex items-center gap-3 p-4 border-b border-border ${sidebarOpen ? '' : 'justify-center'}`}>
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
                <RiCoinLine className="w-4 h-4 text-primary-foreground" />
              </div>
              {sidebarOpen && (
                <span className="text-lg font-bold tracking-tight text-foreground">MoneyMint</span>
              )}
            </div>

            {/* Nav Items */}
            <nav className="flex-1 p-3 space-y-1">
              {[
                { id: 'dashboard' as const, label: 'Dashboard', icon: RiDashboardLine },
                { id: 'saved' as const, label: 'Saved Ideas', icon: RiBookmarkLine },
                { id: 'settings' as const, label: 'Settings', icon: RiSettings3Line },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => { setActiveScreen(item.id); setExpandedSavedId(null) }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${activeScreen === item.id ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:bg-muted hover:text-foreground'} ${sidebarOpen ? '' : 'justify-center'}`}
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  {sidebarOpen && <span>{item.label}</span>}
                </button>
              ))}
            </nav>

            {/* Agent Status (bottom) */}
            {sidebarOpen && (
              <div className="p-3 border-t border-border">
                <div className="rounded-xl bg-muted/50 p-3 space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <RiInformationLine className="w-3.5 h-3.5" />
                    Agent Status
                  </p>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                    <span className="text-xs text-muted-foreground">
                      Idea Generator
                    </span>
                    {activeAgentId && (
                      <span className="text-xs text-primary font-medium ml-auto">Active</span>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground/60 truncate">Perplexity / sonar-pro</p>
                </div>
              </div>
            )}
          </aside>

          {/* Mobile sidebar overlay */}
          {sidebarOpen && (
            <div className="fixed inset-0 bg-black/20 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
          )}

          {/* ---- MAIN CONTENT ---- */}
          <main className={`flex-1 min-w-0 transition-all duration-300 ${sidebarOpen ? 'lg:ml-0' : ''}`}>
            {/* Header */}
            <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border">
              <div className="flex items-center justify-between px-4 sm:px-6 py-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSidebarOpen(prev => !prev)}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <RiMenuLine className="w-5 h-5 text-muted-foreground" />
                  </button>
                  <h1 className="text-lg font-bold text-foreground tracking-tight">
                    {activeScreen === 'dashboard' && 'Dashboard'}
                    {activeScreen === 'saved' && 'Saved Ideas'}
                    {activeScreen === 'settings' && 'Settings'}
                  </h1>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                    <span className="text-xs font-medium hidden sm:block">Sample Data</span>
                    <Switch checked={showSample} onCheckedChange={setShowSample} />
                  </label>
                </div>
              </div>
            </header>

            <div className="p-4 sm:p-6 max-w-4xl mx-auto">
              {/* ========== DASHBOARD ========== */}
              {activeScreen === 'dashboard' && (
                <div className="space-y-6">
                  {/* Hero / Generate Section */}
                  <div className="rounded-[0.875rem] border border-border bg-card/60 backdrop-blur-md p-6 sm:p-8 text-center space-y-5">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mx-auto">
                      <HiOutlineSparkles className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-2">
                        Discover Your Next Side Hustle
                      </h2>
                      <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
                        Get AI-powered money-making ideas with step-by-step implementation plans, tools, and pro tips.
                      </p>
                    </div>

                    {/* Category Filters */}
                    <div className="flex flex-wrap justify-center gap-2">
                      {CATEGORIES.map(cat => {
                        const isActive = selectedCategories.includes(cat.label)
                        return (
                          <button
                            key={cat.label}
                            onClick={() => toggleCategory(cat.label)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border ${isActive ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-background text-muted-foreground border-border hover:border-primary/30 hover:text-foreground'}`}
                          >
                            <cat.icon className="w-3.5 h-3.5" />
                            {cat.label}
                          </button>
                        )
                      })}
                    </div>

                    {/* Generate Button */}
                    <button
                      onClick={generateIdea}
                      disabled={loading}
                      className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:translate-y-0 disabled:shadow-md"
                    >
                      {loading ? (
                        <>
                          <RiRefreshLine className="w-5 h-5 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <RiMagicLine className="w-5 h-5" />
                          Generate Idea
                        </>
                      )}
                    </button>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="rounded-[0.875rem] border border-red-200 bg-red-50 p-4 flex items-start gap-3">
                      <RiEmotionSadLine className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-red-700">{error}</p>
                        <button onClick={generateIdea} className="text-xs text-red-600 underline mt-1 hover:text-red-800">Try again</button>
                      </div>
                    </div>
                  )}

                  {/* Loading Skeleton */}
                  {loading && <SkeletonIdeaCard />}

                  {/* Idea Display */}
                  {!loading && displayIdea && (
                    <IdeaCardDisplay
                      idea={displayIdea}
                      isSaved={isIdeaSaved(displayIdea?.title ?? '')}
                      onSave={saveCurrentIdea}
                      onUnsave={unsaveCurrentIdea}
                      onGenerateAnother={generateIdea}
                      onAskQuestion={() => setChatOpen(true)}
                      loading={loading}
                    />
                  )}

                  {/* Empty State */}
                  {!loading && !displayIdea && !error && (
                    <div className="rounded-[0.875rem] border border-dashed border-border bg-card/40 p-12 text-center space-y-3">
                      <RiLightbulbFlashLine className="w-10 h-10 text-muted-foreground/30 mx-auto" />
                      <p className="text-sm text-muted-foreground">
                        Hit &quot;Generate Idea&quot; to discover your first money-making opportunity!
                      </p>
                      <p className="text-xs text-muted-foreground/60">
                        Or toggle &quot;Sample Data&quot; to preview what ideas look like.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* ========== SAVED IDEAS ========== */}
              {activeScreen === 'saved' && (
                <div className="space-y-4">
                  {expandedSavedIdea ? (
                    <SavedIdeaExpanded
                      idea={expandedSavedIdea}
                      onBack={() => setExpandedSavedId(null)}
                      onToggleStep={toggleStepCompletion}
                      onDelete={deleteSavedIdea}
                    />
                  ) : (
                    <>
                      {/* Search */}
                      <div className="relative">
                        <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                          type="text"
                          value={savedSearch}
                          onChange={(e) => setSavedSearch(e.target.value)}
                          placeholder="Search saved ideas..."
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card/80 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </div>

                      {/* Filters */}
                      <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map(cat => {
                          const isActive = savedCategoryFilter.includes(cat.label)
                          return (
                            <button
                              key={cat.label}
                              onClick={() => toggleSavedCategory(cat.label)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200 border ${isActive ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-muted-foreground border-border hover:border-primary/30'}`}
                            >
                              <cat.icon className="w-3 h-3" />
                              {cat.label}
                            </button>
                          )
                        })}
                        <div className="h-6 w-px bg-border mx-1" />
                        {['All', 'Not Started', 'In Progress', 'Completed'].map(status => (
                          <button
                            key={status}
                            onClick={() => setSavedStatusFilter(status)}
                            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200 border ${savedStatusFilter === status ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-muted-foreground border-border hover:border-primary/30'}`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>

                      {/* Grid of saved ideas */}
                      {displaySaved.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {displaySaved.map(item => {
                            const steps = Array.isArray(item?.steps) ? item.steps : []
                            const completed = Array.isArray(item?.completedSteps) ? item.completedSteps : []
                            const progressPercent = steps.length > 0 ? Math.round((completed.length / steps.length) * 100) : 0
                            return (
                              <button
                                key={item.id}
                                onClick={() => setExpandedSavedId(item.id)}
                                className="rounded-[0.875rem] border border-border bg-card/80 backdrop-blur-md p-5 text-left space-y-3 hover:shadow-lg hover:border-primary/20 transition-all duration-200 group"
                              >
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {item?.category && (
                                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getCategoryColor(item.category)}`}>
                                      {item.category}
                                    </span>
                                  )}
                                  {item?.difficulty && (
                                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getDifficultyColor(item.difficulty)}`}>
                                      {item.difficulty}
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-tight line-clamp-2">
                                  {item?.title ?? 'Untitled'}
                                </h3>
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                  {item?.estimatedEarnings && (
                                    <span className="flex items-center gap-1">
                                      <RiCoinLine className="w-3 h-3" />
                                      {item.estimatedEarnings}
                                    </span>
                                  )}
                                </div>
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span>{completed.length}/{steps.length} steps</span>
                                    <span>{progressPercent}%</span>
                                  </div>
                                  <Progress value={progressPercent} className="h-1.5" />
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      ) : (
                        <div className="rounded-[0.875rem] border border-dashed border-border bg-card/40 p-12 text-center space-y-3">
                          <RiBookmarkLine className="w-10 h-10 text-muted-foreground/30 mx-auto" />
                          <p className="text-sm text-muted-foreground">No saved ideas yet</p>
                          <p className="text-xs text-muted-foreground/60">
                            Generate an idea and bookmark it to start building your library.
                          </p>
                          <button
                            onClick={() => setActiveScreen('dashboard')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 mt-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium shadow-sm hover:shadow-md transition-all"
                          >
                            <RiMagicLine className="w-3.5 h-3.5" />
                            Generate Your First Idea
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* ========== SETTINGS ========== */}
              {activeScreen === 'settings' && (
                <div className="space-y-4 max-w-md">
                  <div className="rounded-[0.875rem] border border-border bg-card/80 backdrop-blur-md p-6 space-y-4">
                    <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
                      <RiSettings3Line className="w-4 h-4 text-primary" />
                      Preferences
                    </h3>
                    <div className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
                        <RiSunLine className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">Dark / Light Mode</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <RiSunLine className="w-3.5 h-3.5 text-muted-foreground" />
                        <Switch disabled />
                        <RiMoonLine className="w-3.5 h-3.5 text-muted-foreground" />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Theme toggle coming soon.</p>
                  </div>

                  <div className="rounded-[0.875rem] border border-red-200 bg-red-50/50 p-6 space-y-4">
                    <h3 className="text-base font-semibold text-red-700 flex items-center gap-2">
                      <RiDeleteBinLine className="w-4 h-4" />
                      Danger Zone
                    </h3>
                    <p className="text-sm text-red-600">
                      Clear all saved ideas and progress data. This action cannot be undone.
                    </p>
                    <button
                      onClick={clearAllData}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                      <RiDeleteBinLine className="w-3.5 h-3.5" />
                      Clear All Data
                    </button>
                  </div>

                  {/* Agent info */}
                  <div className="rounded-[0.875rem] border border-border bg-card/80 backdrop-blur-md p-6 space-y-3">
                    <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
                      <RiBarChartBoxLine className="w-4 h-4 text-primary" />
                      Agent Information
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Agent Name</span>
                        <span className="font-medium text-foreground">Idea Generator Agent</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Provider</span>
                        <span className="font-medium text-foreground">Perplexity / sonar-pro</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Response Type</span>
                        <span className="font-medium text-foreground">JSON (structured)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Status</span>
                        <span className="inline-flex items-center gap-1.5 text-green-600 font-medium">
                          <span className="w-2 h-2 rounded-full bg-green-500" />
                          Online
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>

        {/* Chat Panel */}
        <ChatPanel
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          ideaTitle={displayIdea?.title ?? ''}
        />

        {/* Chat panel overlay */}
        {chatOpen && (
          <div className="fixed inset-0 bg-black/20 z-40 sm:block" onClick={() => setChatOpen(false)} style={{ right: '24rem' }} />
        )}
      </div>
    </InlineErrorBoundary>
  )
}
