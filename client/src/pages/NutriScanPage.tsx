import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  ScanLine,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { nutriscanApi } from '../services/api';
import type { LabelScan, NutritionValues } from '../types';
import { Card } from '../components/ui/Card';
import { GradeBadge } from '../components/ui/StatusBadge';
import {
  EmptyState,
  FeedbackBanner,
  LoadingState,
} from '../components/ui/FeedbackBanner';

export const NutriScanPage: React.FC = () => {
  const [scans, setScans] = useState<LabelScan[]>([]);
  const [selectedScan, setSelectedScan] = useState<LabelScan | null>(null);
  const [editable, setEditable] = useState<NutritionValues | null>(null);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [comparison, setComparison] = useState<{
    winnerId: string;
    winnerName: string;
    products: LabelScan[];
  } | null>(null);

  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error' | 'warning' | 'info';
    text: string;
  } | null>(null);

  const loadScans = async () => {
    try {
      const res = await nutriscanApi.list();
      setScans(res.data.data);
      if (res.data.data.length > 0 && !selectedScan) {
        setSelectedScan(res.data.data[0]);
        setEditable(res.data.data[0].extracted);
      }
    } catch {
      setBanner({ variant: 'error', text: 'Failed to load NutriScan history.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScans();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);
    setBanner(null);
    try {
      const res = await nutriscanApi.upload(file, setUploadProgress);
      const newScan = res.data.data;
      setScans((prev) => [newScan, ...prev]);
      setSelectedScan(newScan);
      setEditable(newScan.extracted);
      setBanner({
        variant: 'info',
        text: 'Label extracted. Please review any fields and click Confirm & Score.',
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Upload failed. Please use a JPG, PNG, or WEBP image under 10 MB.';
      setBanner({ variant: 'error', text: msg });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScan || !editable) return;
    setConfirming(true);
    setBanner(null);
    try {
      const res = await nutriscanApi.confirm(selectedScan.id, editable);
      const updated = res.data.data;
      setSelectedScan(updated);
      setEditable(updated.extracted);
      setScans((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      setBanner({
        variant: 'success',
        text: `Confirmed "${updated.extracted.productName}" — Score ${updated.scoreBreakdown.score}/100 (Grade ${updated.scoreBreakdown.grade}).`,
      });
    } catch {
      setBanner({ variant: 'error', text: 'Could not confirm nutrition values.' });
    } finally {
      setConfirming(false);
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length < 4
        ? [...prev, id]
        : prev
    );
  };

  const handleCompare = async () => {
    if (compareIds.length < 2) return;
    try {
      const res = await nutriscanApi.compare(compareIds);
      setComparison(res.data.data);
    } catch {
      setBanner({ variant: 'error', text: 'Could not compare selected products.' });
    }
  };

  const updateNumField = (field: keyof NutritionValues, raw: string) => {
    if (!editable) return;
    setEditable({
      ...editable,
      [field]: raw === '' ? null : Number(raw),
    });
  };

  if (loading) {
    return <LoadingState label="Loading NutriScan AI..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2545]">NutriScan AI</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload packaged food nutrition labels, verify extracted fields, and compare products.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-semibold cursor-pointer transition-colors shadow-sm shrink-0">
          <UploadCloud className="w-4 h-4" />
          <span>{uploading ? `Uploading ${uploadProgress}%` : 'Upload Food Label'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {uploading && (
        <div className="w-full bg-[#E8F2FC] rounded-full h-2 overflow-hidden">
          <div
            className="bg-[#10B981] h-2 transition-all duration-200"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {banner && (
        <FeedbackBanner
          variant={banner.variant}
          message={banner.text}
          onDismiss={() => setBanner(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scan History & Comparison Selector */}
        <Card
          title="Scanned Products"
          subtitle="Select to inspect or check 2+ to compare"
          action={
            compareIds.length >= 2 && (
              <button
                type="button"
                onClick={handleCompare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#13315C] cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Compare ({compareIds.length})
              </button>
            )
          }
        >
          {scans.length === 0 ? (
            <EmptyState
              icon={<ScanLine className="w-5 h-5" />}
              title="No scans yet"
              description="Upload a clear photo of a Nutrition Facts panel to get started."
            />
          ) : (
            <div className="space-y-2.5">
              {scans.map((scan) => {
                const isSelected = selectedScan?.id === scan.id;
                const isChecked = compareIds.includes(scan.id);
                return (
                  <div
                    key={scan.id}
                    className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E8F2FC] border-[#0B2545]/30'
                        : 'bg-[#F8FBFF] border-[#E6EFF8] hover:border-[#0B2545]/20'
                    }`}
                    onClick={() => {
                      setSelectedScan(scan);
                      setEditable(scan.extracted);
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCompare(scan.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1 rounded border-slate-300 text-[#10B981] focus:ring-[#10B981]"
                          aria-label={`Select ${scan.extracted.productName} for comparison`}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0B2545] truncate">
                            {scan.extracted.productName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {scan.extracted.servingSize || 'Serving N/A'} •{' '}
                            {scan.confirmed ? 'Confirmed' : 'Needs Review'}
                          </p>
                        </div>
                      </div>
                      <GradeBadge grade={scan.scoreBreakdown.grade} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Extracted Values Editor & Score */}
        <div className="lg:col-span-2 space-y-6">
          {!selectedScan || !editable ? (
            <Card>
              <EmptyState
                icon={<ScanLine className="w-5 h-5" />}
                title="Select or upload a food label"
                description="Choose a product from the left or upload a new nutrition label image."
              />
            </Card>
          ) : (
            <>
              <Card
                title={editable.productName}
                subtitle={`Extraction confidence: ${Math.round(selectedScan.confidence * 100)}% • Missing fields stay blank (never treated as zero)`}
                action={
                  <GradeBadge
                    grade={selectedScan.scoreBreakdown.grade}
                    score={selectedScan.scoreBreakdown.score}
                  />
                }
              >
                {selectedScan.warnings.length > 0 && (
                  <div className="mb-4 space-y-2">
                    {selectedScan.warnings.map((w, i) => (
                      <FeedbackBanner key={i} variant="warning" message={w} />
                    ))}
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-[#F4F8FC] border border-[#DCE9F7] mb-5 space-y-2">
                  <p className="text-xs font-bold text-[#0B2545] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#10B981]" />
                    Nutrition Score Summary
                  </p>
                  <p className="text-xs text-slate-600">{selectedScan.scoreBreakdown.summary}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {selectedScan.scoreBreakdown.positives.map((p) => (
                      <span
                        key={p}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                      >
                        + {p}
                      </span>
                    ))}
                    {selectedScan.scoreBreakdown.concerns.map((c) => (
                      <span
                        key={c}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200"
                      >
                        ! {c}
                      </span>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleConfirm} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                        Product Name
                      </label>
                      <input
                        type="text"
                        value={editable.productName}
                        onChange={(e) =>
                          setEditable({ ...editable, productName: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                        Serving Size
                      </label>
                      <input
                        type="text"
                        value={editable.servingSize ?? ''}
                        onChange={(e) =>
                          setEditable({
                            ...editable,
                            servingSize: e.target.value || null,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    {(
                      [
                        ['calories', 'Calories (kcal)'],
                        ['protein', 'Protein (g)'],
                        ['carbohydrates', 'Carbohydrates (g)'],
                        ['totalFat', 'Total Fat (g)'],
                        ['saturatedFat', 'Saturated Fat (g)'],
                        ['transFat', 'Trans Fat (g)'],
                        ['totalSugar', 'Total Sugar (g)'],
                        ['addedSugar', 'Added Sugar (g)'],
                        ['sodium', 'Sodium (mg)'],
                        ['fiber', 'Dietary Fiber (g)'],
                      ] as [keyof NutritionValues, string][]
                    ).map(([key, label]) => (
                      <div key={key}>
                        <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                          {label}
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          value={(editable[key] as number | null) ?? ''}
                          onChange={(e) => updateNumField(key, e.target.value)}
                          placeholder="Unknown"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={confirming}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#13315C] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                      {confirming ? 'Recalculating...' : 'Confirm & Recalculate Score'}
                    </button>
                  </div>
                </form>
              </Card>
            </>
          )}

          {/* Product Comparison Table */}
          {comparison && (
            <Card
              title="Product Comparison"
              subtitle={`Top scoring choice: ${comparison.winnerName}`}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pr-4 font-semibold">Metric</th>
                      {comparison.products.map((p) => (
                        <th key={p.id} className="py-2.5 px-3 font-bold text-[#0B2545]">
                          {p.extracted.productName}
                          {p.id === comparison.winnerId && (
                            <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] bg-emerald-50 text-emerald-700">
                              Best
                            </span>
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 pr-4 font-semibold text-slate-600">NutriLens Score</td>
                      {comparison.products.map((p) => (
                        <td key={p.id} className="py-2.5 px-3">
                          <GradeBadge
                            grade={p.scoreBreakdown.grade}
                            score={p.scoreBreakdown.score}
                          />
                        </td>
                      ))}
                    </tr>
                    {(
                      [
                        ['calories', 'Calories (kcal)'],
                        ['protein', 'Protein (g)'],
                        ['addedSugar', 'Added Sugar (g)'],
                        ['sodium', 'Sodium (mg)'],
                        ['fiber', 'Fiber (g)'],
                      ] as [keyof NutritionValues, string][]
                    ).map(([key, label]) => (
                      <tr key={key}>
                        <td className="py-2.5 pr-4 font-medium text-slate-600">{label}</td>
                        {comparison.products.map((p) => (
                          <td key={p.id} className="py-2.5 px-3 font-semibold text-[#0B2545]">
                            {(p.extracted[key] as number | null) ?? '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
