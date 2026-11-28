import React, { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FileText, ScanLine, TrendingUp } from 'lucide-react';
import { trackingApi } from '../services/api';
import type { LabReport, LabelScan, TrackingEntry } from '../types';
import { Card } from '../components/ui/Card';
import { GradeBadge } from '../components/ui/StatusBadge';
import {
  EmptyState,
  FeedbackBanner,
  LoadingState,
} from '../components/ui/FeedbackBanner';

export const TrackingPage: React.FC = () => {
  const [history, setHistory] = useState<TrackingEntry[]>([]);
  const [scans, setScans] = useState<LabelScan[]>([]);
  const [reports, setReports] = useState<LabReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    trackingApi
      .trends()
      .then((res) => {
        setHistory(res.data.data.weightAndBmiHistory);
        setScans(res.data.data.recentScans);
        setReports(res.data.data.recentReports);
      })
      .catch(() => setError('Failed to load tracking trends.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingState label="Loading your health & nutrition trends..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B2545]">Health & Nutrition Tracking</h1>
        <p className="text-sm text-slate-500 mt-1">
          Monitor your weight, BMI trajectory, food scan history, and lab reports over time.
        </p>
      </div>

      {error && <FeedbackBanner variant="error" message={error} onDismiss={() => setError(null)} />}

      {history.length === 0 ? (
        <EmptyState
          icon={<TrendingUp className="w-5 h-5" />}
          title="No tracking entries yet"
          description="Save your Health Profile or log a BMI check-in to start visualizing your weight and BMI trend."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Weight History (kg)" subtitle="Recorded check-ins over time">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2ECF5" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2ECF5',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="weightKg"
                    name="Weight (kg)"
                    stroke="#0B2545"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0B2545' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="BMI Trajectory" subtitle="General screening index trend">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2ECF5" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2ECF5',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="bmi"
                    name="BMI"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#10B981' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* History Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Previous Food Scans" subtitle={`${scans.length} packaged products recorded`}>
          {scans.length === 0 ? (
            <EmptyState
              icon={<ScanLine className="w-5 h-5" />}
              title="No food scans recorded"
              description="Scanned food labels will appear here."
            />
          ) : (
            <div className="space-y-2.5">
              {scans.map((scan) => (
                <div
                  key={scan.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8FBFF] border border-[#E6EFF8]"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0B2545]">
                      {scan.extracted.productName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(scan.createdAt).toLocaleDateString()} •{' '}
                      {scan.extracted.calories ?? '—'} kcal
                    </p>
                  </div>
                  <GradeBadge
                    grade={scan.scoreBreakdown.grade}
                    score={scan.scoreBreakdown.score}
                  />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Laboratory Report History" subtitle={`${reports.length} reports archived`}>
          {reports.length === 0 ? (
            <EmptyState
              icon={<FileText className="w-5 h-5" />}
              title="No lab reports archived"
              description="Uploaded laboratory reports will appear here."
            />
          ) : (
            <div className="space-y-2.5">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8FBFF] border border-[#E6EFF8]"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0B2545]">{rep.title}</p>
                    <p className="text-xs text-slate-500">
                      Date: {rep.reportDate} • {rep.markers.length} markers
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      rep.confirmed
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {rep.confirmed ? 'Confirmed' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
