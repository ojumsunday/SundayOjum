import type {
  AdSlot,
  Article,
  Category,
  ContactSubmission,
  JobListing,
  Label,
  OpportunityListing,
} from '../types/cms';

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-technology',
    name: 'Technology',
    slug: 'technology',
    description: 'Computing infrastructure, software engineering, hardware breakthroughs, and digital systems shaping modern life.',
    displayOrder: 1,
  },
  {
    id: 'cat-ai',
    name: 'Artificial Intelligence',
    slug: 'artificial-intelligence',
    description: 'Foundation models, applied machine intelligence, policy, safety, and enterprise adoption.',
    displayOrder: 2,
  },
  {
    id: 'cat-entrepreneurship',
    name: 'Entrepreneurship',
    slug: 'entrepreneurship',
    description: 'Founder insights, company building, product strategy, and lessons from resilient startups.',
    displayOrder: 3,
  },
  {
    id: 'cat-investment',
    name: 'Investment',
    slug: 'investment',
    description: 'Venture capital, public markets, private equity, and capital allocation across emerging and global economies.',
    displayOrder: 4,
  },
  {
    id: 'cat-businesses',
    name: 'Businesses',
    slug: 'businesses',
    description: 'Corporate strategy, operating models, trade, and leadership inside growing institutions.',
    displayOrder: 5,
  },
  {
    id: 'cat-jobs',
    name: 'Jobs & Careers',
    slug: 'jobs-and-careers',
    description: 'Curated engineering, product, operations, research, and executive roles worldwide.',
    displayOrder: 6,
  },
  {
    id: 'cat-opportunities',
    name: 'Opportunities',
    slug: 'opportunities',
    description: 'Scholarships, research grants, founder fellowships, accelerators, and global competitions.',
    displayOrder: 7,
  },
];

export const SEED_LABELS: Label[] = [
  { id: 'lbl-analysis', name: 'Analysis', slug: 'analysis' },
  { id: 'lbl-deep-dive', name: 'Deep Dive', slug: 'deep-dive' },
  { id: 'lbl-startups', name: 'Startups', slug: 'startups' },
  { id: 'lbl-policy', name: 'Policy', slug: 'policy' },
  { id: 'lbl-markets', name: 'Markets', slug: 'markets' },
  { id: 'lbl-remote', name: 'Remote Work', slug: 'remote-work' },
  { id: 'lbl-africa', name: 'Africa Tech', slug: 'africa-tech' },
  { id: 'lbl-leadership', name: 'Leadership', slug: 'leadership' },
  { id: 'lbl-safety', name: 'AI Safety', slug: 'ai-safety' },
  { id: 'lbl-funding', name: 'Funding', slug: 'funding' },
  { id: 'lbl-fellowships', name: 'Fellowships', slug: 'fellowships' },
  { id: 'lbl-guide', name: 'Guide', slug: 'guide' },
];

// Clearly identified sample articles for initial testing prior to connecting Supabase.
// Administrators can edit or delete every sample item from the /admin dashboard.
export const SEED_ARTICLES: Article[] = [
  {
    id: 'art-sample-1',
    title: 'How Independent Research Labs Are Redefining Practical AI Deployment',
    slug: 'independent-research-labs-practical-ai-deployment',
    excerpt:
      'Smaller, capital-efficient engineering teams are outpacing legacy conglomerates by trading massive model sprawl for reliable, domain-specific systems built on disciplined data.',
    featuredImageUrl: '/src/assets/images/hero_ai_datacenter_1798814538942.jpg',
    imageAlt: 'Engineers collaborating around a sunlit architectural table inside an AI research studio',
    imageCaption: 'Small applied research teams prioritize measurable reliability over raw parameter counts. Sample editorial photography.',
    categoryId: 'cat-ai',
    category: SEED_CATEGORIES[1],
    labels: [SEED_LABELS[0], SEED_LABELS[1], SEED_LABELS[8]],
    authorName: 'Sunday Ojum Editorial',
    authorRole: 'Technology & AI Desk',
    status: 'published',
    isFeatured: true,
    isTrending: true,
    isSample: true,
    viewsCount: 1842,
    readTimeMinutes: 5,
    seoTitle: 'How Independent Labs Redefine Practical AI Deployment',
    seoDescription:
      'An editorial analysis of how focused engineering teams deliver measurable enterprise value with smaller, disciplined artificial intelligence systems.',
    publishedAt: '2026-12-29T09:00:00.000Z',
    createdAt: '2026-12-28T15:00:00.000Z',
    updatedAt: '2026-12-29T09:00:00.000Z',
    content: `Across software studios from Lagos to Zurich, the loudest conversation in artificial intelligence is quietly shifting away from benchmark spectacles toward something far more durable: operational reliability.

For the past three years, capital flowed largely to teams promising the largest general-purpose model. Yet procurement teams inside banks, logistics operators, and healthcare clinics discovered a persistent gap between an impressive demonstration and a dependable daily workflow.

Independent research labs have stepped into that gap with an unexpectedly pragmatic playbook. Rather than training everything from scratch, they pair compact open-weight foundations with rigorously curated domain records, strict verification checks, and human-in-the-loop review interfaces.

> The next decisive advantage in software will not belong to the firm with the biggest compute bill, but to the team that understands its customers’ failure modes best.

## Discipline Over Scale

When a mid-sized logistics operator deploys an automated document extractor, a 2% hallucination rate creates more manual cleanup than it saves. Teams operating with lean budgets treat evaluation datasets as core product infrastructure—building test suites long before polishing user interfaces.

Three operating principles consistently appear among profitable applied AI startups:

- Narrow the initial workflow until accuracy can be audited line by line.
- Keep latency and inference costs predictable inside every customer contract.
- Build transparent correction paths so domain specialists improve the system automatically.

## What This Means for Builders and Investors

As foundation costs continue falling each quarter, defensibility migrates upstream to distribution, proprietary workflow data, and regulatory trust. For founders entering the market today, that shift levels the playing field dramatically.

Sample testing article: Replace or delete this story from the Admin Dashboard once your Supabase database is connected.`,
  },
  {
    id: 'art-sample-2',
    title: 'Inside the New Economics of Edge Silicon and Low-Power Compute',
    slug: 'economics-of-edge-silicon-low-power-compute',
    excerpt:
      'Energy constraints inside hyperscale data centers are pushing chipmakers and infrastructure teams to rethink where heavy computation should actually live.',
    featuredImageUrl: '/src/assets/images/article_tech_chip_1798814538291.jpg',
    imageAlt: 'Macro photograph of a precision silicon semiconductor wafer on matte slate',
    imageCaption: 'Specialized low-power silicon is expanding local processing capacity. Sample editorial photography.',
    categoryId: 'cat-technology',
    category: SEED_CATEGORIES[0],
    labels: [SEED_LABELS[1], SEED_LABELS[4]],
    authorName: 'Sunday Ojum Editorial',
    authorRole: 'Infrastructure Desk',
    status: 'published',
    isFeatured: false,
    isTrending: true,
    isSample: true,
    viewsCount: 1290,
    readTimeMinutes: 4,
    seoTitle: 'The New Economics of Edge Silicon & Low-Power Compute',
    seoDescription:
      'Why rising electricity demand and latency budgets are accelerating investment in specialized edge semiconductors.',
    publishedAt: '2026-12-27T11:30:00.000Z',
    createdAt: '2026-12-26T16:00:00.000Z',
    updatedAt: '2026-12-27T11:30:00.000Z',
    content: `Power availability has become the single most decisive bottleneck in global computing expansion. While headline announcements focus on multi-gigawatt clusters, hardware architects are quietly engineering a parallel revolution on the edge.

Modern laptops, industrial sensors, and regional network gateways now carry dedicated neural acceleration blocks capable of running transcription, anomaly detection, and lightweight inference entirely offline.

## Lower Latency, Predictable Margins

Moving routine computation off centralized cloud GPUs solves two urgent engineering problems simultaneously. First, response times drop from hundreds of milliseconds to near-instantaneous local execution. Second, recurring cloud inference bills stop eating directly into software gross margins.

For businesses operating in markets with variable bandwidth or strict data-residency laws, hybrid compute architectures are no longer a luxury—they are the baseline required for resilient digital service delivery.

Sample testing article: Manage or remove this entry inside /admin.`,
  },
  {
    id: 'art-sample-3',
    title: 'Building Capital-Efficient Startups When Venture Funding Turns Selective',
    slug: 'building-capital-efficient-startups-selective-venture',
    excerpt:
      'Founders who master early customer revenue, lean distribution, and clean unit economics are negotiating stronger terms in a disciplined market.',
    featuredImageUrl: '/src/assets/images/article_founder_studio_1798814540298.jpg',
    imageAlt: 'Two startup founders reviewing printed strategy documents across an oak desk',
    imageCaption: 'Resilient founders prioritize customer cash flow before chasing expansion rounds. Sample editorial photography.',
    categoryId: 'cat-entrepreneurship',
    category: SEED_CATEGORIES[2],
    labels: [SEED_LABELS[2], SEED_LABELS[9], SEED_LABELS[7]],
    authorName: 'Sunday Ojum Editorial',
    authorRole: 'Startups & Founders Desk',
    status: 'published',
    isFeatured: true,
    isTrending: true,
    isSample: true,
    viewsCount: 1510,
    readTimeMinutes: 5,
    seoTitle: 'Building Capital-Efficient Startups in a Selective Market',
    seoDescription:
      'Practical lessons for founders building durable, revenue-backed companies without over-relying on venture capital.',
    publishedAt: '2026-12-25T08:00:00.000Z',
    createdAt: '2026-12-24T12:00:00.000Z',
    updatedAt: '2026-12-25T08:00:00.000Z',
    content: `A quieter, healthier era of entrepreneurship has arrived. Instead of celebrating headcount growth and subsidized user acquisition, experienced founders are returning to timeless business fundamentals: solve an expensive problem, price honestly, and collect cash early.

Across B2B software, climate logistics, and financial infrastructure, the most resilient companies share a strikingly similar habit. They spend their first twelve months embedded closely with five to ten paying design partners rather than chasing premature press releases.

> Revenue is the clearest form of customer feedback—and the least dilutive source of growth capital a founder can raise.

## Practical Checkpoints Before Scaling

1. Confirm that early customers renew without steep discounting.
2. Measure payback period on every sales channel before expanding marketing spend.
3. Keep core engineering teams small enough that decision velocity stays high.

When external capital does make sense—to accelerate proven distribution or finance physical inventory—companies operating with clean fundamentals approach investors from a position of clarity rather than urgency.

Sample testing article: Edit or delete this article from the private Admin Dashboard.`,
  },
  {
    id: 'art-sample-4',
    title: 'Patient Capital: Where Institutional Investors Are Looking Heading Into 2027',
    slug: 'patient-capital-institutional-investors-2027',
    excerpt:
      'Long-horizon funds are reallocating toward energy transition grids, industrial software, and profitable cross-border payments infrastructure.',
    featuredImageUrl: '/src/assets/images/article_investment_finance_1798814539024.jpg',
    imageAlt: 'Contemporary glass and limestone commercial towers viewed upward against a bright sky',
    imageCaption: 'Institutional allocation is favoring durable cash-generating infrastructure. Sample editorial photography.',
    categoryId: 'cat-investment',
    category: SEED_CATEGORIES[3],
    labels: [SEED_LABELS[4], SEED_LABELS[9], SEED_LABELS[0]],
    authorName: 'Sunday Ojum Editorial',
    authorRole: 'Markets & Capital Desk',
    status: 'published',
    isFeatured: false,
    isTrending: true,
    isSample: true,
    viewsCount: 980,
    readTimeMinutes: 4,
    seoTitle: 'Where Institutional Investors Are Looking in 2027',
    seoDescription:
      'How family offices, pension funds, and venture partners are shifting capital toward essential infrastructure and resilient cash flows.',
    publishedAt: '2026-12-22T10:15:00.000Z',
    createdAt: '2026-12-21T14:20:00.000Z',
    updatedAt: '2026-12-22T10:15:00.000Z',
    content: `After several years of rapid interest-rate adjustments, institutional allocators are re-evaluating portfolios around durability, real-economy demand, and measurable cash yields.

Rather than chasing short-term narrative cycles, family offices and growth-stage funds are dedicating deeper diligence to three overlapping sectors: grid modernization, industrial automation software, and compliant cross-border settlement rails.

## The Return of Fundamentals

Underwriting committees now spend far more time examining gross margin trajectories, customer concentration risk, and governance controls. For founders and mid-market executives seeking strategic capital, clean financial reporting has become a decisive competitive differentiator.

Sample testing article: Replace with live reporting once connected to Supabase.`,
  },
  {
    id: 'art-sample-5',
    title: 'Operational Clarity: Lessons From Mid-Market Firms Scaling Across Borders',
    slug: 'operational-clarity-mid-market-firms-scaling',
    excerpt:
      'Expanding into a second regional market exposes hidden weaknesses in documentation, pricing governance, and executive communication.',
    featuredImageUrl: '/src/assets/images/article_business_meeting_1798814540392.jpg',
    imageAlt: 'Overhead view of a minimalist executive table with notebook, fountain pen, tablet, and espresso',
    imageCaption: 'Written operating standards help regional teams maintain consistency as they grow. Sample editorial photography.',
    categoryId: 'cat-businesses',
    category: SEED_CATEGORIES[4],
    labels: [SEED_LABELS[7], SEED_LABELS[11]],
    authorName: 'Sunday Ojum Editorial',
    authorRole: 'Business Strategy Desk',
    status: 'published',
    isFeatured: false,
    isTrending: false,
    isSample: true,
    viewsCount: 740,
    readTimeMinutes: 4,
    seoTitle: 'Operational Clarity for Firms Scaling Across Borders',
    seoDescription:
      'Key strategy and governance habits that help growing companies expand into new markets without losing execution quality.',
    publishedAt: '2026-12-18T14:00:00.000Z',
    createdAt: '2026-12-17T10:00:00.000Z',
    updatedAt: '2026-12-18T14:00:00.000Z',
    content: `Most businesses do not stumble abroad because their core product stops working. They stumble because informal habits that functioned effortlessly inside a single city fail quietly across time zones, currencies, and local regulations.

Companies that transition smoothly from local champions to multi-market operators invest early in written decision logs, transparent unit-level reporting, and empowered regional managers who share clear customer-service standards.

## Designing Systems Before Headcount

Before adding layers of management, leadership teams benefit from documenting the five workflows that drive 80% of revenue and customer retention. Clarity reduces coordination drag—and frees senior talent to focus on market relationships.

Sample testing article: Edit or delete inside the Admin Dashboard.`,
  },
  {
    id: 'art-sample-6',
    title: 'A Practical Guide to Winning Competitive Global Fellowships and Research Grants',
    slug: 'practical-guide-global-fellowships-research-grants',
    excerpt:
      'Selection committees consistently reward applicants who articulate a clear problem statement, verifiable momentum, and thoughtful long-term impact.',
    featuredImageUrl: '/src/assets/images/article_careers_fellowship_1798814540380.jpg',
    imageAlt: 'Young international fellows walking across a sunlit modern university courtyard',
    imageCaption: 'Strong applications connect personal track records to concrete, measurable goals. Sample editorial photography.',
    categoryId: 'cat-opportunities',
    category: SEED_CATEGORIES[6],
    labels: [SEED_LABELS[10], SEED_LABELS[11]],
    authorName: 'Sunday Ojum Editorial',
    authorRole: 'Careers & Opportunities Desk',
    status: 'published',
    isFeatured: false,
    isTrending: true,
    isSample: true,
    viewsCount: 2140,
    readTimeMinutes: 6,
    seoTitle: 'Guide to Winning Global Fellowships & Research Grants',
    seoDescription:
      'Actionable advice for scholars, founders, and early-career professionals preparing standout scholarship and fellowship applications.',
    publishedAt: '2026-12-15T09:00:00.000Z',
    createdAt: '2026-12-14T11:00:00.000Z',
    updatedAt: '2026-12-15T09:00:00.000Z',
    content: `Thousands of qualified candidates apply to leading scholarships, research grants, and leadership fellowships every cycle—yet only a fraction advance past the initial reading round. The difference rarely comes down to perfection alone; it comes down to precision and credibility.

Reviewers reading hundreds of essays in a single week look immediately for three signals: clarity of purpose, concrete evidence of initiative, and a realistic explanation of why this specific program matters right now.

## Structuring a Memorable Application

- Open with the specific problem you are working to solve rather than a broad life summary.
- Replace vague adjectives with verifiable outcomes, projects shipped, or communities served.
- Choose recommenders who have closely observed your work, not merely senior titles.

Treat every application as an executive briefing: concise, structured, honest about current limitations, and unmistakably purposeful.

Sample testing article: Replace or delete inside /admin.`,
  },
];

export const SEED_JOBS: JobListing[] = [
  {
    id: 'job-sample-1',
    title: 'Senior Full-Stack Engineer (TypeScript & Postgres)',
    slug: 'senior-full-stack-engineer-typescript-postgres',
    company: 'Kova Ledger Systems',
    location: 'London / Remote (EMEA)',
    workMode: 'Remote',
    employmentType: 'Full-time',
    salaryRange: '$95,000 – $125,000 / year',
    deadline: '2027-02-15',
    applyUrl: 'https://sundayojum.com/contact',
    summary: 'Design and ship resilient treasury and reconciliation interfaces serving B2B finance teams across Europe and Africa.',
    description:
      'Sample testing job listing. You will collaborate directly with product and security engineers to build dependable TypeScript APIs, PostgreSQL schemas, and accessible React dashboards.',
    requirements:
      '4+ years with TypeScript and React\nStrong relational database modeling with PostgreSQL\nExperience building clean REST APIs and automated tests',
    status: 'published',
    isFeatured: true,
    isSample: true,
    publishedAt: '2026-12-28T09:00:00.000Z',
    createdAt: '2026-12-28T09:00:00.000Z',
    updatedAt: '2026-12-28T09:00:00.000Z',
  },
  {
    id: 'job-sample-2',
    title: 'Applied AI Solutions Architect',
    slug: 'applied-ai-solutions-architect',
    company: 'Veridian Analytics',
    location: 'Lagos / Hybrid',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    salaryRange: 'Competitive + Equity',
    deadline: '2027-02-01',
    applyUrl: 'https://sundayojum.com/contact',
    summary: 'Lead enterprise evaluations, retrieval pipelines, and reliability benchmarks for financial and logistics clients.',
    description:
      'Sample testing job listing. Translate ambiguous operational bottlenecks into measurable AI-assisted systems with clear human oversight.',
    requirements:
      'Proven deployment experience with Python or TypeScript\nFamiliarity with evaluation suites and data privacy practices\nStrong stakeholder communication skills',
    status: 'published',
    isFeatured: true,
    isSample: true,
    publishedAt: '2026-12-26T10:00:00.000Z',
    createdAt: '2026-12-26T10:00:00.000Z',
    updatedAt: '2026-12-26T10:00:00.000Z',
  },
  {
    id: 'job-sample-3',
    title: 'Investment Analyst — Early-Stage Technology',
    slug: 'investment-analyst-early-stage-technology',
    company: 'Northbridge Seed Partners',
    location: 'Nairobi / Hybrid',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    salaryRange: '$48,000 – $65,000 / year',
    deadline: '2027-01-31',
    applyUrl: 'https://sundayojum.com/contact',
    summary: 'Source seed-stage founders, conduct market diligence, and support portfolio financial modeling across sub-Saharan Africa.',
    description:
      'Sample testing job listing. Join a compact investment team backing infrastructure, climate, and enterprise software startups.',
    requirements:
      '2+ years in venture capital, corporate strategy, or fintech operations\nAnalytical rigor and crisp memo-writing ability\nGenuine curiosity about emerging markets',
    status: 'published',
    isFeatured: false,
    isSample: true,
    publishedAt: '2026-12-24T08:30:00.000Z',
    createdAt: '2026-12-24T08:30:00.000Z',
    updatedAt: '2026-12-24T08:30:00.000Z',
  },
  {
    id: 'job-sample-4',
    title: 'Product Operations Lead',
    slug: 'product-operations-lead',
    company: 'Helios Commerce Cloud',
    location: 'Remote (Global)',
    workMode: 'Remote',
    employmentType: 'Full-time',
    salaryRange: '$75,000 – $95,000 / year',
    deadline: '2027-02-28',
    applyUrl: 'https://sundayojum.com/contact',
    summary: 'Coordinate customer feedback loops, release readiness, and operational analytics across distributed product squads.',
    description:
      'Sample testing job listing. Build lightweight documentation, onboarding guides, and KPI rituals that keep product teams aligned.',
    requirements:
      'Experience in SaaS product operations or program management\nFluency with SQL and modern analytics dashboards\nStrong async writing habits',
    status: 'published',
    isFeatured: true,
    isSample: true,
    publishedAt: '2026-12-21T12:00:00.000Z',
    createdAt: '2026-12-21T12:00:00.000Z',
    updatedAt: '2026-12-21T12:00:00.000Z',
  },
];

export const SEED_OPPORTUNITIES: OpportunityListing[] = [
  {
    id: 'opp-sample-1',
    title: 'Global Innovation & Public Technology Fellowship 2027',
    slug: 'global-innovation-public-technology-fellowship-2027',
    organization: 'Civic Futures Institute',
    opportunityType: 'fellowship',
    location: 'Global / Hybrid Cohort',
    fundingAmount: '$25,000 Stipend + Travel',
    deadline: '2027-03-15',
    applyUrl: 'https://sundayojum.com/contact',
    summary: 'A nine-month paid fellowship supporting engineers, policy researchers, and founders building open digital infrastructure.',
    description:
      'Sample testing opportunity. Selected fellows receive mentorship from global technology leaders, research stipends, and direct introductions to institutional partners.',
    eligibility:
      'Open to mid-career technologists, researchers, and founders worldwide\nMinimum 3 years of applied experience\nFluency in English for cohort seminars',
    status: 'published',
    isFeatured: true,
    isSample: true,
    publishedAt: '2026-12-27T09:00:00.000Z',
    createdAt: '2026-12-27T09:00:00.000Z',
    updatedAt: '2026-12-27T09:00:00.000Z',
  },
  {
    id: 'opp-sample-2',
    title: 'Sustainable Enterprise & Climate Founders Grant',
    slug: 'sustainable-enterprise-climate-founders-grant',
    organization: 'Meridian Impact Foundation',
    opportunityType: 'grant',
    location: 'Africa & Emerging Markets',
    fundingAmount: 'Up to $50,000 Equity-Free',
    deadline: '2027-02-20',
    applyUrl: 'https://sundayojum.com/contact',
    summary: 'Non-dilutive capital for early-stage ventures advancing clean power access, agricultural logistics, or circular manufacturing.',
    description:
      'Sample testing opportunity. Grants fund pilot deployments, hardware verification, and local distribution partnerships.',
    eligibility:
      'Registered early-stage company with working prototype\nClear measurable social or climate impact metric\nFounding team based in eligible regions',
    status: 'published',
    isFeatured: true,
    isSample: true,
    publishedAt: '2026-12-24T11:00:00.000Z',
    createdAt: '2026-12-24T11:00:00.000Z',
    updatedAt: '2026-12-24T11:00:00.000Z',
  },
  {
    id: 'opp-sample-3',
    title: 'Masters in Applied AI & Data Economics Scholarship',
    slug: 'masters-applied-ai-data-economics-scholarship',
    organization: 'International Scholars Trust',
    opportunityType: 'scholarship',
    location: 'United Kingdom & Europe',
    fundingAmount: 'Full Tuition + Living Allowance',
    deadline: '2027-04-01',
    applyUrl: 'https://sundayojum.com/contact',
    summary: 'Fully funded postgraduate scholarship supporting high-potential graduates pursuing quantitative computing and economic policy.',
    description:
      'Sample testing opportunity. Recipients gain access to faculty mentorship, annual symposiums, and international alumni networks.',
    eligibility:
      'Bachelor’s degree with strong academic standing\nDemonstrated interest in applied technology or economic development\nTwo academic or professional reference letters',
    status: 'published',
    isFeatured: true,
    isSample: true,
    publishedAt: '2026-12-20T09:00:00.000Z',
    createdAt: '2026-12-20T09:00:00.000Z',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
];

export const SEED_AD_SLOTS: AdSlot[] = [
  {
    id: 'ad-below-nav',
    placementKey: 'below_nav',
    name: 'Below Navigation Banner',
    description: 'Leaderboard or responsive banner placed cleanly beneath the main publication header.',
    format: 'banner',
    provider: 'adsterra',
    embedCode: '',
    enabled: false,
    maxHeightPx: 110,
    updatedAt: '2026-12-29T00:00:00.000Z',
  },
  {
    id: 'ad-home-between',
    placementKey: 'home_between_sections',
    name: 'Homepage Between Sections',
    description: 'Horizontal or native banner displayed between editorial sections on the homepage.',
    format: 'native_banner',
    provider: 'adsterra',
    embedCode: '',
    enabled: true,
    maxHeightPx: 180,
    updatedAt: '2026-12-29T00:00:00.000Z',
  },
  {
    id: 'ad-article-inline',
    placementKey: 'article_in_content',
    name: 'Within Article Content',
    description: 'Non-intrusive native banner inserted automatically after the third paragraph of articles.',
    format: 'native_banner',
    provider: 'adsterra',
    embedCode: '',
    enabled: true,
    maxHeightPx: 200,
    updatedAt: '2026-12-29T00:00:00.000Z',
  },
  {
    id: 'ad-between-jobs',
    placementKey: 'between_jobs',
    name: 'Between Job Listings',
    description: 'Sponsored or native unit placed cleanly inside the Jobs & Careers feed.',
    format: 'native_banner',
    provider: 'adsterra',
    embedCode: '',
    enabled: true,
    maxHeightPx: 160,
    updatedAt: '2026-12-29T00:00:00.000Z',
  },
  {
    id: 'ad-sidebar',
    placementKey: 'sidebar',
    name: 'Sidebar Banner',
    description: 'Vertical or 300×250 rectangle inside article and category reading sidebars.',
    format: 'banner',
    provider: 'adsterra',
    embedCode: '',
    enabled: true,
    maxHeightPx: 280,
    updatedAt: '2026-12-29T00:00:00.000Z',
  },
  {
    id: 'ad-below-article',
    placementKey: 'below_article',
    name: 'Below Article Content',
    description: 'Native recommendation or banner unit displayed at the conclusion of an article.',
    format: 'native_banner',
    provider: 'adsterra',
    embedCode: '',
    enabled: true,
    maxHeightPx: 220,
    updatedAt: '2026-12-29T00:00:00.000Z',
  },
];

export const SEED_CONTACT_MESSAGES: ContactSubmission[] = [];
