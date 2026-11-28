import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileText, UploadCloud } from 'lucide-react';
import { reportsApi } from '../services/api';
import type { LabMarker, LabReport } from '../types';
import { Card } from '../components/ui/Card';
import { MarkerStatusBadge } from '../components/ui/StatusBadge';
import {
  EmptyState,
  FeedbackBanner,
  LoadingState,
} from '../components/ui/FeedbackBanner';

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<LabReport[]>([]);
  const [selected, setSelected] = useState<LabReport | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editMarkers, setEditMarkers] = useState<LabMarker[]>([]);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error' | 'warning' | 'info';
    text: string;
  } | null>(null);

  const selectReport = (rep: LabReport) => {
    setSelected(rep);
    setEditTitle(rep.title);
    setEditDate(rep.reportDate);
    setEditMarkers(rep.markers);
  };

  useEffect(() => {
    reportsApi
      .list()
      .then((res) => {
        setReports(res.data.data);
        if (res.data.data.length > 0) {
          selectReport(res.data.data[0]);
        }
      })
      .catch(() => setBanner({ variant: 'error', text: 'Failed to load laboratory reports.' }))
      .finally(() => setLoading(false));
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setBanner(null);
    try {
      const res = await reportsApi.upload(file, setProgress);
      const rep = res.data.data;
      setReports((prev) => [rep, ...prev]);
      selectReport(rep);
      setBanner({
        variant: 'info',
        text: 'Report extracted. Please verify marker values and units before confirming.',
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Upload failed. Use PDF, JPG, PNG, or WEBP under 10 MB.';
      setBanner({ variant: 'error', text: msg });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleMarkerChange = (
    idx: number,
    field: keyof LabMarker,
    val: string | number | boolean | null
  ) => {
    setEditMarkers((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: val } : m))
    );
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setConfirming(true);
    setBanner(null);
    try {
      const res = await reportsApi.confirm(selected.id, {
        title: editTitle,
        reportDate: editDate,
        markers: editMarkers,
      });
      const updated = res.data.data;
      setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      selectReport(updated);
      setBanner({ variant: 'success', text: 'Laboratory markers confirmed and saved.' });
    } catch {
      setBanner({ variant: 'error', text: 'Failed to save report confirmation.' });
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading laboratory reports..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2545]">Laboratory Report Analyzer</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload PDF or image lab reports, review extracted biomarkers, and confirm accuracy.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#13315C] text-white text-sm font-semibold cursor-pointer transition-colors shrink-0">
          <UploadCloud className="w-4 h-4 text-[#10B981]" />
          <span>{uploading ? `Uploading ${progress}%` : 'Upload Lab Report'}</span>
          <input
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {banner && (
        <FeedbackBanner
          variant={banner.variant}
          message={banner.text}
          onDismiss={() => setBanner(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report History */}
        <Card title="Report History" subtitle={`${reports.length} uploaded reports`}>
          {reports.length === 0 ? (
            <EmptyState
              icon={<FileText className="w-5 h-5" />}
              title="No reports uploaded"
              description="Upload a blood test PDF or image to extract biomarkers."
            />
          ) : (
            <div className="space-y-2.5">
              {reports.map((rep) => (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => selectReport(rep)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    selected?.id === rep.id
                      ? 'bg-[#E8F2FC] border-[#0B2545]/30'
                      : 'bg-[#F8FBFF] border-[#E6EFF8] hover:border-[#0B2545]/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#0B2545] truncate">{rep.title}</p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        rep.confirmed
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {rep.confirmed ? 'Confirmed' : 'Review'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {rep.reportDate} • {rep.markers.length} markers
                  </p>
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Marker Confirmation Screen */}
        <div className="lg:col-span-2">
          {!selected ? (
            <Card>
              <EmptyState
                icon={<FileText className="w-5 h-5" />}
                title="Select a laboratory report"
                description="Choose a report from the history list or upload a new PDF/image."
              />
            </Card>
          ) : (
            <Card
              title="Extracted Biomarkers & Confirmation"
              subtitle={`Source file: ${selected.fileName}`}
            >
              {selected.warnings.length > 0 && (
                <div className="mb-4 space-y-2">
                  {selected.warnings.map((w, idx) => (
                    <FeedbackBanner key={idx} variant="warning" message={w} />
                  ))}
                </div>
              )}

              <form onSubmit={handleConfirm} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                      Report Title
                    </label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                      Report Date
                    </label>
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-semibold">Marker</th>
                        <th className="py-2 px-2 font-semibold">Value</th>
                        <th className="py-2 px-2 font-semibold">Unit</th>
                        <th className="py-2 px-2 font-semibold">Reference Range</th>
                        <th className="py-2 pl-2 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {editMarkers.map((m, idx) => (
                        <tr key={m.id}>
                          <td className="py-2.5 pr-3 font-semibold text-[#0B2545]">
                            {m.name}
                          </td>
                          <td className="py-2.5 px-2">
                            <input
                              type="number"
                              step="0.01"
                              value={m.value ?? ''}
                              onChange={(e) =>
                                handleMarkerChange(
                                  idx,
                                  'value',
                                  e.target.value === '' ? null : Number(e.target.value)
                                )
                              }
                              className="w-20 px-2 py-1 rounded-lg border border-slate-200 text-xs"
                            />
                          </td>
                          <td className="py-2.5 px-2 text-slate-600">{m.unit}</td>
                          <td className="py-2.5 px-2 text-slate-600">{m.referenceRange}</td>
                          <td className="py-2.5 pl-2">
                            <MarkerStatusBadge status={m.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-slate-100">
                  <p className="text-[11px] text-slate-500">
                    Values are preserved with original units. Discuss flagged markers with a healthcare professional.
                  </p>
                  <button
                    type="submit"
                    disabled={confirming}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {confirming ? 'Saving...' : 'Confirm Markers'}
                  </button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
