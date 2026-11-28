import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bot,
  FileText,
  Salad,
  ScanLine,
  Scale,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  profileApi,
  recommendationsApi,
  trackingApi,
} from '../services/api';
import type {
  HealthProfile,
  LabReport,
  LabelScan,
  RecommendationItem,
} from '../types';
import { Card } from '../components/ui/Card';
import { GradeBadge, MarkerStatusBadge } from '../components/ui/StatusBadge';
import {
  EmptyState,
  FeedbackBanner,
  LoadingState,
} from '../components/ui/FeedbackBanner';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<HealthProfile | null>(null);
  const [scans, setScans] = useState<LabelScan[]>([]);
  const [reports, setReports] = useState<LabReport[]>([]);
  const [recs, setRecs] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function loadDashboard() {
      try {
        const [profRes, trendRes, recRes] = await Promise.all([
          profileApi.get(),
          trackingApi.trends(),
          recommendationsApi.generate(),
        ]);
        if (!mounted) return;
        setProfile(profRes.data.data);
        setScans(trendRes.data.data.recentScans.slice(0, 3));
        setReports(trendRes.data.data.recentReports.slice(0, 2));
        setRecs(recRes.data.data.items.slice(0, 3));
      } catch {
        if (mounted) setError('Could not load dashboard summary. Ensure the backend is running.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <LoadingState label="Loading your health intelligence overview..." />;
  }

  return (
    <div className="space-y-6">
      {error && <FeedbackBanner variant="error" message={error} onDismiss={() => setError(null)} />}

      {/* Welcome Hero */}
      <div className="bg-[#0B2545] rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-sm">
        <div className="space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-emerald-300">
            <Activity className="w-3.5 h-3.5" />
            Daily Health Snapshot
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-sky-100/80 leading-relaxed">
            Review your BMI status, recent packaged food scans, laboratory markers, and
            allergy-aware meal recommendations at a glance.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/nutriscan"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-semibold transition-colors"
          >
            <ScanLine className="w-4 h-4" />
            Scan Food Label
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
          >
            <FileText className="w-4 h-4" />
            Upload Lab Report
          </Link>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="!p-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Current BMI
              </p>
              <p className="text-3xl font-extrabold text-[#0B2545] mt-1">
                {profile?.bmi ?? '—'}
              </p>
              <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669]">
                {profile?.bmiCategory ?? 'Profile incomplete'}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#E8F2FC] text-[#0B2545] flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="!p-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Weight & Height
              </p>
              <p className="text-2xl font-extrabold text-[#0B2545] mt-1">
                {profile ? `${profile.weightKg} kg` : '—'}
              </p>
              <p className="text-xs text-slate-500 mt-1.5">
                {profile ? `${profile.heightCm} cm • ${profile.activityLevel.replace('_', ' ')}` : 'Add metrics in Profile'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="!p-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Allergy Guardrails
              </p>
              <p className="text-2xl font-extrabold text-[#0B2545] mt-1">
                {profile?.allergies.length ?? 0}
              </p>
              <p className="text-xs text-slate-500 mt-1.5 truncate max-w-[160px]">
                {profile?.allergies.length
                  ? profile.allergies.join(', ')
                  : 'No allergies listed'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="!p-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Saved Records
              </p>
              <p className="text-2xl font-extrabold text-[#0B2545] mt-1">
                {scans.length + reports.length}
              </p>
              <p className="text-xs text-slate-500 mt-1.5">
                {scans.length} scans • {reports.length} lab reports
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#E8F2FC] text-[#1D4578] flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent NutriScans */}
        <Card
          title="Recent NutriScan Results"
          subtitle="Packaged food labels analyzed and scored"
          action={
            <Link
              to="/nutriscan"
              className="text-xs font-semibold text-[#059669] hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          {scans.length === 0 ? (
            <EmptyState
              icon={<ScanLine className="w-5 h-5" />}
              title="No food scans yet"
              description="Upload a packaged food nutrition label to extract values and calculate its NutriLens score."
              action={
                <Link
                  to="/nutriscan"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-semibold"
                >
                  Scan First Label
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {scans.map((scan) => (
                <div
                  key={scan.id}
                  className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F8FBFF] border border-[#E6EFF8]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0B2545] truncate">
                      {scan.extracted.productName}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {scan.extracted.calories ?? '—'} kcal • {scan.extracted.protein ?? '—'}g protein •{' '}
                      {scan.confirmed ? 'Confirmed' : 'Pending review'}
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

        {/* Recent Lab Reports */}
        <Card
          title="Recent Laboratory Reports"
          subtitle="Extracted biomarkers and reference ranges"
          action={
            <Link
              to="/reports"
              className="text-xs font-semibold text-[#059669] hover:underline inline-flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          {reports.length === 0 ? (
            <EmptyState
              icon={<FileText className="w-5 h-5" />}
              title="No lab reports uploaded"
              description="Upload a PDF or image lab report to inspect extracted markers and reference ranges."
              action={
                <Link
                  to="/reports"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-semibold"
                >
                  Upload Report
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-xl bg-[#F8FBFF] border border-[#E6EFF8] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#0B2545] truncate">{rep.title}</p>
                    <span className="text-[11px] font-medium text-slate-500 shrink-0">
                      {rep.reportDate}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {rep.markers.slice(0, 3).map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs"
                      >
                        <span className="font-semibold text-[#0B2545]">{m.name}:</span>
                        <span className="text-slate-600">
                          {m.value ?? '—'} {m.unit}
                        </span>
                        <MarkerStatusBadge status={m.status} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recommended Foods */}
      <Card
        title="Personalized Food Recommendations"
        subtitle="Filtered deterministically by your allergies and health goals"
        action={
          <Link
            to="/recommendations"
            className="text-xs font-semibold text-[#059669] hover:underline inline-flex items-center gap-1"
          >
            Explore all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recs.map(({ food, suitabilityScore, reason }) => (
            <div
              key={food.id}
              className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#E6EFF8] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
                    <Salad className="w-3 h-3" />
                    {food.category}
                  </span>
                  <span className="text-xs font-bold text-[#0B2545]">
                    {suitabilityScore}% match
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[#0B2545]">{food.name}</h4>
                <p className="text-xs text-slate-500 mt-1">{reason}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 text-xs text-slate-600 font-medium">
                <span>{food.calories} kcal</span>
                <span>{food.protein}g protein</span>
                <span>{food.fiber}g fiber</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
