import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useSeoMeta } from '../lib/seo';
import type { InquiryType } from '../types/cms';

export type StaticPageVariant =
  | 'about'
  | 'contact'
  | 'advertise'
  | 'privacy'
  | 'terms'
  | 'editorial'
  | 'disclaimer';

interface PageCopy {
  title: string;
  subtitle: string;
  description: string;
  canonicalPath: string;
  sections: Array<{ heading: string; body: string }>;
}

const STATIC_COPY: Record<StaticPageVariant, PageCopy> = {
  about: {
    title: 'About SUNDAY OJUM',
    subtitle: 'Ideas. Innovation. Opportunities.',
    description:
      'Learn about SUNDAY OJUM, an independent digital publication covering technology, artificial intelligence, entrepreneurship, investment, businesses, and career opportunities.',
    canonicalPath: '/about',
    sections: [
      {
        heading: 'Our Mission',
        body: 'SUNDAY OJUM exists to connect ambitious readers with clear analysis, credible reporting, and high-value opportunities across technology, business, and global markets. We prioritize depth, practical utility, and calm editorial clarity over sensationalism.',
      },
      {
        heading: 'What We Cover',
        body: 'Our editorial desks track seven interconnected pillars: Technology, Artificial Intelligence, Entrepreneurship, Investment, Businesses, Jobs & Careers, and Opportunities—including verified scholarships, research grants, and founder fellowships.',
      },
      {
        heading: 'Editorial Independence',
        body: 'Every article, briefing, and curated listing is evaluated against strict editorial standards. Sponsored placements and third-party advertisements are always clearly labeled and visually separated from independent reporting.',
      },
    ],
  },
  contact: {
    title: 'Contact Us',
    subtitle: 'Editorial tips, corrections, partnerships, and general inquiries.',
    description:
      'Reach the SUNDAY OJUM editorial desk, business team, or partnerships office directly.',
    canonicalPath: '/contact',
    sections: [
      {
        heading: 'Editorial Desk & Tips',
        body: 'Have a story pitch, research finding, verified opportunity, or correction? Send details using the inquiry form below. Our editors review submissions regularly and follow up on stories with supporting documentation.',
      },
    ],
  },
  advertise: {
    title: 'Advertise With Us',
    subtitle: 'Sponsorships, native banners, and curated talent placements.',
    description:
      'Partner with SUNDAY OJUM to reach founders, technologists, investors, executives, and career-focused professionals.',
    canonicalPath: '/advertise',
    sections: [
      {
        heading: 'Audience Profile',
        body: 'SUNDAY OJUM serves software engineers, AI researchers, startup founders, analysts, business operators, and graduates actively seeking roles, funding, and educational fellowships.',
      },
      {
        heading: 'Available Ad Placements',
        body: 'We support non-intrusive banner and native banner formats designed to preserve reading comfort on desktop and mobile: Below Navigation Banner, Homepage Between Sections, Within Article Content, Between Job Listings, Reading Sidebar, and Below Article Content.',
      },
      {
        heading: 'Ad Quality Standards',
        body: 'Third-party networks such as Adsterra and direct sponsors run inside isolated, clearly labeled containers that never block navigation, obscure editorial prose, or disrupt mobile usability.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How SUNDAY OJUM collects, uses, and safeguards reader information.',
    description:
      'Read the Privacy Policy for SUNDAY OJUM, including details on cookies, analytics, third-party advertising networks, and contact submissions.',
    canonicalPath: '/privacy-policy',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'When you browse publicly available articles, no account or personal profile is required. If you voluntarily submit a message through our Contact Us or Advertise With Us forms, we store your name, email address, subject, and message strictly to respond to your inquiry.',
      },
      {
        heading: 'Third-Party Advertising & Cookies',
        body: 'To keep our journalism free to read, SUNDAY OJUM may display advertisements served by third-party networks such as Adsterra. These partners may use cookies or standard web beacons subject to their own privacy notices to deliver relevant, non-intrusive ads and limit repetition.',
      },
      {
        heading: 'Security & Data Retention',
        body: 'Backend data is protected by PostgreSQL Row Level Security policies and encrypted transport. We never sell reader contact submissions to third parties. Contact us anytime to request deletion of a message you submitted.',
      },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    subtitle: 'Terms governing access to and use of SUNDAY OJUM.',
    description:
      'Review the Terms and Conditions for reading, sharing, and interacting with content published on SUNDAY OJUM.',
    canonicalPath: '/terms',
    sections: [
      {
        heading: 'Acceptance of Terms',
        body: 'By accessing SUNDAY OJUM, you agree to use the publication responsibly and in compliance with applicable laws. Content may be read, cited, and shared with clear attribution and a link back to the original article URL.',
      },
      {
        heading: 'Intellectual Property',
        body: 'All original articles, layouts, photography commissioned by the publication, and editorial branding belong to SUNDAY OJUM unless explicitly credited to third-party contributors or external sources.',
      },
      {
        heading: 'External Links & Listings',
        body: 'Job announcements, scholarships, grants, fellowships, and sponsor units frequently link to external websites. SUNDAY OJUM does not control third-party portals and encourages applicants to verify official deadlines and requirements directly.',
      },
    ],
  },
  editorial: {
    title: 'Editorial Policy',
    subtitle: 'Standards for accuracy, attribution, corrections, and independence.',
    description:
      'Explore SUNDAY OJUM editorial standards covering fact-checking, sourcing, AI transparency, corrections, and sponsorship separation.',
    canonicalPath: '/editorial-policy',
    sections: [
      {
        heading: 'Accuracy & Verification',
        body: 'Every published report prioritizes primary sources, verifiable records, and balanced context. When publishing job or scholarship announcements, we link to official organization portals whenever available.',
      },
      {
        heading: 'Corrections',
        body: 'If a factual error is identified after publication, we update the article promptly and record the correction transparently. Readers can report errors through our Contact Us form by selecting Correction.',
      },
      {
        heading: 'Commercial Separation',
        body: 'Advertising partners, job sponsors, and affiliate programs do not dictate editorial conclusions. Sponsored units and native advertisements are always marked clearly as Advertisement.',
      },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    subtitle: 'Important notices regarding informational, financial, and career content.',
    description:
      'Read the SUNDAY OJUM disclaimer regarding investment analysis, external opportunities, and informational journalism.',
    canonicalPath: '/disclaimer',
    sections: [
      {
        heading: 'Not Financial, Legal, or Career Advice',
        body: 'Articles covering investment, capital markets, entrepreneurship, and business strategy are published strictly for informational and educational purposes. They do not constitute personalized financial, tax, or legal advice.',
      },
      {
        heading: 'Third-Party Opportunities',
        body: 'SUNDAY OJUM curates scholarships, grants, fellowships, and job announcements in good faith. We never charge application fees on behalf of employers or scholarship boards. Always confirm eligibility, dates, and legitimacy on the official organization site before submitting sensitive information.',
      },
      {
        heading: 'Limitation of Liability',
        body: 'While we strive to keep every page accurate and up to date, SUNDAY OJUM makes no warranties regarding uninterrupted availability or external website accuracy.',
      },
    ],
  },
};

export function StaticPage({ variant }: { variant: StaticPageVariant }) {
  const copy = STATIC_COPY[variant];
  const { submitMessage, notify } = useCms();
  const [searchParams] = useSearchParams();

  const initialType: InquiryType =
    variant === 'advertise'
      ? 'advertising'
      : (searchParams.get('type') as InquiryType) || 'general';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [inquiryType, setInquiryType] = useState<InquiryType>(initialType);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useSeoMeta({
    title: copy.title,
    description: copy.description,
    canonicalPath: copy.canonicalPath,
  });

  const showForm = variant === 'contact' || variant === 'advertise';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      notify('Please complete your name, email, and message.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await submitMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim() || `${inquiryType} inquiry`,
        message: message.trim(),
        inquiryType,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      notify('Your message has been received.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <header className="pb-8 border-b border-[#0B0B0A]">
        <div className="text-xs text-[#70706B] mb-3">
          <Link to="/" className="hover:text-[#0B0B0A]">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-[#0B0B0A] font-medium">{copy.title}</span>
        </div>
        <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#0B0B0A]">
          {copy.title}
        </h1>
        <p className="mt-3 text-base text-[#4A4A46] leading-relaxed max-w-2xl">
          {copy.subtitle}
        </p>
      </header>

      <div className="mt-10 space-y-10">
        {copy.sections.map((section) => (
          <section key={section.heading} className="max-w-[68ch]">
            <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A] mb-3">
              {section.heading}
            </h2>
            <p className="text-[16px] leading-[1.75] text-[#2A2A27]">{section.body}</p>
          </section>
        ))}

        {showForm && (
          <section className="pt-8 border-t border-[#E5E5E0] max-w-2xl">
            <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A] mb-2">
              {variant === 'advertise' ? 'Request Media Kit & Placement' : 'Send a Message'}
            </h2>
            <p className="text-sm text-[#70706B] mb-6">
              Submissions are stored securely for review in the SUNDAY OJUM administration inbox.
            </p>

            {submitted ? (
              <div className="p-6 bg-[#ECFCCB] border border-[#84CC16] text-[#1A2E05] flex items-start gap-3">
                <Check className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Thank you for contacting SUNDAY OJUM.</p>
                  <p className="text-sm mt-1">
                    Your inquiry has been logged and our team will respond using the email provided.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-3 text-xs font-semibold underline underline-offset-4"
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] focus:outline-none focus:border-[#0B0B0A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] focus:outline-none focus:border-[#0B0B0A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                      Inquiry Type
                    </label>
                    <select
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value as InquiryType)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] focus:outline-none focus:border-[#0B0B0A]"
                    >
                      <option value="general">General</option>
                      <option value="editorial">Editorial / Story Pitch</option>
                      <option value="advertising">Advertising & Sponsorship</option>
                      <option value="correction">Correction</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief subject line"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] focus:outline-none focus:border-[#0B0B0A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                    Message
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share details about your inquiry, campaign, or story pitch..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] focus:outline-none focus:border-[#0B0B0A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Sending...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
