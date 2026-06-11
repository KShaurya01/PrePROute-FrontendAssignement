import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Search } from 'lucide-react'
import clsx from 'clsx'
import { testsApi } from '../api'
import type { Test } from '../types'
import { Badge } from '../components/ui/Badge'
import { PageContent, PageSection } from '../components/layout/PageSection'
import { formatDate, capitalize } from '../utils/format'

type StatusFilter = 'all' | 'live' | 'draft'

export function TestTrackingPage() {
  const navigate = useNavigate()
  const [tests, setTests] = useState<Test[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  useEffect(() => {
    testsApi
      .getAll()
      .then((res) => setTests(res.data.data))
      .catch(() => setTests([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    return tests.filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.subject.toLowerCase().includes(search.toLowerCase())
      const status = t.status || 'draft'
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'live' && status === 'live') ||
        (statusFilter === 'draft' && status !== 'live')
      return matchesSearch && matchesStatus
    })
  }, [tests, search, statusFilter])

  const counts = useMemo(
    () => ({
      all: tests.length,
      live: tests.filter((t) => t.status === 'live').length,
      draft: tests.filter((t) => t.status !== 'live').length,
    }),
    [tests],
  )

  const filters: { key: StatusFilter; label: string }[] = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'live', label: `Live (${counts.live})` },
    { key: 'draft', label: `Draft (${counts.draft})` },
  ]

  return (
    <div>
      <PageSection breadcrumbs={[{ label: 'Test Tracking' }]} />

      <PageContent>
        <div className="form-card shadow-sm">
          <div className="p-4 border-b border-border-light flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle" />
              <input
                type="text"
                placeholder="Search tests..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-12 pl-9 pr-4 rounded-lg border-[0.5px] border-border-strong text-sm outline-none focus:border-brand-primary"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {filters.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={clsx(
                    'h-10 px-4 rounded-lg text-sm font-medium transition-colors',
                    statusFilter === key
                      ? 'bg-brand-semi-white text-brand-logo'
                      : 'text-text-subtle hover:bg-gray-50',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-text-subtle">Loading tests...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-text-subtle">No tests match your filters.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-light bg-brand-semi-white/50">
                    <th className="text-left px-5 py-3.5 font-medium text-text-subtle">Test Name</th>
                    <th className="text-left px-5 py-3.5 font-medium text-text-subtle">Subject</th>
                    <th className="text-left px-5 py-3.5 font-medium text-text-subtle">Type</th>
                    <th className="text-left px-5 py-3.5 font-medium text-text-subtle">Questions</th>
                    <th className="text-left px-5 py-3.5 font-medium text-text-subtle">Status</th>
                    <th className="text-left px-5 py-3.5 font-medium text-text-subtle">Created</th>
                    <th className="text-right px-5 py-3.5 font-medium text-text-subtle">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((test) => (
                    <tr key={test.id} className="border-b border-border-light hover:bg-brand-semi-white/50">
                      <td className="px-5 py-4 font-medium">{test.name}</td>
                      <td className="px-5 py-4 text-text-subtle">{test.subject}</td>
                      <td className="px-5 py-4">
                        <Badge variant="info">{capitalize(test.type)}</Badge>
                      </td>
                      <td className="px-5 py-4 text-text-subtle">{test.total_questions}</td>
                      <td className="px-5 py-4">
                        <Badge variant={test.status === 'live' ? 'success' : 'warning'}>
                          {test.status ? capitalize(test.status) : 'Draft'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-text-subtle">{formatDate(test.created_at)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => navigate(`/tests/${test.id}/preview`)}
                            className="p-2 rounded-lg hover:bg-gray-100 text-text-subtle"
                            title="View test"
                          >
                            <Eye size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </PageContent>
    </div>
  )
}
