import { motion } from 'framer-motion';
import { Gavel, Scale, Vote } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import DataTable from '../components/ui/DataTable.jsx';
import InlineSummary from '../components/ui/InlineSummary.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SectionShell from '../components/ui/SectionShell.jsx';
import SqlPanel from '../components/ui/SqlPanel.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import StepCard from '../components/ui/StepCard.jsx';
import { apiRequest } from '../lib/api.js';
import { voteLabels } from '../lib/constants.js';

const initialRoundForm = {
  claimId: '',
  roundStatus: 'Open',
  roundNotes: '',
  createdDate: '',
};

const initialVoteForm = {
  roundId: '',
  reviewerId: '',
  voteLabel: voteLabels[0],
  voteComment: '',
  confidenceScore: 80,
  voteTime: '',
};

const initialVerdictForm = {
  claimId: '',
  publishedBy: '',
  verdictLabel: voteLabels[0],
  rationaleSummary: '',
  finalConfidence: 85,
  publishedDate: '',
};

function ReviewWorkflowPage() {
  const [activeStep, setActiveStep] = useState('round');
  const [bootstrap, setBootstrap] = useState({
    claims: [],
    rounds: [],
    reviewers: [],
  });
  const [rounds, setRounds] = useState([]);
  const [activeQueries, setActiveQueries] = useState([]);
  const [roundForm, setRoundForm] = useState(initialRoundForm);
  const [voteForm, setVoteForm] = useState(initialVoteForm);
  const [verdictForm, setVerdictForm] = useState(initialVerdictForm);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = async ({ updateSql = false } = {}) => {
    const [bootstrapResponse, roundsResponse] = await Promise.all([
      apiRequest('/meta/bootstrap'),
      apiRequest('/review-rounds'),
    ]);

    setBootstrap(bootstrapResponse.data);
    setRounds(roundsResponse.data || []);

    if (updateSql) {
      setActiveQueries([roundsResponse.sql, ...(bootstrapResponse.queries || []).slice(5, 7)].filter(Boolean));
    }
  };

  useEffect(() => {
    refreshData({ updateSql: true })
      .catch((error) => toast.error(error.message))
      .finally(() => setIsLoading(false));
  }, []);

  const columns = useMemo(
    () => [
      { key: 'claimTitle', label: 'Claim' },
      { key: 'roundNumber', label: 'Round #' },
      {
        key: 'roundStatus',
        label: 'Status',
        render: (value) => <StatusBadge value={value} />,
      },
      { key: 'voteCount', label: 'Votes' },
      { key: 'createdDate', label: 'Created' },
    ],
    [],
  );

  const postAndRefresh = async (path, data, resetter, nextStep) => {
    try {
      const response = await apiRequest(path, { method: 'POST', data });
      toast.success(response.message);
      setActiveQueries(response.queries || response.sql);
      resetter();
      if (nextStep) {
        setActiveStep(nextStep);
      }
      await refreshData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const selectedClaimId =
    roundForm.claimId || verdictForm.claimId || rounds.find((round) => String(round.roundId) === String(voteForm.roundId))?.claimId;
  const selectedClaim = bootstrap.claims.find((claim) => String(claim.claimId) === String(selectedClaimId));
  const selectedRound = bootstrap.rounds.find((round) => String(round.roundId) === String(voteForm.roundId));
  const selectedReviewer = bootstrap.reviewers.find((reviewer) => String(reviewer.reviewerId) === String(voteForm.reviewerId));
  const selectedPublisher = bootstrap.reviewers.find((reviewer) => String(reviewer.reviewerId) === String(verdictForm.publishedBy));

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="page-stack">
      <PageHeader
        eyebrow="Review"
        title="Review Flow"
        description="Move from the first round to the final call in a quieter, guided review sequence."
      />

      <section className="space-y-6">
        <div className="workflow-steps-three">
          <StepCard
            step="1"
            title="Open the round"
            description="Start the review cycle for the claim."
            active={activeStep === 'round'}
            onClick={() => setActiveStep('round')}
          />
          <StepCard
            step="2"
            title="Record the vote"
            description="Capture the reviewer view and confidence."
            active={activeStep === 'vote'}
            onClick={() => setActiveStep('vote')}
          />
          <StepCard
            step="3"
            title="Publish the outcome"
            description="Close the process with the final result."
            active={activeStep === 'verdict'}
            onClick={() => setActiveStep('verdict')}
          />
        </div>

        <div className="workflow-focus items-start">
          <SectionShell
            eyebrow={activeStep === 'round' ? 'Step 1' : activeStep === 'vote' ? 'Step 2' : 'Step 3'}
            title={
              activeStep === 'round'
                ? 'Open the review round'
                : activeStep === 'vote'
                  ? 'Capture the vote'
                  : 'Publish the final outcome'
            }
            description={
              activeStep === 'round'
                ? 'Begin the review before anything else is recorded.'
                : activeStep === 'vote'
                  ? 'Choose the round and reviewer, then save the vote with confidence.'
                  : 'Publish the outcome once the review path feels complete.'
            }
          >
            {activeStep === 'round' ? (
              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  postAndRefresh(
                    '/review-rounds',
                    {
                      ...roundForm,
                      claimId: Number(roundForm.claimId),
                    },
                    () => setRoundForm(initialRoundForm),
                    'vote',
                  );
                }}
              >
                <div className="field-group">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                      <Scale className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="section-kicker">Round setup</p>
                      <p className="mt-1 text-sm text-slate-500">Choose the claim and open the round with just enough context.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-shell">Claim</label>
                      <select className="input-shell" value={roundForm.claimId} onChange={(event) => setRoundForm((current) => ({ ...current, claimId: event.target.value }))}>
                        <option value="">Select claim</option>
                        {bootstrap.claims.map((claim) => (
                          <option key={claim.claimId} value={claim.claimId}>
                            {claim.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Created date</label>
                      <input className="input-shell" type="datetime-local" value={roundForm.createdDate} onChange={(event) => setRoundForm((current) => ({ ...current, createdDate: event.target.value }))} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-shell">Round notes</label>
                      <textarea className="textarea-shell" value={roundForm.roundNotes} onChange={(event) => setRoundForm((current) => ({ ...current, roundNotes: event.target.value }))} />
                    </div>
                  </div>
                </div>
                <button type="submit" className="button-primary">
                  Open round
                </button>
              </form>
            ) : null}

            {activeStep === 'vote' ? (
              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  postAndRefresh(
                    '/review-votes',
                    {
                      ...voteForm,
                      roundId: Number(voteForm.roundId),
                      reviewerId: Number(voteForm.reviewerId),
                      confidenceScore: Number(voteForm.confidenceScore),
                    },
                    () => setVoteForm(initialVoteForm),
                    'verdict',
                  );
                }}
              >
                <div className="field-group">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                      <Vote className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="section-kicker">Vote capture</p>
                      <p className="mt-1 text-sm text-slate-500">Save the reviewer point of view without adding noise.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-shell">Review round</label>
                      <select className="input-shell" value={voteForm.roundId} onChange={(event) => setVoteForm((current) => ({ ...current, roundId: event.target.value }))}>
                        <option value="">Select round</option>
                        {bootstrap.rounds.map((round) => (
                          <option key={round.roundId} value={round.roundId}>
                            {round.roundLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Reviewer</label>
                      <select className="input-shell" value={voteForm.reviewerId} onChange={(event) => setVoteForm((current) => ({ ...current, reviewerId: event.target.value }))}>
                        <option value="">Select reviewer</option>
                        {bootstrap.reviewers.map((reviewer) => (
                          <option key={reviewer.reviewerId} value={reviewer.reviewerId}>
                            {reviewer.reviewerName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Vote label</label>
                      <select className="input-shell" value={voteForm.voteLabel} onChange={(event) => setVoteForm((current) => ({ ...current, voteLabel: event.target.value }))}>
                        {voteLabels.map((label) => (
                          <option key={label}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Confidence score</label>
                      <input className="input-shell" type="number" min="0" max="100" value={voteForm.confidenceScore} onChange={(event) => setVoteForm((current) => ({ ...current, confidenceScore: event.target.value }))} />
                    </div>
                    <div>
                      <label className="label-shell">Vote time</label>
                      <input className="input-shell" type="datetime-local" value={voteForm.voteTime} onChange={(event) => setVoteForm((current) => ({ ...current, voteTime: event.target.value }))} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-shell">Vote comment</label>
                      <textarea className="textarea-shell" value={voteForm.voteComment} onChange={(event) => setVoteForm((current) => ({ ...current, voteComment: event.target.value }))} />
                    </div>
                  </div>
                </div>
                <button type="submit" className="button-primary">
                  Save vote
                </button>
              </form>
            ) : null}

            {activeStep === 'verdict' ? (
              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  postAndRefresh(
                    '/final-verdicts',
                    {
                      ...verdictForm,
                      claimId: Number(verdictForm.claimId),
                      publishedBy: verdictForm.publishedBy ? Number(verdictForm.publishedBy) : null,
                      finalConfidence: Number(verdictForm.finalConfidence),
                    },
                    () => setVerdictForm(initialVerdictForm),
                    null,
                  );
                }}
              >
                <div className="field-group">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                      <Gavel className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="section-kicker">Final decision</p>
                      <p className="mt-1 text-sm text-slate-500">Publish the final call and the reasoning that supports it.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-shell">Claim</label>
                      <select className="input-shell" value={verdictForm.claimId} onChange={(event) => setVerdictForm((current) => ({ ...current, claimId: event.target.value }))}>
                        <option value="">Select claim</option>
                        {bootstrap.claims.map((claim) => (
                          <option key={claim.claimId} value={claim.claimId}>
                            {claim.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Publishing editor</label>
                      <select className="input-shell" value={verdictForm.publishedBy} onChange={(event) => setVerdictForm((current) => ({ ...current, publishedBy: event.target.value }))}>
                        <option value="">Select editor</option>
                        {bootstrap.reviewers.map((reviewer) => (
                          <option key={reviewer.reviewerId} value={reviewer.reviewerId}>
                            {reviewer.reviewerName} ({reviewer.reviewerRole})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Verdict label</label>
                      <select className="input-shell" value={verdictForm.verdictLabel} onChange={(event) => setVerdictForm((current) => ({ ...current, verdictLabel: event.target.value }))}>
                        {voteLabels.map((label) => (
                          <option key={label}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Final confidence</label>
                      <input className="input-shell" type="number" min="0" max="100" value={verdictForm.finalConfidence} onChange={(event) => setVerdictForm((current) => ({ ...current, finalConfidence: event.target.value }))} />
                    </div>
                    <div>
                      <label className="label-shell">Published date</label>
                      <input className="input-shell" type="datetime-local" value={verdictForm.publishedDate} onChange={(event) => setVerdictForm((current) => ({ ...current, publishedDate: event.target.value }))} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-shell">Rationale summary</label>
                      <textarea className="textarea-shell" value={verdictForm.rationaleSummary} onChange={(event) => setVerdictForm((current) => ({ ...current, rationaleSummary: event.target.value }))} />
                    </div>
                  </div>
                </div>
                <button type="submit" className="button-primary">
                  Publish outcome
                </button>
              </form>
            ) : null}
          </SectionShell>

          <div className="space-y-4 xl:pt-2">
            <InlineSummary
              title="Current view"
              items={[
                { label: 'Claim', value: selectedClaim?.title },
                { label: 'Claim status', value: selectedClaim?.status },
                { label: 'Round', value: selectedRound?.roundLabel },
                { label: 'Reviewer', value: selectedReviewer?.reviewerName || selectedPublisher?.reviewerName },
                { label: 'Total rounds', value: rounds.length ? String(rounds.length) : '' },
              ]}
              emptyLabel="Choose the claim, round, or reviewer you want to focus on."
            />
            <SqlPanel
              title="Review workflow SQL"
              queries={activeQueries}
              emptyLabel={isLoading ? 'Loading SQL...' : 'Run a step to open the SQL trace.'}
              description="Keep the SQL nearby when you want to explain the review logic."
            />
          </div>
        </div>
      </section>

      <SectionShell eyebrow="Review rounds" title="Saved rounds" description="A light view of the rounds already in motion.">
        <DataTable columns={columns} rows={rounds} emptyMessage={isLoading ? 'Loading rounds...' : 'No review rounds found.'} />
      </SectionShell>
    </motion.div>
  );
}

export default ReviewWorkflowPage;
