import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  PenLine,
  Search,
  LogIn,
  FileQuestion,
  Eye,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react'
import clsx from 'clsx'
import { env } from '../../config/env'

const appFlow = [
  {
    step: 1,
    title: 'Login',
    path: '/login',
    description: 'Sign in with your admin credentials. Your session is saved so you stay logged in.',
    details: ['User ID & password required', 'JWT stored in browser', 'Redirects to Dashboard on success'],
  },
  {
    step: 2,
    title: 'Dashboard',
    path: '/',
    description: 'Your home base — view every test, search by name or subject, and manage them.',
    details: ['Search tests', 'Edit, view, or delete', 'Create New Test button'],
  },
  {
    step: 3,
    title: 'Create / Edit Test',
    path: '/tests/new',
    description: 'Set up test metadata before adding questions.',
    details: [
      'Choose type: Chapterwise, PYQ, or Mock Test',
      'Select subject, topics & sub-topics',
      'Set duration, difficulty & marking scheme',
      'Save as Draft or click Next to continue',
    ],
  },
  {
    step: 4,
    title: 'Add Questions',
    path: '/tests/:id/questions',
    description: 'Build MCQ questions one by one and save them to the test.',
    details: [
      'Write question text & four options',
      'Mark the correct answer with radio button',
      'Add solution, difficulty, topic (optional)',
      'Click Next when all questions are ready',
    ],
  },
  {
    step: 5,
    title: 'Preview & Publish',
    path: '/tests/:id/preview',
    description: 'Review the full test, then publish it to make it live.',
    details: ['Review test summary & questions', 'Edit test or questions if needed', 'Publish to set status to Live'],
  },
]

const navSections = [
  {
    icon: LayoutDashboard,
    label: 'Dashboard',
    text: 'Overview of all tests. Create, search, edit, view, and delete from one place.',
  },
  {
    icon: PenLine,
    label: 'Test Creation',
    text: 'Full flow: create test → add questions → preview → publish. Active on any /tests route.',
  },
  {
    icon: Search,
    label: 'Test Tracking',
    text: 'Monitor tests by status. Filter All, Live, or Draft and open any test to preview.',
  },
]

const statuses = [
  { label: 'Draft', color: 'bg-amber-50 text-amber-800 border-amber-200', desc: 'Test saved but not published yet. Still editable.' },
  { label: 'Live', color: 'bg-green-50 text-green-800 border-green-200', desc: 'Test published and available on the platform.' },
]

interface ApplicationGuideProps {
  variant?: 'full' | 'compact'
}

export function ApplicationGuide({ variant = 'full' }: ApplicationGuideProps) {
  if (variant === 'compact') {
    return (
      <div className="form-card p-5 bg-gradient-to-br from-brand-semi-white to-white">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-text-medium mb-1">Understand PrepRoute</h2>
            <p className="text-sm text-text-subtle max-w-xl">
              PrepRoute helps admins create, manage, and publish MCQ tests. Follow the 5-step flow:
              Login → Dashboard → Create Test → Add Questions → Preview & Publish.
            </p>
          </div>
          <Link
            to="/guide"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-logo text-white text-sm font-medium hover:bg-[#2d3fa8] shrink-0"
          >
            Full application guide
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-4">
          {appFlow.map(({ step, title }) => (
            <div
              key={step}
              className="flex items-center gap-2 rounded-lg bg-white border border-border-light px-3 py-2 text-xs text-text-medium"
            >
              <span className="w-5 h-5 rounded-full bg-brand-semi-white text-brand-logo text-[10px] font-bold flex items-center justify-center shrink-0">
                {step}
              </span>
              {title}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="form-card p-6">
        <h2 className="text-xl font-semibold text-text-medium mb-2">About PrepRoute</h2>
        <p className="text-sm text-text-subtle leading-relaxed max-w-3xl">
          PrepRoute is a test management application for admins. You can create chapterwise, PYQ, or mock
          tests, add multiple-choice questions, configure marking schemes, and publish tests when they are
          ready. All data is stored via the PrepRoute API and synced in real time.
        </p>
      </section>

      <section className="form-card p-6">
        <h2 className="text-lg font-semibold text-text-medium mb-4 flex items-center gap-2">
          <LogIn size={20} className="text-brand-logo" />
          Getting started
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-lg border border-border-light p-4 bg-brand-semi-white/50">
            <p className="text-xs font-medium text-text-subtle uppercase tracking-wide mb-2">Demo login</p>
            <p className="text-sm text-text-medium">
              <span className="font-medium">User ID:</span> {env.demoUserId}
            </p>
            <p className="text-sm text-text-medium">
              <span className="font-medium">Password:</span> {env.demoPassword}
            </p>
          </div>
          <div className="rounded-lg border border-border-light p-4">
            <p className="text-xs font-medium text-text-subtle uppercase tracking-wide mb-2">After login</p>
            <p className="text-sm text-text-subtle">
              You land on the Dashboard. Use the sidebar to move between sections, or start creating a test
              with the button at the top right.
            </p>
          </div>
        </div>
      </section>

      <section className="form-card p-6">
        <h2 className="text-lg font-semibold text-text-medium mb-1">Complete application flow</h2>
        <p className="text-sm text-text-subtle mb-5">Five screens work together in this order:</p>
        <div className="space-y-4">
          {appFlow.map(({ step, title, description, details }) => (
            <div key={step} className="flex gap-4 rounded-xl border border-border-light p-4">
              <div className="w-10 h-10 rounded-full bg-brand-semi-white text-brand-logo font-bold flex items-center justify-center shrink-0">
                {step}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold text-text-medium">{title}</h3>
                <p className="text-sm text-text-subtle mt-1">{description}</p>
                <ul className="mt-2 space-y-1">
                  {details.map((d) => (
                    <li key={d} className="text-xs text-text-subtle flex items-start gap-2">
                      <CheckCircle2 size={12} className="text-brand-logo mt-0.5 shrink-0" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="form-card p-6">
        <h2 className="text-lg font-semibold text-text-medium mb-4">Sidebar navigation</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {navSections.map(({ icon: Icon, label, text }) => (
            <div key={label} className="rounded-lg border border-border-light p-4">
              <div className="flex items-center gap-2 mb-2">
                <Icon size={18} className="text-brand-logo" />
                <span className="font-medium text-text-medium">{label}</span>
              </div>
              <p className="text-xs text-text-subtle leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-6">
        <div className="form-card p-6">
          <h2 className="text-lg font-semibold text-text-medium mb-4 flex items-center gap-2">
            <FileQuestion size={20} className="text-brand-logo" />
            Test statuses
          </h2>
          <div className="space-y-3">
            {statuses.map(({ label, color, desc }) => (
              <div key={label} className="flex gap-3 items-start">
                <span className={clsx('text-xs font-medium px-2.5 py-1 rounded-lg border shrink-0', color)}>
                  {label}
                </span>
                <p className="text-xs text-text-subtle pt-0.5">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="form-card p-6">
          <h2 className="text-lg font-semibold text-text-medium mb-4 flex items-center gap-2">
            <Eye size={20} className="text-brand-logo" />
            Quick tips
          </h2>
          <ul className="space-y-2 text-xs text-text-subtle">
            <li>• Subject → Topics → Sub-topics load in cascade when creating a test.</li>
            <li>• Use Save as Draft on the create screen to save without going to questions.</li>
            <li>• The question sidebar (left) shows progress while adding questions.</li>
            <li>• Publish only from Preview — status changes from Draft to Live.</li>
            <li>• Test Tracking filters help you find live vs draft tests quickly.</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
