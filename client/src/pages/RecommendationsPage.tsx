import React, { useEffect, useState } from 'react';
import { Filter, Salad, ShieldCheck, Sparkles } from 'lucide-react';
import { recommendationsApi } from '../services/api';
import type { RecommendationItem } from '../types';
import { Card } from '../components/ui/Card';
import {
  EmptyState,
  FeedbackBanner,
  LoadingState,
} from '../components/ui/FeedbackBanner';

const DIETARY_FILTERS = [
  { value: '', label: 'All Profile Preferences' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'high_protein', label: 'High Protein' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'low_carb', label: 'Low Carb' },
  { value: 'mediterranean', label: 'Mediterranean' },
  { value: 'gluten_free', label: 'Gluten Free' },
];

export const RecommendationsPage: React.FC = () => {
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [dietaryFilter, setDietaryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecs = async (filterVal: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await recommendationsApi.generate({
        dietaryFilter: filterVal || undefined,
      });
      setItems(res.data.data.items);
      setAllergies(res.data.data.appliedAllergies);
    } catch {
      setError('Could not load food recommendations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecs('');
  }, []);

  const handleFilterChange = (val: string) => {
    setDietaryFilter(val);
    fetchRecs(val);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2545]">Food Recommendations</h1>
          <p className="text-sm text-slate-500 mt-1">
            Deterministic, allergy-safe meal suggestions ranked by your health profile.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={dietaryFilter}
            onChange={(e) => handleFilterChange(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-[#0B2545] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
          >
            {DIETARY_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {allergies.length > 0 && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-xs font-medium text-[#059669]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            Active allergy exclusions applied:{' '}
            <strong className="uppercase">{allergies.join(', ')}</strong> — conflicting foods are automatically hidden.
          </span>
        </div>
      )}

      {error && <FeedbackBanner variant="error" message={error} onDismiss={() => setError(null)} />}

      {loading ? (
        <LoadingState label="Computing allergy-safe recommendations..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Salad className="w-5 h-5" />}
          title="No matching foods found"
          description="Try selecting a broader dietary preference filter or updating your Health Profile."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(({ food, suitabilityScore, reason, aiExplanation }) => (
            <Card key={food.id} className="flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E8F2FC] text-[#0B2545]">
                    {food.category}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
                    {suitabilityScore}% Fit
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0B2545]">{food.name}</h3>
                  <p className="text-xs font-medium text-[#059669] mt-1">{reason}</p>
                </div>

                <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-[#F4F8FC] text-center">
                  <div>
                    <p className="text-[10px] text-slate-500">Calories</p>
                    <p className="text-xs font-bold text-[#0B2545]">{food.calories}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Protein</p>
                    <p className="text-xs font-bold text-[#0B2545]">{food.protein}g</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Carbs</p>
                    <p className="text-xs font-bold text-[#0B2545]">{food.carbs}g</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Fiber</p>
                    <p className="text-xs font-bold text-[#0B2545]">{food.fiber}g</p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8FBFF] border border-[#E6EFF8] text-xs text-slate-600 leading-relaxed flex gap-2">
                  <Sparkles className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span>{aiExplanation}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-slate-100">
                {food.tags.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                  >
                    {t.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
