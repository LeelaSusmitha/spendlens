import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  CandidateRecommendation,
  CostBreakdown,
  ModelPricingEntry,
} from '../../data/modelCatalog';
import { formatUsd } from '../../utils/formatCurrency';

interface CostComparisonChartProps {
  currentModel: ModelPricingEntry;
  currentCost: CostBreakdown;
  candidates: CandidateRecommendation[];
}

interface ChartPoint {
  name: string;
  provider: string;
  inputCost: number;
  outputCost: number;
  totalCost: number;
}

export function CostComparisonChart({
  currentModel,
  currentCost,
  candidates,
}: CostComparisonChartProps) {
  const data: ChartPoint[] = [
    {
      name: `${currentModel.name} (Current)`,
      provider: currentModel.providerName,
      inputCost: currentCost.monthlyInputCostUsd,
      outputCost: currentCost.monthlyOutputCostUsd,
      totalCost: currentCost.monthlyTotalCostUsd,
    },
    ...candidates.slice(0, 5).map((candidate) => ({
      name: candidate.model.name,
      provider: candidate.model.providerName,
      inputCost: candidate.cost.monthlyInputCostUsd,
      outputCost: candidate.cost.monthlyOutputCostUsd,
      totalCost: candidate.cost.monthlyTotalCostUsd,
    })),
  ];

  return (
    <section
      aria-labelledby="cost-chart-heading"
      className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
        <div>
          <h2 id="cost-chart-heading" className="text-base font-semibold text-charcoal">
            Monthly Cost Comparison
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Current model vs. top lower-cost candidates split by input and output spend (USD)
          </p>
        </div>
        <span className="font-mono text-xs text-ink-subtle">Standard paid API tier</span>
      </div>

      <div className="mt-5 h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={280} minHeight={240}>
          <BarChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 12 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#475569', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
              interval={0}
              angle={data.length > 3 ? -12 : 0}
              textAnchor={data.length > 3 ? 'end' : 'middle'}
              height={data.length > 3 ? 54 : 32}
            />
            <YAxis
              tick={{ fill: '#475569', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(val: number) => formatUsd(val)}
            />
            <Tooltip
              formatter={(value: number, name: string) => [
                formatUsd(value),
                name === 'inputCost' ? 'Input Cost' : 'Output Cost',
              ]}
              contentStyle={{
                backgroundColor: '#111315',
                borderColor: '#272b30',
                borderRadius: '0.75rem',
                color: '#f8fafc',
                fontSize: '12px',
              }}
              itemStyle={{ color: '#f8fafc' }}
              labelStyle={{ color: '#10b981', fontWeight: 600, marginBottom: '4px' }}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
              formatter={(value: string) =>
                value === 'inputCost' ? 'Monthly Input Cost' : 'Monthly Output Cost'
              }
            />
            <Bar dataKey="inputCost" stackId="spend" fill="#111315" radius={[0, 0, 4, 4]} />
            <Bar dataKey="outputCost" stackId="spend" fill="#0d9488" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
