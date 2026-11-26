import { useData } from '../../app/DataContext'
import { Badge, Card, EmptyState, PageHeader } from '../../components/ui'
import { generateInsights } from '../../domain/coach'

export function CoachPage() {
  const { data } = useData()
  const insights = generateInsights(data)

  return (
    <>
      <PageHeader
        title="Coach"
        subtitle="Concrete observations from your own numbers. No AI calls, no judgement."
      />

      {insights.length === 0 ? (
        <EmptyState
          title="The coach needs a little data"
          message="Add transactions, a budget, or a savings goal and useful observations will appear here."
        />
      ) : (
        <div className="insight-list">
          {insights.map((insight) => (
            <Card key={insight.id} className={`insight-card insight-${insight.tone}`}>
              <div className="card-heading">
                <h2>{insight.title}</h2>
                <Badge
                  tone={
                    insight.tone === 'warning'
                      ? 'warning'
                      : insight.tone === 'positive'
                        ? 'positive'
                        : 'neutral'
                  }
                >
                  {insight.tone === 'warning'
                    ? 'Worth a look'
                    : insight.tone === 'positive'
                      ? 'Good progress'
                      : 'Observation'}
                </Badge>
              </div>
              <p>{insight.message}</p>
            </Card>
          ))}
        </div>
      )}

      <Card className="disclaimer-card">
        <h2>Not financial advice</h2>
        <p>
          Money Coach helps you organize your own numbers. It does not recommend
          specific investments, loans, or financial products. For personal
          financial advice, speak with a qualified professional.
        </p>
      </Card>
    </>
  )
}