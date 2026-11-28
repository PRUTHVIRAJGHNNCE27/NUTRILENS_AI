import React, { useEffect, useState } from 'react';
import { Calculator, Check, Plus, Save, Scale, ShieldAlert, X } from 'lucide-react';
import { profileApi } from '../services/api';
import type {
  ActivityLevel,
  BmiResult,
  DietaryPreference,
  HealthGoal,
} from '../types';
import { Card } from '../components/ui/Card';
import { FeedbackBanner, LoadingState } from '../components/ui/FeedbackBanner';

const DIET_OPTIONS: { value: DietaryPreference; label: string }[] = [
  { value: 'balanced', label: 'Balanced' },
  { value: 'high_protein', label: 'High Protein' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'low_carb', label: 'Low Carb' },
  { value: 'mediterranean', label: 'Mediterranean' },
  { value: 'gluten_free', label: 'Gluten Free' },
];

const GOAL_OPTIONS: { value: HealthGoal; label: string }[] = [
  { value: 'weight_loss', label: 'Weight Loss' },
  { value: 'muscle_gain', label: 'Muscle Gain' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'heart_health', label: 'Heart Health' },
  { value: 'blood_sugar_balance', label: 'Blood Sugar Balance' },
  { value: 'energy_boost', label: 'Energy Boost' },
];

const ALLERGY_SUGGESTIONS = ['peanuts', 'milk', 'soy', 'tree nuts', 'gluten', 'fish', 'eggs'];

export const ProfilePage: React.FC = () => {
  const [age, setAge] = useState(24);
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(68);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [dietaryPreferences, setDietaryPreferences] = useState<DietaryPreference[]>(['balanced']);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [allergyInput, setAllergyInput] = useState('');
  const [goals, setGoals] = useState<HealthGoal[]>(['maintenance']);

  const [bmiResult, setBmiResult] = useState<BmiResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [message, setMessage] = useState<{ variant: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    profileApi
      .get()
      .then((res) => {
        const p = res.data.data;
        if (p) {
          setAge(p.age);
          setHeightCm(p.heightCm);
          setWeightKg(p.weightKg);
          setActivityLevel(p.activityLevel);
          setDietaryPreferences(p.dietaryPreferences);
          setAllergies(p.allergies);
          setGoals(p.goals);
          if (p.bmi !== null && p.bmiCategory) {
            setBmiResult({
              bmi: p.bmi,
              category: p.bmiCategory,
              disclaimer:
                'BMI is a general screening measure based on height and weight, not a medical diagnosis.',
            });
          }
        }
      })
      .catch(() => {
        setMessage({ variant: 'error', text: 'Failed to load health profile.' });
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleDiet = (val: DietaryPreference) => {
    setDietaryPreferences((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const toggleGoal = (val: HealthGoal) => {
    setGoals((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const addAllergy = (val: string) => {
    const cleaned = val.trim().toLowerCase();
    if (cleaned && !allergies.includes(cleaned)) {
      setAllergies((prev) => [...prev, cleaned]);
    }
    setAllergyInput('');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const res = await profileApi.update({
        age,
        heightCm,
        weightKg,
        activityLevel,
        dietaryPreferences: dietaryPreferences.length ? dietaryPreferences : ['balanced'],
        allergies,
        goals: goals.length ? goals : ['maintenance'],
      });
      const updated = res.data.data;
      if (updated.bmi !== null && updated.bmiCategory) {
        setBmiResult({
          bmi: updated.bmi,
          category: updated.bmiCategory,
          disclaimer:
            'BMI is a general screening measure based on height and weight, not a medical diagnosis.',
        });
      }
      setMessage({ variant: 'success', text: 'Health profile and BMI updated successfully.' });
    } catch {
      setMessage({ variant: 'error', text: 'Could not save profile. Check your inputs.' });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickBmi = async (recordEntry: boolean) => {
    setCalculating(true);
    setMessage(null);
    try {
      const res = await profileApi.calculateBmi({
        weightKg,
        heightCm,
        recordEntry,
      });
      setBmiResult(res.data.data);
      if (recordEntry) {
        setMessage({
          variant: 'success',
          text: `BMI (${res.data.data.bmi}) calculated and logged to your tracking history.`,
        });
      }
    } catch {
      setMessage({ variant: 'error', text: 'Please enter valid height (80-260 cm) and weight (20-350 kg).' });
    } finally {
      setCalculating(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading your health profile..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B2545]">Health Profile & BMI</h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure your body metrics, dietary preferences, allergies, and wellness goals.
        </p>
      </div>

      {message && (
        <FeedbackBanner
          variant={message.variant}
          message={message.text}
          onDismiss={() => setMessage(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="lg:col-span-2 space-y-6">
          <Card title="Body Metrics & Activity" subtitle="Used for BMI and personalized nutrition guidance">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B2545] mb-1.5">
                  Age (years)
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 focus:border-[#10B981]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B2545] mb-1.5">
                  Activity Level
                </label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 focus:border-[#10B981]"
                >
                  <option value="sedentary">Sedentary (desk job, little exercise)</option>
                  <option value="light">Light (1–2 days/week)</option>
                  <option value="moderate">Moderate (3–4 days/week)</option>
                  <option value="active">Active (5–6 days/week)</option>
                  <option value="very_active">Very Active (daily intense training)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B2545] mb-1.5">
                  Height (cm)
                </label>
                <input
                  type="number"
                  min={80}
                  max={260}
                  step="0.5"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 focus:border-[#10B981]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B2545] mb-1.5">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  min={20}
                  max={350}
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 focus:border-[#10B981]"
                  required
                />
              </div>
            </div>
          </Card>

          <Card title="Dietary Preferences & Goals" subtitle="Guides deterministic food recommendations">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-[#0B2545] mb-2.5">
                  Dietary Preferences
                </p>
                <div className="flex flex-wrap gap-2">
                  {DIET_OPTIONS.map((opt) => {
                    const active = dietaryPreferences.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => toggleDiet(opt.value)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0B2545] text-white border-[#0B2545]'
                            : 'bg-[#F8FBFF] text-slate-600 border-slate-200 hover:border-[#0B2545]/40'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-[#10B981]" />}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#0B2545] mb-2.5">
                  Health & Fitness Goals
                </p>
                <div className="flex flex-wrap gap-2">
                  {GOAL_OPTIONS.map((opt) => {
                    const active = goals.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => toggleGoal(opt.value)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#10B981] text-white border-[#10B981]'
                            : 'bg-[#F8FBFF] text-slate-600 border-slate-200 hover:border-[#10B981]/50'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#0B2545] mb-2">
                  Known Food Allergies (strictly excluded from recommendations)
                </p>
                <div className="flex gap-2 mb-2.5">
                  <input
                    type="text"
                    value={allergyInput}
                    onChange={(e) => setAllergyInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addAllergy(allergyInput);
                      }
                    }}
                    placeholder="Type an allergy (e.g. peanuts, shellfish)"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 focus:border-[#10B981]"
                  />
                  <button
                    type="button"
                    onClick={() => addAllergy(allergyInput)}
                    className="px-4 py-2 rounded-xl bg-[#E8F2FC] text-[#0B2545] text-xs font-semibold hover:bg-[#D1E5F9] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>

                {allergies.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {allergies.map((a) => (
                      <span
                        key={a}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        {a}
                        <button
                          type="button"
                          onClick={() => setAllergies((prev) => prev.filter((item) => item !== a))}
                          className="hover:text-rose-950 cursor-pointer"
                          aria-label={`Remove ${a}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 mr-1">Quick add:</span>
                  {ALLERGY_SUGGESTIONS.filter((s) => !allergies.includes(s)).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => addAllergy(s)}
                      className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B2545] hover:bg-[#13315C] text-white text-sm font-semibold disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving Profile...' : 'Save Health Profile'}
            </button>
          </div>
        </form>

        {/* BMI Calculator Card */}
        <div className="space-y-6">
          <Card title="BMI Calculator" subtitle="Instant screening result">
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-[#F4F8FC] border border-[#DCE9F7] text-center">
                <div className="w-11 h-11 rounded-2xl bg-[#0B2545] text-white flex items-center justify-center mx-auto mb-3">
                  <Scale className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Body Mass Index
                </p>
                <p className="text-4xl font-extrabold text-[#0B2545] mt-1">
                  {bmiResult ? bmiResult.bmi : '—'}
                </p>
                <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
                  {bmiResult ? bmiResult.category : 'Not calculated yet'}
                </span>
              </div>

              {/* Scale Bar */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-4 gap-1 h-2 rounded-full overflow-hidden">
                  <div className="bg-sky-400" title="Underweight < 18.5" />
                  <div className="bg-emerald-500" title="Normal 18.5 - 24.9" />
                  <div className="bg-amber-400" title="Overweight 25 - 29.9" />
                  <div className="bg-rose-500" title="Obesity >= 30" />
                </div>
                <div className="flex justify-between text-[10px] font-medium text-slate-400">
                  <span>&lt;18.5</span>
                  <span>18.5–24.9</span>
                  <span>25–29.9</span>
                  <span>30+</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  disabled={calculating}
                  onClick={() => handleQuickBmi(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E8F2FC] hover:bg-[#D1E5F9] text-[#0B2545] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Calculator className="w-4 h-4" />
                  Recalculate BMI
                </button>
                <button
                  type="button"
                  disabled={calculating}
                  onClick={() => handleQuickBmi(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Calculate & Log Check-in
                </button>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {bmiResult?.disclaimer ||
                  'BMI = weight (kg) / height (m)². It is a screening measure, not a medical diagnosis.'}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
