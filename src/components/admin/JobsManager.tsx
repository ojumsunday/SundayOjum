import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { formatDeadline, slugify } from '../../lib/format';
import type { EmploymentType, JobListing, ListingStatus, WorkMode } from '../../types/cms';

export function JobsManager() {
  const { allJobs, saveJob, deleteJob, notify } = useCms();
  const [editing, setEditing] = useState<JobListing | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState<WorkMode>('Remote');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('Full-time');
  const [salaryRange, setSalaryRange] = useState('');
  const [deadline, setDeadline] = useState('');
  const [applyUrl, setApplyUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [status, setStatus] = useState<ListingStatus>('published');
  const [isFeatured, setIsFeatured] = useState(true);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setCompany('');
    setLocation('Remote');
    setWorkMode('Remote');
    setEmploymentType('Full-time');
    setSalaryRange('');
    setDeadline('');
    setApplyUrl('');
    setSummary('');
    setDescription('');
    setRequirements('');
    setStatus('published');
    setIsFeatured(true);
    setShowForm(true);
  };

  const openEdit = (job: JobListing) => {
    setEditing(job);
    setTitle(job.title);
    setCompany(job.company);
    setLocation(job.location);
    setWorkMode(job.workMode);
    setEmploymentType(job.employmentType);
    setSalaryRange(job.salaryRange || '');
    setDeadline(job.deadline || '');
    setApplyUrl(job.applyUrl);
    setSummary(job.summary);
    setDescription(job.description);
    setRequirements(job.requirements);
    setStatus(job.status);
    setIsFeatured(job.isFeatured);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !company.trim() || !applyUrl.trim()) {
      notify('Title, company, and application URL are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveJob({
        id: editing?.id,
        title,
        slug: slugify(`${company}-${title}`),
        company,
        location,
        workMode,
        employmentType,
        salaryRange,
        deadline,
        applyUrl,
        summary,
        description,
        requirements,
        status,
        isFeatured,
        isSample: false,
      });
      notify(editing ? 'Job announcement updated.' : 'Job announcement created.', 'success');
      setShowForm(false);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save job.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteJob(id);
      notify('Job announcement deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete job.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A]">Jobs & Careers</h2>
          <p className="text-sm text-[#70706B] mt-0.5">
            Publish curated roles shown on the homepage and Jobs & Careers board.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212]"
        >
          <Plus className="w-3.5 h-3.5" /> New Job Announcement
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#0B0B0A] p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E0]">
            <h3 className="font-serif text-lg font-semibold text-[#0B0B0A]">
              {editing ? 'Edit Job Announcement' : 'Create Job Announcement'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-[#70706B] hover:text-[#0B0B0A]">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Job title" className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <input required value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company or organisation" className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Lagos / Remote)" className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <input value={salaryRange} onChange={(e) => setSalaryRange(e.target.value)} placeholder="Salary range (optional)" className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <select value={workMode} onChange={(e) => setWorkMode(e.target.value as WorkMode)} className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]">
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
            <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value as EmploymentType)} className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]">
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
              <option value="Fellowship">Fellowship</option>
            </select>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
            <input required type="url" value={applyUrl} onChange={(e) => setApplyUrl(e.target.value)} placeholder="https://company.com/careers/apply" className="px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
          </div>
          <input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short 1-line summary for cards" className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Full role overview" className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
          <textarea rows={3} value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="Requirements (one per line)" className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0]" />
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
              {saving ? 'Saving...' : 'Save Job'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E5E5E0] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E5E0] text-xs font-semibold text-[#70706B]">
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Mode</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Deadline</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E0]">
            {allJobs.map((job) => (
              <tr key={job.id} className="hover:bg-[#F7F7F4]/60">
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-[#0B0B0A]">{job.title}</p>
                  <p className="text-xs text-[#70706B]">
                    {job.company} · {job.location} {job.isSample ? '· Sample' : ''}
                  </p>
                </td>
                <td className="py-3.5 px-4 text-xs text-[#4A4A46]">{job.workMode}</td>
                <td className="py-3.5 px-4 text-xs capitalize font-medium text-[#3F6212]">{job.status}</td>
                <td className="py-3.5 px-4 text-xs text-[#70706B] tabular-nums">{formatDeadline(job.deadline)}</td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                  <button type="button" onClick={() => openEdit(job)} aria-label="Edit job" className="p-1.5 text-[#4A4A46] hover:text-[#0B0B0A]">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => void handleDelete(job.id)} aria-label="Delete job" className="p-1.5 text-[#4A4A46] hover:text-[#991B1B]">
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
