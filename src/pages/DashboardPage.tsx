import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Pencil, Trash2, Search, Plus } from 'lucide-react'
import { testsApi } from '../api'
import type { Test } from '../types'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { PageContent, PageSection } from '../components/layout/PageSection'
import { formatDate, capitalize } from '../utils/format'

export function DashboardPage() {
  const navigate = useNavigate()
  const [tests, setTests] = useState<Test[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    testsApi.getAll().then((res) => setTests(res.data.data)).catch(() => setTests([])).finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id: string) => {
    try {
      await testsApi.delete(id)
      setTests((prev) => prev.filter((t) => t.id !== id))
    } catch {
      alert('Failed to delete test')
    } finally {
      setDeleteId(null)
    }
  }

  const filtered = tests.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.subject.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div>
      <PageSection
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'All Tests' }]}
        actions={
          <Button onClick={() => navigate('/tests/new')} className="!w-auto !min-w-[180px]">
            <Plus size={16} className="mr-1.5" />
            Create New Test
          </Button>
        }
      />

      <PageContent>
        <div className="form-card shadow-sm">
          <div className="p-4 border-b border-border-light flex items-center gap-3">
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
            <span className="text-sm text-text-subtle">{filtered.length} tests</span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-text-subtle">Loading tests...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-text-subtle mb-4">No tests found</p>
              <Button onClick={() => navigate('/tests/new')}>Create your first test</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-light bg-brand-semi-white/50">
                    <th className="text-left px-5 py-3.5 font-medium text-text-subtle">Test Name</th>
                    <th className="text-left px-5 py-3.5 font-medium text-text-subtle">Subject</th>
                    <th className="text-left px-5 py-3.5 font-medium text-text-subtle">Type</th>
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
                      <td className="px-5 py-4">
                        <Badge variant={test.status === 'live' ? 'success' : 'warning'}>
                          {test.status ? capitalize(test.status) : 'Draft'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-text-subtle">{formatDate(test.created_at)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/tests/${test.id}/preview`)}
                            className="p-2 rounded-lg hover:bg-gray-100 text-text-subtle"
                            title="View"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/tests/${test.id}/edit`)}
                            className="p-2 rounded-lg hover:bg-gray-100 text-text-subtle"
                            title="Edit"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteId(test.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                            title="Delete"
                          >
                            <Trash2 size={16} />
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

      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-2">Delete Test</h3>
            <p className="text-sm text-text-subtle mb-6">Are you sure? This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <Button variant="cancel" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button variant="danger" onClick={() => handleDelete(deleteId)}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
