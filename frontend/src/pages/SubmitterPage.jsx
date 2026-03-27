import { motion } from 'framer-motion';
import { RefreshCcw, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import DataTable from '../components/ui/DataTable.jsx';
import InlineSummary from '../components/ui/InlineSummary.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SectionShell from '../components/ui/SectionShell.jsx';
import SqlPanel from '../components/ui/SqlPanel.jsx';
import { apiRequest } from '../lib/api.js';
import { parseCommaSeparated } from '../lib/sql.js';
import { submitterTypes } from '../lib/constants.js';

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  submitterType: submitterTypes[0],
  organization: '',
  phones: '',
};

function SubmitterPage() {
  const [form, setForm] = useState(initialForm);
  const [submitters, setSubmitters] = useState([]);
  const [activeQueries, setActiveQueries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadSubmitters = async () => {
    const response = await apiRequest('/submitters');
    setSubmitters(response.data || []);
    setActiveQueries(response.sql);
  };

  useEffect(() => {
    loadSubmitters()
      .catch((error) => toast.error(error.message))
      .finally(() => setIsLoading(false));
  }, []);

  const columns = useMemo(
    () => [
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name' },
      { key: 'email', label: 'Email' },
      { key: 'submitterType', label: 'Type' },
      { key: 'organization', label: 'Organization' },
      { key: 'phoneNumbers', label: 'Phones' },
    ],
    [],
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);

    try {
      const response = await apiRequest('/submitters', {
        method: 'POST',
        data: {
          ...form,
          phones: parseCommaSeparated(form.phones),
        },
      });

      toast.success(response.message);
      setForm(initialForm);
      setActiveQueries(response.queries || response.sql);
      await loadSubmitters();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const phonePreview = parseCommaSeparated(form.phones);

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="page-stack">
      <PageHeader
        eyebrow="Intake"
        title="Submitter management"
        description="Register the people or organizations who submit claims, then keep the SQL visible for both the parent submitter insert and any related phone rows."
        action={
          <button
            type="button"
            onClick={() => loadSubmitters().catch((error) => toast.error(error.message))}
            className="button-secondary"
          >
            <RefreshCcw className="mr-2 h-4 w-4" />
            Refresh list
          </button>
        }
      />

      <section className="submitter-grid items-start">
        <SectionShell
          eyebrow="Insert workflow"
          title="Add a submitter"
          description="Keep the path simple and spacious: identity first, contact second, classification last."
          className="min-h-full"
        >
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="field-group">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <p className="section-kicker">Identity</p>
                  <p className="mt-1 text-sm text-slate-600">Capture the basic submitter profile.</p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label-shell">First name</label>
                  <input className="input-shell" name="firstName" value={form.firstName} onChange={handleChange} />
                </div>
                <div>
                  <label className="label-shell">Last name</label>
                  <input className="input-shell" name="lastName" value={form.lastName} onChange={handleChange} />
                </div>
              </div>
            </div>

            <div className="field-group">
              <p className="section-kicker">Contact</p>
              <div className="mt-4 grid gap-4">
                <div>
                  <label className="label-shell">Email</label>
                  <input className="input-shell" name="email" value={form.email} onChange={handleChange} />
                </div>
                <div>
                  <label className="label-shell">Phone numbers</label>
                  <input
                    className="input-shell"
                    name="phones"
                    value={form.phones}
                    onChange={handleChange}
                    placeholder="Comma separated, for example +91-9000001001, +91-9000001002"
                  />
                  <p className="helper-shell">
                    Each comma-separated value becomes a related phone row for this submitter.
                  </p>
                  {phonePreview.length ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {phonePreview.map((phone) => (
                        <span key={phone} className="meta-chip">
                          {phone}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="field-group">
              <p className="section-kicker">Classification</p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label-shell">Submitter type</label>
                  <select className="input-shell" name="submitterType" value={form.submitterType} onChange={handleChange}>
                    {submitterTypes.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-shell">Organization</label>
                  <input className="input-shell" name="organization" value={form.organization} onChange={handleChange} />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className="button-primary" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Create submitter'}
              </button>
              <p className="text-sm text-slate-600">One primary action, with SQL revealed below after execution.</p>
            </div>
          </form>
        </SectionShell>

        <div className="space-y-4 xl:pt-2">
          <InlineSummary
            title="Current form"
            items={[
              { label: 'Name', value: `${form.firstName} ${form.lastName}`.trim() },
              { label: 'Email', value: form.email },
              { label: 'Type', value: form.submitterType },
              { label: 'Organization', value: form.organization },
              { label: 'Phone rows', value: phonePreview.length ? String(phonePreview.length) : '' },
            ]}
            emptyLabel="Start typing to preview the record before insertion."
          />
          <div className="rounded-[14px] bg-white/60 p-5">
            <p className="section-kicker">Directory size</p>
            <p className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-slate-900">{submitters.length}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Registered submitters already available for claim creation.
            </p>
          </div>
        </div>
      </section>

      <SqlPanel
        title="Show SQL used for this action"
        queries={activeQueries}
        emptyLabel={isLoading ? 'Loading submitter SQL...' : 'Create or refresh submitters to inspect the SQL.'}
        description="This panel captures both the lookup query for the directory and the insert flow for new records."
      />

      <SectionShell eyebrow="Directory" title="Registered submitters" description="Use this list to confirm inserts immediately after saving.">
        <DataTable
          columns={columns}
          rows={submitters}
          emptyMessage={isLoading ? 'Loading submitters...' : 'No submitters registered yet.'}
        />
      </SectionShell>
    </motion.div>
  );
}

export default SubmitterPage;
