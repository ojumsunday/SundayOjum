import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { capitalize, formatDeadline, slugify } from '../../lib/format';
import type { ListingStatus, OpportunityListing, OpportunityType } from '../../types/cms';

export function OpportunitiesManager() {
  const { allOpportunities, saveOpportunity, deleteOpportunity, notify } = useCms();
  const [editing, setEditing] = useState<OpportunityListing | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [opportunityType, setOpportunityType] = useState<OpportunityType>('scholarship');
  const [location, setLocation] = useState('Global');
  const [fundingAmount, setFundingAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [applyUrl, setApplyUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [status, setStatus] = useState<ListingStatus>('published');
  const [isFeatured, setIsFeatured] = useState(true);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setOrganization('');
    setOpportunityType('scholarship');
    setLocation('Global');
    setFundingAmount('');
    setDeadline('');
    setApplyUrl('');
    setSummary('');
    setDescription('');
    setEligibility('');
    setStatus('published');
    setIsFeatured(true);
    setShowForm(true);
  };

  const openEdit = (opp: OpportunityListing) => {
    setEditing(opp);
    setTitle(opp.title);
    setOrganization(opp.organization);
    setOpportunityType(opp.opportunityType);
    setLocation(opp.location);
    setFundingAmount(opp.fundingAmount || '');
    setDeadline(opp.deadline || '');
    setApplyUrl(opp.applyUrl);
    setSummary(opp.summary);
    setDescription(opp.description);
    setEligibility(opp.eligibility);
    setStatus(opp.status);
    setIsFeatured(opp.isFeatured);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !organization.trim() || !applyUrl.trim()) {
      notify('Title, organisation, and application URL are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveOpportunity({
        id: editing?.id,
        title,
        slug: slugify(`${organization}-${title}`),
        organization,
        opportunityType,
        location,
        fundingAmount,
        deadline,
        applyUrl,
        summary,
        description,
        eligibility,
        status,
        isFeatured,
        isSample: false,
      });
      notify(editing ? 'Opportunity updated.' : 'Opportunity published.', 'success');
      setShowForm(false);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save opportunity.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteOpportunity(id);
      notify('Opportunity deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete opportunity.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A]">
            Scholarships, Grants & Fellowships
          </h2>
          <p className="text-sm text-[#70706B] mt-0.5">
            Curate verified funding and educational programs across the Opportunities section.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212]"
        >
          <Plus className="w-3.5 h-3.5" /> New Opportunity
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#0B0B0A] p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E0]">
            <h3 className="font-serif text-lg font-semibold text-[#0B0B0A]">
              {editing ? 'Edit Opportunity' : 'Create Opportunity'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-[#70706B] hover:text-[#0B0B0A]">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Program title" className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <input required value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Host organisation / foundation" className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <select value={opportunityType} onChange={(e) => setOpportunityType(e.target.value as OpportunityType)} className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]">
              <option value="scholarship">Scholarship</option>
              <option value="grant">Grant</option>
              <option value="fellowship">Fellowship</option>
              <option value="accelerator">Accelerator</option>
              <option value="competition">Competition</option>
            </select>
            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Region / Location" className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <input value={fundingAmount} onChange={(e) => setFundingAmount(e.target.value)} placeholder="Funding / Stipend (e.g. Full Tuition)" className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <input required type="url" value={applyUrl} onChange={(e) => setApplyUrl(e.target.value)} placeholder="https://official-program.org/apply" className="md:col-span-2 px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
          </div>
          <input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Concise summary for cards" className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Full overview" className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
          <textarea rows={3} value={eligibility} onChange={(e) => setEligibility(e.target.value)} placeholder="Eligibility criteria (one per line)" className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-5 text-sm">
              <select value={status} onChange={(e) => setStatus(e.target.value as ListingStatus)} className="px-3 py-1.5 text-xs bg-[#F7F7F4] border border-[#E5E5E0]">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="closed">Closed</option>
              </select>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-[#3F6212]" />
                Feature on homepage
              </label>
            </div>
            <button type="submit" disabled={saving} className="px-5 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212]">
              {saving ? 'Saving...' : 'Save Opportunity'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E5E5E0] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E5E0] text-xs font-semibold text-[#70706B]">
              <th className="py-3 px-4">Program</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Deadline</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E0]">
            {allOpportunities.map((opp) => (
              <tr key={opp.id} className="hover:bg-[#F7F7F4]/60">
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-[#0B0B0A]">{opp.title}</p>
                  <p className="text-xs text-[#70706B]">
                    {opp.organization} · {opp.fundingAmount || opp.location} {opp.isSample ? '· Sample' : ''}
                  </p>
                </td>
                <td className="py-3.5 px-4 text-xs text-[#4A4A46]">{capitalize(opp.opportunityType)}</td>
                <td className="py-3.5 px-4 text-xs capitalize font-medium text-[#3F6212]">{opp.status}</td>
                <td className="py-3.5 px-4 text-xs text-[#70706B] tabular-nums">{formatDeadline(opp.deadline)}</td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                  <button type="button" onClick={() => openEdit(opp)} aria-label="Edit opportunity" className="p-1.5 text-[#4A4A46] hover:text-[#0B0B0A]">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => void handleDelete(opp.id)} aria-label="Delete opportunity" className="p-1.5 text-[#4A4A46] hover:text-[#991B1B]">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
