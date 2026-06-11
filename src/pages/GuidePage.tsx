import { PageContent, PageSection } from '../components/layout/PageSection'
import { ApplicationGuide } from '../components/guide/ApplicationGuide'

export function GuidePage() {
  return (
    <div>
      <PageSection breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Application Guide' }]} />
      <PageContent>
        <ApplicationGuide variant="full" />
      </PageContent>
    </div>
  )
}
