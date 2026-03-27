import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import DataTable from '../components/ui/DataTable.jsx';
import FilterBar from '../components/ui/FilterBar.jsx';
import Modal from '../components/ui/Modal.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SectionShell from '../components/ui/SectionShell.jsx';
import SqlPanel from '../components/ui/SqlPanel.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import { apiRequest } from '../lib/api.js';
import { claimStatuses } from '../lib/constants.js';

const initialFilters = {
  topicId: '',
  tag: '',
  status: '',
  startDate: '',
  endDate: '',
};

function ClaimExplorerPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [bootstrap, setBootstrap] = useState({
    topics: [],
    tags: [],
  });
  const [results, setResults] = useState([]);
  const [searchQueries, setSearchQueries] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [detailQueries, setDetailQueries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  const searchClaims = async (params = initialFilters, { updateSql = true } = {}) => {
    const response = await apiRequest('/search/claims', { params });
    setResults(response.data || []);
    if (updateSql) {
      setSearchQueries(response.sql);
    }
  };

  useEffect(() => {
    const loadExplorer = async () => {
      const bootstrapResponse = await apiRequest('/meta/bootstrap');
      setBootstrap(bootstrapResponse.data);
      await searchClaims(initialFilters);
    };

    loadExplorer()
      .catch((error) => toast.error(error.message))
      .finally(() => setIsLoading(false));
  }, []);

  const columns = useMemo(
    () => [
      { key: 'title', label: 'Claim' },
      { key: 'topicName', label: 'Topic' },
      {
        key: 'status',
        label: 'Status',
        render: (value) => <StatusBadge value={value} />,
      },
      { key: 'tags', label: 'Tags' },
      { key: 'evidenceCount', label: 'Evidence' },
      {
        key: 'verdictLabel',
        label: 'Verdict',
        render: (value) => (value ? <StatusBadge value={value} /> : <span className="text-slate-500">Pending</span>),
      },
    ],
    [],
  );

  const openDetail = async (row) => {
    try {
      setIsDetailLoading(true);
      const response = await apiRequest(`/claims/${row.claimId}`);
      setSelectedClaim(response.data);
      setDetailQueries(response.queries || []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsDetailLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="page-stack">
      <PageHeader
        eyebrow="Explore"
        title="Claim Explorer"
        description="Filter by topic, tag, status, or date, then open one joined detail view that collects all the relational context in one place."
      />

      <FilterBar
        title="Search filters"
        description="Compact filters first, results immediately below."
        action={
          <div className="flex w-full flex-wrap gap-3 lg:w-auto">
            <button type="button" className="button-primary" onClick={() => searchClaims(filters).catch((error) => toast.error(error.message))}>
              Search claims
            </button>
            <button
              type="button"
              className="button-secondary"
              onClick={() => {
                setFilters(initialFilters);
                searchClaims(initialFilters).catch((error) => toast.error(error.message));
              }}
            >
              Reset
            </button>
          </div>
        }
      >
        <div>
          <label className="label-shell">Topic</label>
          <select className="input-shell" value={filters.topicId} onChange={(event) => setFilters((current) => ({ ...current, topicId: event.target.value }))}>
            <option value="">All topics</option>
            {bootstrap.topics.map((topic) => (
              <option key={topic.topicId} value={topic.topicId}>
                {topic.topicName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-shell">Tag</label>
          <select className="input-shell" value={filters.tag} onChange={(event) => setFilters((current) => ({ ...current, tag: event.target.value }))}>
            <option value="">All tags</option>
            {bootstrap.tags.map((tag) => (
              <option key={tag.tagValue} value={tag.tagValue}>
                {tag.tagValue}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-shell">Status</label>
          <select className="input-shell" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}>
            <option value="">All statuses</option>
            {claimStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-shell">From date</label>
          <input className="input-shell" type="date" value={filters.startDate} onChange={(event) => setFilters((current) => ({ ...current, startDate: event.target.value }))} />
        </div>
        <div>
          <label className="label-shell">To date</label>
          <input className="input-shell" type="date" value={filters.endDate} onChange={(event) => setFilters((current) => ({ ...current, endDate: event.target.value }))} />
        </div>
      </FilterBar>

      <SqlPanel
        title="Search query SQL"
        queries={searchQueries}
        emptyLabel={isLoading ? 'Loading search SQL...' : 'Run a search to inspect the SQL.'}
        description="This reveal panel shows the join-driven search query currently powering the result grid."
      />

      <SectionShell
        eyebrow="Search results"
        title="Claim result grid"
        description="Click any row to open the detailed evidence and review trail."
        action={<span className="meta-chip">{results.length} row(s)</span>}
      >
        <DataTable
          columns={columns}
          rows={results}
          onRowClick={openDetail}
          emptyMessage={isLoading ? 'Loading search results...' : 'No claims matched the current filters.'}
        />
      </SectionShell>

      <Modal
        open={Boolean(selectedClaim) || isDetailLoading}
        onClose={() => {
          setSelectedClaim(null);
          setDetailQueries([]);
        }}
        title={selectedClaim?.title || 'Loading claim detail'}
      >
        {isDetailLoading || !selectedClaim ? (
          <div className="rounded-[1.4rem] border border-slate-200 bg-slate-50 px-5 py-14 text-center text-sm text-slate-500">
            Loading joined claim detail...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50/70 p-4">
                <p className="section-kicker">Status</p>
                <div className="mt-3">
                  <StatusBadge value={selectedClaim.status} />
                </div>
              </div>
              <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50/70 p-4">
                <p className="section-kicker">Topic</p>
                <p className="mt-3 text-sm text-slate-700">{selectedClaim.topicName}</p>
              </div>
              <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50/70 p-4">
                <p className="section-kicker">Submitter</p>
                <p className="mt-3 text-sm text-slate-700">{selectedClaim.submitterName}</p>
              </div>
              <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50/70 p-4">
                <p className="section-kicker">Submitted</p>
                <p className="mt-3 text-sm text-slate-700">{selectedClaim.submitDate}</p>
              </div>
            </div>

            <SectionShell eyebrow="Claim summary" title="Statement and tags" surface="secondary">
              <p className="text-base leading-7 text-slate-700">{selectedClaim.statementText}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {selectedClaim.tags.map((tag) => (
                  <span key={tag} className="meta-chip">
                    {tag}
                  </span>
                ))}
              </div>
            </SectionShell>

            <div className="grid gap-6 xl:grid-cols-2">
              <SectionShell eyebrow="Evidence trail" title="Sources, evidence, and snippets" surface="secondary">
                <div className="space-y-4">
                  {selectedClaim.evidence.length === 0 ? (
                    <p className="text-sm text-slate-500">No evidence has been attached to this claim yet.</p>
                  ) : (
                    selectedClaim.evidence.map((evidence) => (
                      <div key={evidence.evidenceId} className="rounded-[1.25rem] border border-slate-200 bg-slate-50/70 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="font-semibold text-slate-900">{evidence.sourceName}</p>
                          <StatusBadge value={evidence.evidenceType} />
                        </div>
                        <p className="mt-3 text-sm leading-6 text-slate-600">{evidence.summary}</p>
                        <div className="mt-4 space-y-2">
                          {evidence.snippets.length === 0 ? (
                            <p className="text-sm text-slate-500">No snippets captured for this evidence row.</p>
                          ) : (
                            evidence.snippets.map((snippet) => (
                              <div key={`${snippet.evidenceId}-${snippet.snippetNo}`} className="rounded-[1rem] border border-slate-200 bg-white p-3 text-sm text-slate-700">
                                <p>"{snippet.snippetText}"</p>
                                {snippet.anchorReference ? (
                                  <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-500">{snippet.anchorReference}</p>
                                ) : null}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </SectionShell>

              <div className="space-y-6">
                <SectionShell eyebrow="Review timeline" title="Review rounds and votes" surface="secondary">
                  <div className="space-y-4">
                    {selectedClaim.reviewRounds.length === 0 ? (
                      <p className="text-sm text-slate-500">No review rounds have been created for this claim yet.</p>
                    ) : (
                      selectedClaim.reviewRounds.map((round) => (
                        <div key={round.roundId} className="rounded-[1.25rem] border border-slate-200 bg-slate-50/70 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-semibold text-slate-900">Round {round.roundNumber}</p>
                            <StatusBadge value={round.roundStatus} />
                          </div>
                          {round.roundNotes ? <p className="mt-3 text-sm leading-6 text-slate-600">{round.roundNotes}</p> : null}
                          <div className="mt-4 space-y-3">
                            {round.votes.length === 0 ? (
                              <p className="text-sm text-slate-500">No votes recorded for this round yet.</p>
                            ) : (
                              round.votes.map((vote) => (
                                <div key={`${round.roundId}-${vote.reviewerId}`} className="rounded-[1rem] border border-slate-200 bg-white p-3">
                                  <div className="flex items-center justify-between gap-3">
                                    <p className="text-sm font-semibold text-slate-900">{vote.reviewerName}</p>
                                    <StatusBadge value={vote.voteLabel} />
                                  </div>
                                  <p className="mt-2 text-sm text-slate-600">{vote.voteComment}</p>
                                  <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                                    Confidence {vote.confidenceScore}
                                  </p>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </SectionShell>

                <SectionShell eyebrow="Final verdict" title="Published outcome" surface="secondary">
                  {selectedClaim.verdictLabel ? (
                    <div className="space-y-3">
                      <StatusBadge value={selectedClaim.verdictLabel} />
                      <p className="text-sm leading-7 text-slate-600">{selectedClaim.rationaleSummary}</p>
                      <p className="text-sm text-slate-500">
                        Published by {selectedClaim.publishedByName || 'System'} with confidence {selectedClaim.finalConfidence}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No final verdict has been published yet.</p>
                  )}
                </SectionShell>
              </div>
            </div>

            <SqlPanel
              title="Detail query SQL"
              queries={detailQueries}
              emptyLabel="Open a claim to inspect the detail SQL."
              description="Separate statements for joined claim detail, evidence, review rounds, votes, and verdict context."
            />
          </div>
        )}
      </Modal>
    </motion.div>
  );
}

export default ClaimExplorerPage;
