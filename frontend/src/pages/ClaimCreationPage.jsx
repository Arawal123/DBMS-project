import { motion } from 'framer-motion';
import { FilePlus2, Tags } from 'lucide-react';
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
import { claimStatuses } from '../lib/constants.js';
import { parseCommaSeparated } from '../lib/sql.js';

const initialClaimForm = {
  title: '',
  statementText: '',
  language: 'English',
  submitDate: '',
  submitterId: '',
  topicId: '',
  status: 'Submitted',
};

const initialTagForm = {
  claimId: '',
  tags: '',
};

function ClaimCreationPage() {
  const [activeStep, setActiveStep] = useState('claim');
  const [bootstrap, setBootstrap] = useState({
    submitters: [],
    topics: [],
    claims: [],
  });
  const [claims, setClaims] = useState([]);
  const [activeQueries, setActiveQueries] = useState([]);
  const [claimForm, setClaimForm] = useState(initialClaimForm);
  const [tagForm, setTagForm] = useState(initialTagForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingClaim, setIsSavingClaim] = useState(false);
  const [isSavingTags, setIsSavingTags] = useState(false);

  const refreshData = async ({ updateSql = false } = {}) => {
    const [bootstrapResponse, claimsResponse] = await Promise.all([apiRequest('/meta/bootstrap'), apiRequest('/claims')]);

    setBootstrap(bootstrapResponse.data);
    setClaims(claimsResponse.data || []);

    if (updateSql) {
      setActiveQueries([...(bootstrapResponse.queries || []).slice(0, 2), claimsResponse.sql].filter(Boolean));
    }
  };

  useEffect(() => {
    refreshData({ updateSql: true })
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
      { key: 'submitterName', label: 'Submitter' },
      { key: 'tags', label: 'Tags' },
    ],
    [],
  );

  const selectedSubmitter = bootstrap.submitters.find((submitter) => String(submitter.submitterId) === String(claimForm.submitterId));
  const selectedTopic = bootstrap.topics.find((topic) => String(topic.topicId) === String(claimForm.topicId));
  const selectedTaggedClaim = bootstrap.claims.find((claim) => String(claim.claimId) === String(tagForm.claimId));

  const handleClaimChange = (event) => {
    const { name, value } = event.target;
    setClaimForm((current) => ({ ...current, [name]: value }));
  };

  const handleTagChange = (event) => {
    const { name, value } = event.target;
    setTagForm((current) => ({ ...current, [name]: value }));
  };

  const handleCreateClaim = async (event) => {
    event.preventDefault();
    setIsSavingClaim(true);

    try {
      const response = await apiRequest('/claims', {
        method: 'POST',
        data: {
          ...claimForm,
          submitterId: Number(claimForm.submitterId),
          topicId: Number(claimForm.topicId),
        },
      });

      toast.success(response.message);
      setActiveQueries(response.queries || response.sql);
      setClaimForm(initialClaimForm);
      setTagForm((current) => ({
        ...current,
        claimId: response.data?.claimId ? String(response.data.claimId) : current.claimId,
      }));
      setActiveStep('tags');
      await refreshData();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSavingClaim(false);
    }
  };

  const handleAddTags = async (event) => {
    event.preventDefault();
    setIsSavingTags(true);

    try {
      const response = await apiRequest(`/claims/${tagForm.claimId}/tags`, {
        method: 'POST',
        data: {
          tags: parseCommaSeparated(tagForm.tags),
        },
      });

      toast.success(response.message);
      setActiveQueries(response.queries || response.sql);
      setTagForm(initialTagForm);
      await refreshData();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSavingTags(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="page-stack">
      <PageHeader
        eyebrow="Intake"
        title="Claim Studio"
        description="Move from the core claim to the finishing tags in one calm flow."
      />

      <section className="space-y-6">
        <div className="workflow-steps-two">
          <StepCard
            step="1"
            title="Start with the claim"
            description="Set the title, statement, and linked records."
            active={activeStep === 'claim'}
            complete={Boolean(tagForm.claimId)}
            onClick={() => setActiveStep('claim')}
          />
          <StepCard
            step="2"
            title="Finish with tags"
            description="Add the words you want to surface later in search."
            active={activeStep === 'tags'}
            complete={false}
            onClick={() => setActiveStep('tags')}
          />
        </div>

        <div className="workflow-focus items-start">
          <SectionShell
            eyebrow={activeStep === 'claim' ? 'Step 1' : 'Step 2'}
            title={activeStep === 'claim' ? 'Shape the claim' : 'Add the finishing tags'}
            description={
              activeStep === 'claim'
                ? 'Begin with the main record, then connect it to the right people and topic.'
                : 'Choose the claim you want to refine and add the tags that make it easy to find later.'
            }
          >
            {activeStep === 'claim' ? (
              <form className="space-y-5" onSubmit={handleCreateClaim}>
                <div className="field-group">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                      <FilePlus2 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="section-kicker">Core details</p>
                      <p className="mt-1 text-sm text-slate-500">Add the essential wording first, then move into the supporting details.</p>
                    </div>
                  </div>
                  <div className="grid gap-4">
                    <div>
                      <label className="label-shell">Claim title</label>
                      <input className="input-shell" name="title" value={claimForm.title} onChange={handleClaimChange} />
                    </div>
                    <div>
                      <label className="label-shell">Statement text</label>
                      <textarea className="textarea-shell" name="statementText" value={claimForm.statementText} onChange={handleClaimChange} />
                    </div>
                  </div>
                </div>

                <div className="field-group">
                  <p className="section-kicker">Context</p>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-shell">Language</label>
                      <input className="input-shell" name="language" value={claimForm.language} onChange={handleClaimChange} />
                    </div>
                    <div>
                      <label className="label-shell">Submit date</label>
                      <input className="input-shell" type="datetime-local" name="submitDate" value={claimForm.submitDate} onChange={handleClaimChange} />
                    </div>
                  </div>
                </div>

                <div className="field-group">
                  <p className="section-kicker">Connections</p>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-shell">Submitter</label>
                      <select className="input-shell" name="submitterId" value={claimForm.submitterId} onChange={handleClaimChange}>
                        <option value="">Select submitter</option>
                        {bootstrap.submitters.map((submitter) => (
                          <option key={submitter.submitterId} value={submitter.submitterId}>
                            {submitter.submitterName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Topic category</label>
                      <select className="input-shell" name="topicId" value={claimForm.topicId} onChange={handleClaimChange}>
                        <option value="">Select topic</option>
                        {bootstrap.topics.map((topic) => (
                          <option key={topic.topicId} value={topic.topicId}>
                            {topic.topicName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-shell">Initial status</label>
                      <select className="input-shell" name="status" value={claimForm.status} onChange={handleClaimChange}>
                        {claimStatuses.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <button type="submit" className="button-primary" disabled={isSavingClaim}>
                  {isSavingClaim ? 'Saving...' : 'Save claim'}
                </button>
              </form>
            ) : (
              <form className="space-y-5" onSubmit={handleAddTags}>
                <div className="field-group">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                      <Tags className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="section-kicker">Tag set</p>
                      <p className="mt-1 text-sm text-slate-500">Use a short set of tags to make the claim easier to scan and search.</p>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
                    <div>
                      <label className="label-shell">Claim</label>
                      <select className="input-shell" name="claimId" value={tagForm.claimId} onChange={handleTagChange}>
                        <option value="">Select claim</option>
                        {bootstrap.claims.map((claim) => (
                          <option key={claim.claimId} value={claim.claimId}>
                            {claim.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Tags</label>
                      <input
                        className="input-shell"
                        name="tags"
                        value={tagForm.tags}
                        onChange={handleTagChange}
                        placeholder="Comma separated, for example elections, rumor, viral post"
                      />
                      {parseCommaSeparated(tagForm.tags).length ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {parseCommaSeparated(tagForm.tags).map((tag) => (
                            <span key={tag} className="meta-chip">
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <button type="submit" className="button-primary" disabled={isSavingTags}>
                  {isSavingTags ? 'Saving...' : 'Save tags'}
                </button>
              </form>
            )}
          </SectionShell>

          <div className="min-w-0 space-y-4 xl:pt-2">
            <InlineSummary
              title="Current view"
              items={[
                { label: 'Submitter', value: selectedSubmitter?.submitterName },
                { label: 'Topic', value: selectedTopic?.topicName },
                { label: 'Status', value: claimForm.status },
                { label: 'Tag target', value: selectedTaggedClaim?.title },
                { label: 'Claims live', value: claims.length ? String(claims.length) : '' },
              ]}
              emptyLabel="Choose a submitter, topic, or claim to keep your place in the flow."
            />

            <SqlPanel
              title={activeStep === 'claim' ? 'Claim SQL' : 'Tag SQL'}
              queries={activeQueries}
              emptyLabel={isLoading ? 'Loading SQL...' : 'Run an action to open the SQL trace.'}
              description={
                activeStep === 'claim'
                  ? 'Open the SQL behind the main claim step when you want to explain the logic.'
                  : 'Open the SQL used to save the tags for the selected claim.'
              }
            />
          </div>
        </div>
      </section>

      <SectionShell
        eyebrow="Recent claims"
        title="Saved claims"
        description="A quiet view of the records already in the system."
        className="min-h-0"
      >
        <DataTable
          columns={columns}
          rows={claims}
          emptyMessage={isLoading ? 'Loading claims...' : 'No claims inserted yet.'}
        />
      </SectionShell>
    </motion.div>
  );
}

export default ClaimCreationPage;
