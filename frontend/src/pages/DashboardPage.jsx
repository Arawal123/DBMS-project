import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, FileStack, SearchCode, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import MetricCard from '../components/ui/MetricCard.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SectionShell from '../components/ui/SectionShell.jsx';
import SqlPanel from '../components/ui/SqlPanel.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import { apiRequest } from '../lib/api.js';

const quickActions = [
  { title: 'Add submitter', to: '/submitters' },
  { title: 'Open claim flow', to: '/claims/new' },
  { title: 'Collect evidence', to: '/evidence' },
  { title: 'Run SQL', to: '/query-runner' },
];

function DashboardPage() {
  const [dashboard, setDashboard] = useState({
    metrics: {},
    statusBreakdown: [],
    recentClaims: [],
  });
  const [queries, setQueries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await apiRequest('/dashboard');
        setDashboard(response.data);
        setQueries(response.queries || []);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const totalClaims = Number(dashboard.metrics.totalClaims || 0);
  const columns = useMemo(
    () => [
      { key: 'title', label: 'Claim' },
      { key: 'topicName', label: 'Topic' },
      {
        key: 'status',
        label: 'Status',
        render: (value) => <StatusBadge value={value} />,
      },
      { key: 'submitterName', label: 'Submitter' },
      { key: 'evidenceCount', label: 'Evidence' },
    ],
    [],
  );

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="page-stack">
      <PageHeader
        eyebrow="Overview"
        title="Claim workflow"
        description="A calm overview of what is moving through intake, evidence, review, and final decisions."
        action={
          <Link to="/query-runner" className="button-secondary">
            Open SQL
          </Link>
        }
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_360px]">
        <SectionShell
          eyebrow="Start here"
          title="Move through the workflow"
          description="Use the flow below to move from submission to review without the page feeling like a control room."
        >
          <div className="flex flex-wrap gap-3">
            {quickActions.map((action) => (
              <Link key={action.to} to={action.to} className="button-secondary">
                {action.title}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            ))}
          </div>
        </SectionShell>

        <SectionShell eyebrow="At a glance" title="System pulse" surface="secondary">
          <div className="space-y-4">
            <div className="rounded-[12px] bg-white/70 p-4">
              <p className="section-kicker">Claims in view</p>
              <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-slate-900">
                {dashboard.metrics.totalClaims || 0}
              </p>
              <p className="mt-2 text-sm text-slate-600">Claims already available to review, filter, and explain.</p>
            </div>
            <div className="rounded-[12px] bg-white/70 p-4">
              <p className="section-kicker">Latest refresh</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {isLoading ? 'Loading the latest Oracle view.' : 'Metrics are live and the underlying SQL stays available when you need it.'}
              </p>
            </div>
          </div>
        </SectionShell>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={FileStack}
          label="Total Claims"
          value={dashboard.metrics.totalClaims}
          caption="Primary claim rows in the CLAIM table"
        />
        <MetricCard
          icon={ShieldCheck}
          label="Evidence Items"
          value={dashboard.metrics.totalEvidenceItems}
          caption="Cross-linked evidence records supporting investigations"
        />
        <MetricCard
          icon={BarChart3}
          label="Review Rounds"
          value={dashboard.metrics.totalReviewRounds}
          caption="Structured review checkpoints opened so far"
        />
        <MetricCard
          icon={SearchCode}
          label="Final Verdicts"
          value={dashboard.metrics.totalVerdicts}
          caption="Claims with published outcomes ready for exploration"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_360px]">
        <SectionShell
          eyebrow="Recent work"
          title="Latest claims"
          description="Use this view as the calm starting point for the next step in the workflow."
        >
          <DataTable columns={columns} rows={dashboard.recentClaims} emptyMessage="No claims loaded yet." />
        </SectionShell>

        <SectionShell eyebrow="Status mix" title="By status" surface="secondary">
          <div className="space-y-4">
            {dashboard.statusBreakdown.map((item) => (
              <div key={item.status}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm text-slate-600">
                  <StatusBadge value={item.status} />
                  <span>{item.total}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-sky-400 to-slate-400"
                    style={{ width: `${totalClaims ? (item.total / totalClaims) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
            {dashboard.statusBreakdown.length === 0 && !isLoading ? (
              <p className="text-sm text-slate-500">No status analytics returned yet.</p>
            ) : null}
          </div>
        </SectionShell>
      </section>

      <SqlPanel
        title="Dashboard SQL"
        queries={queries}
        emptyLabel={isLoading ? 'Loading SQL...' : 'Open this panel when you want to inspect the queries.'}
        description="Open the queries behind the counts, the latest claims, and the status view."
      />
    </motion.div>
  );
}

export default DashboardPage;
