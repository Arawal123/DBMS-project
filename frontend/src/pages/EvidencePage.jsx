import { motion } from 'framer-motion';
import { FileSearch2, Link2, Quote } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import DataTable from '../components/ui/DataTable.jsx';
import InlineSummary from '../components/ui/InlineSummary.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SectionShell from '../components/ui/SectionShell.jsx';
import SqlPanel from '../components/ui/SqlPanel.jsx';
import StepCard from '../components/ui/StepCard.jsx';
import { apiRequest } from '../lib/api.js';
import { evidenceTypes, sourceTypes } from '../lib/constants.js';

const initialSourceForm = {
  sourceName: '',
  sourceType: sourceTypes[0],
  sourceUrl: '',
  publisher: '',
  trustRating: 3,
};

const initialEvidenceForm = {
  claimId: '',
  sourceId: '',
  evidenceType: evidenceTypes[0],
  evidenceUrl: '',
  summary: '',
  collectedDate: '',
};

const initialSnippetForm = {
  evidenceId: '',
  snippetText: '',
  anchorReference: '',
};

function EvidencePage() {
  const [activeTab, setActiveTab] = useState('source');
  const [bootstrap, setBootstrap] = useState({
    claims: [],
    sources: [],
    evidence: [],
  });
  const [sources, setSources] = useState([]);
  const [evidenceRows, setEvidenceRows] = useState([]);
  const [activeQueries, setActiveQueries] = useState([]);
  const [sourceForm, setSourceForm] = useState(initialSourceForm);
  const [evidenceForm, setEvidenceForm] = useState(initialEvidenceForm);
  const [snippetForm, setSnippetForm] = useState(initialSnippetForm);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = async ({ updateSql = false } = {}) => {
    const [bootstrapResponse, sourcesResponse, evidenceResponse] = await Promise.all([
      apiRequest('/meta/bootstrap'),
      apiRequest('/sources'),
      apiRequest('/evidence'),
    ]);

    setBootstrap(bootstrapResponse.data);
    setSources(sourcesResponse.data || []);
    setEvidenceRows(evidenceResponse.data || []);

    if (updateSql) {
      setActiveQueries([sourcesResponse.sql, evidenceResponse.sql].filter(Boolean));
    }
  };

  useEffect(() => {
    refreshData({ updateSql: true })
      .catch((error) => toast.error(error.message))
      .finally(() => setIsLoading(false));
  }, []);

  const sourceColumns = useMemo(
    () => [
      { key: 'sourceName', label: 'Source' },
      { key: 'sourceType', label: 'Type' },
      { key: 'publisher', label: 'Publisher' },
      { key: 'trustRating', label: 'Trust' },
    ],
    [],
  );

  const evidenceColumns = useMemo(
    () => [
      { key: 'claimTitle', label: 'Claim' },
      { key: 'sourceName', label: 'Source' },
      { key: 'evidenceType', label: 'Evidence Type' },
      { key: 'snippetCount', label: 'Snippets' },
      { key: 'collectedDate', label: 'Collected' },
    ],
    [],
  );

  const submitForm = (setter, initial, nextTab) => async (path, data, successMessage) => {
    try {
      const response = await apiRequest(path, { method: 'POST', data });
      toast.success(response.message || successMessage);
      setActiveQueries(response.queries || response.sql);
      setter(initial);
      if (nextTab) {
        setActiveTab(nextTab);
      }
      await refreshData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const saveSource = submitForm(setSourceForm, initialSourceForm, 'evidence');
  const saveEvidence = submitForm(setEvidenceForm, initialEvidenceForm, 'snippet');
  const saveSnippet = submitForm(setSnippetForm, initialSnippetForm, null);

  const selectedClaim = bootstrap.claims.find((claim) => String(claim.claimId) === String(evidenceForm.claimId));
  const selectedSource = bootstrap.sources.find((source) => String(source.sourceId) === String(evidenceForm.sourceId));
  const selectedEvidence = bootstrap.evidence.find((evidence) => String(evidence.evidenceId) === String(snippetForm.evidenceId));

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="page-stack">
      <PageHeader
        eyebrow="Evidence"
        title="Evidence Lab"
        description="Gather the source, connect the evidence, and capture the exact excerpt in one guided path."
      />

      <section className="space-y-6">
        <div className="workflow-steps-three">
          <StepCard
            step="1"
            title="Add the source"
            description="Start with the record you want to trust and reuse."
            active={activeTab === 'source'}
            onClick={() => setActiveTab('source')}
          />
          <StepCard
            step="2"
            title="Connect the evidence"
            description="Link the source to the claim with a single evidence row."
            active={activeTab === 'evidence'}
            onClick={() => setActiveTab('evidence')}
          />
          <StepCard
            step="3"
            title="Capture the excerpt"
            description="Save the exact supporting line, quote, or anchor."
            active={activeTab === 'snippet'}
            onClick={() => setActiveTab('snippet')}
          />
        </div>

        <div className="workflow-focus items-start">
          <SectionShell
            eyebrow={
              activeTab === 'source' ? 'Step 1' : activeTab === 'evidence' ? 'Step 2' : 'Step 3'
            }
            title={
              activeTab === 'source'
                ? 'Create the source'
                : activeTab === 'evidence'
                  ? 'Connect evidence to the claim'
                  : 'Save the excerpt'
            }
            description={
              activeTab === 'source'
                ? 'Add the source once so it is ready whenever a claim needs it.'
                : activeTab === 'evidence'
                  ? 'Choose the claim and source, then save the summary and collection date.'
                  : 'Keep the exact supporting text close to the evidence row it belongs to.'
            }
          >
            {activeTab === 'source' ? (
              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  saveSource('/sources', { ...sourceForm, trustRating: Number(sourceForm.trustRating) }, 'Source added.');
                }}
              >
                <div className="field-group">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                      <Link2 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="section-kicker">Source details</p>
                      <p className="mt-1 text-sm text-slate-500">Keep the source clean and reusable, with only the details you need.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="label-shell">Source name</label>
                      <input className="input-shell" value={sourceForm.sourceName} onChange={(event) => setSourceForm((current) => ({ ...current, sourceName: event.target.value }))} />
                    </div>
                    <div>
                      <label className="label-shell">Source type</label>
                      <select className="input-shell" value={sourceForm.sourceType} onChange={(event) => setSourceForm((current) => ({ ...current, sourceType: event.target.value }))}>
                        {sourceTypes.map((type) => (
                          <option key={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Trust rating</label>
                      <input className="input-shell" type="number" min="1" max="5" value={sourceForm.trustRating} onChange={(event) => setSourceForm((current) => ({ ...current, trustRating: event.target.value }))} />
                    </div>
                    <div>
                      <label className="label-shell">Publisher</label>
                      <input className="input-shell" value={sourceForm.publisher} onChange={(event) => setSourceForm((current) => ({ ...current, publisher: event.target.value }))} />
                    </div>
                    <div>
                      <label className="label-shell">Source URL</label>
                      <input className="input-shell" value={sourceForm.sourceUrl} onChange={(event) => setSourceForm((current) => ({ ...current, sourceUrl: event.target.value }))} />
                    </div>
                  </div>
                </div>
                <button type="submit" className="button-primary">
                  Save source
                </button>
              </form>
            ) : null}

            {activeTab === 'evidence' ? (
              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  saveEvidence(
                    '/evidence',
                    {
                      ...evidenceForm,
                      claimId: Number(evidenceForm.claimId),
                      sourceId: Number(evidenceForm.sourceId),
                    },
                    'Evidence added.',
                  );
                }}
              >
                <div className="field-group">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                      <FileSearch2 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="section-kicker">Evidence details</p>
                      <p className="mt-1 text-sm text-slate-500">Tie the source to the claim and describe what you found.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-shell">Claim</label>
                      <select className="input-shell" value={evidenceForm.claimId} onChange={(event) => setEvidenceForm((current) => ({ ...current, claimId: event.target.value }))}>
                        <option value="">Select claim</option>
                        {bootstrap.claims.map((claim) => (
                          <option key={claim.claimId} value={claim.claimId}>
                            {claim.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Source</label>
                      <select className="input-shell" value={evidenceForm.sourceId} onChange={(event) => setEvidenceForm((current) => ({ ...current, sourceId: event.target.value }))}>
                        <option value="">Select source</option>
                        {bootstrap.sources.map((source) => (
                          <option key={source.sourceId} value={source.sourceId}>
                            {source.sourceName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Evidence type</label>
                      <select className="input-shell" value={evidenceForm.evidenceType} onChange={(event) => setEvidenceForm((current) => ({ ...current, evidenceType: event.target.value }))}>
                        {evidenceTypes.map((type) => (
                          <option key={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Collected date</label>
                      <input className="input-shell" type="datetime-local" value={evidenceForm.collectedDate} onChange={(event) => setEvidenceForm((current) => ({ ...current, collectedDate: event.target.value }))} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-shell">Evidence URL</label>
                      <input className="input-shell" value={evidenceForm.evidenceUrl} onChange={(event) => setEvidenceForm((current) => ({ ...current, evidenceUrl: event.target.value }))} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-shell">Summary</label>
                      <textarea className="textarea-shell" value={evidenceForm.summary} onChange={(event) => setEvidenceForm((current) => ({ ...current, summary: event.target.value }))} />
                    </div>
                  </div>
                </div>
                <button type="submit" className="button-primary">
                  Save evidence
                </button>
              </form>
            ) : null}

            {activeTab === 'snippet' ? (
              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  saveSnippet(
                    '/evidence-snippets',
                    {
                      ...snippetForm,
                      evidenceId: Number(snippetForm.evidenceId),
                    },
                    'Snippet added.',
                  );
                }}
              >
                <div className="field-group">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                      <Quote className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="section-kicker">Excerpt details</p>
                      <p className="mt-1 text-sm text-slate-500">Save the exact text and the anchor that helps you explain it later.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-shell">Evidence item</label>
                      <select className="input-shell" value={snippetForm.evidenceId} onChange={(event) => setSnippetForm((current) => ({ ...current, evidenceId: event.target.value }))}>
                        <option value="">Select evidence</option>
                        {bootstrap.evidence.map((evidence) => (
                          <option key={evidence.evidenceId} value={evidence.evidenceId}>
                            {evidence.evidenceLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-shell">Anchor reference</label>
                      <input className="input-shell" value={snippetForm.anchorReference} onChange={(event) => setSnippetForm((current) => ({ ...current, anchorReference: event.target.value }))} placeholder="page 4, paragraph 2, 00:12:08" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-shell">Snippet text</label>
                      <textarea className="textarea-shell" value={snippetForm.snippetText} onChange={(event) => setSnippetForm((current) => ({ ...current, snippetText: event.target.value }))} />
                    </div>
                  </div>
                </div>
                <button type="submit" className="button-primary">
                  Save excerpt
                </button>
              </form>
            ) : null}
          </SectionShell>

          <div className="space-y-4 xl:pt-2">
            <InlineSummary
              title="Current view"
              items={[
                { label: 'Claim', value: selectedClaim?.title },
                { label: 'Source', value: selectedSource?.sourceName || sourceForm.sourceName },
                { label: 'Evidence', value: selectedEvidence?.evidenceLabel },
                { label: 'Source rows', value: sources.length ? String(sources.length) : '' },
                { label: 'Evidence rows', value: evidenceRows.length ? String(evidenceRows.length) : '' },
              ]}
              emptyLabel="Choose the linked records you want so the path stays clear."
            />
            <SqlPanel
              title="Evidence SQL"
              queries={activeQueries}
              emptyLabel={isLoading ? 'Loading SQL...' : 'Run a step to open the SQL trace.'}
              description="Open the latest SQL only when you want to show how this step works."
            />
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <SectionShell eyebrow="Sources" title="Saved sources" description="Sources already ready to reuse.">
          <DataTable columns={sourceColumns} rows={sources} emptyMessage={isLoading ? 'Loading sources...' : 'No sources added yet.'} />
        </SectionShell>

        <SectionShell eyebrow="Evidence" title="Saved evidence" description="Evidence rows already linked back to claims and sources.">
          <DataTable columns={evidenceColumns} rows={evidenceRows} emptyMessage={isLoading ? 'Loading evidence...' : 'No evidence added yet.'} />
        </SectionShell>
      </section>
    </motion.div>
  );
}

export default EvidencePage;
