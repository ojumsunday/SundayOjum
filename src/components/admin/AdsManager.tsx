import { useState } from 'react';
import { Eye, Save } from 'lucide-react';
import { AdSlotBanner } from '../AdSlotBanner';
import { useCms } from '../../context/CmsContext';
import type { AdFormat, AdProvider, AdSlot } from '../../types/cms';

export function AdsManager() {
  const { adSlots, saveAdSlot, notify } = useCms();
  const [drafts, setDrafts] = useState<Record<string, AdSlot>>(() =>
    Object.fromEntries(adSlots.map((s) => [s.placementKey, s]))
  );
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [previewKey, setPreviewKey] = useState<string | null>(null);

  const getDraft = (slot: AdSlot) => drafts[slot.placementKey] || slot;

  const updateDraft = (slot: AdSlot, patch: Partial<AdSlot>) => {
    setDrafts((prev) => ({
      ...prev,
      [slot.placementKey]: {
        ...(prev[slot.placementKey] || slot),
        ...patch,
      },
    }));
  };

  const handleSave = async (slot: AdSlot) => {
    const current = getDraft(slot);
    setSavingKey(slot.placementKey);
    try {
      await saveAdSlot(current);
      notify(`Saved "${current.name}".`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save advertisement slot.', 'error');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A]">
          Advertisements & Monetisation
        </h2>
        <p className="text-sm text-[#70706B] mt-1 max-w-2xl">
          Manage Adsterra Native Banner, Banner, and custom sponsor codes across six fixed
          placements. All scripts render inside sandboxed iframes so navigation and mobile reading
          remain unobstructed.
        </p>
      </div>

      <div className="space-y-5">
        {adSlots.map((slot) => {
          const current = getDraft(slot);
          const isPreviewing = previewKey === slot.placementKey;

          return (
            <div key={slot.placementKey} className="bg-white border border-[#E5E5E0] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5E5E0]">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#0B0B0A]">
                    {current.name}
                  </h3>
                  <p className="text-xs text-[#70706B] mt-0.5">{current.description}</p>
                </div>

                <label className="inline-flex items-center gap-2.5 text-xs font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={current.enabled}
                    onChange={(e) => updateDraft(slot, { enabled: e.target.checked })}
                    className="accent-[#3F6212] w-4 h-4"
                  />
                  <span className={current.enabled ? 'text-[#3F6212]' : 'text-[#70706B]'}>
                    {current.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B0B0A] mb-1">
                    Ad Network
                  </label>
                  <select
                    value={current.provider}
                    onChange={(e) => updateDraft(slot, { provider: e.target.value as AdProvider })}
                    className="w-full px-3 py-2 text-xs bg-[#F7F7F4] border border-[#E5E5E0]"
                  >
                    <option value="adsterra">Adsterra</option>
                    <option value="custom">Custom / Direct Sponsor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B0B0A] mb-1">
                    Format
                  </label>
                  <select
                    value={current.format}
                    onChange={(e) => updateDraft(slot, { format: e.target.value as AdFormat })}
                    className="w-full px-3 py-2 text-xs bg-[#F7F7F4] border border-[#E5E5E0]"
                  >
                    <option value="banner">Conventional Banner</option>
                    <option value="native_banner">Native Banner</option>
                    <option value="responsive">Responsive Unit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B0B0A] mb-1">
                    Max Height (px)
                  </label>
                  <input
                    type="number"
                    min={72}
                    max={420}
                    value={current.maxHeightPx}
                    onChange={(e) =>
                      updateDraft(slot, { maxHeightPx: Number(e.target.value) || 180 })
                    }
                    className="w-full px-3 py-2 text-xs tabular-nums bg-[#F7F7F4] border border-[#E5E5E0]"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-semibold text-[#0B0B0A] mb-1">
                  Ad Code Snippet (HTML / Script from Adsterra)
                </label>
                <textarea
                  rows={4}
                  value={current.embedCode}
                  onChange={(e) => updateDraft(slot, { embedCode: e.target.value })}
                  placeholder="Paste your Adsterra Native Banner or Banner embed snippet here. Leave empty to display a sponsor-ready placeholder when enabled."
                  className="w-full px-3 py-2.5 text-xs font-mono bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] focus:outline-none focus:border-[#0B0B0A]"
                />
              </div>

              {isPreviewing && (
                <div className="mt-4 p-4 bg-[#F7F7F4] border border-[#E5E5E0]">
                  <p className="text-[11px] text-[#70706B] mb-2">Sandboxed Placement Preview</p>
                  <AdSlotBanner placementKey={slot.placementKey} previewOverride={current} />
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewKey(isPreviewing ? null : slot.placementKey)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E5E5E0] text-[#0B0B0A] hover:border-[#0B0B0A]"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {isPreviewing ? 'Hide Preview' : 'Preview Slot'}
                </button>
                <button
                  type="button"
                  disabled={savingKey === slot.placementKey}
                  onClick={() => void handleSave(slot)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingKey === slot.placementKey ? 'Saving...' : 'Save Placement'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
