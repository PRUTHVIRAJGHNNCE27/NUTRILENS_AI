import {
  DietaryPreference,
  FoodCatalogItem,
  HealthGoal,
  HealthProfileRecord,
  RecommendationItem,
} from '../types';

const FOOD_CATALOG: FoodCatalogItem[] = [
  {
    id: 'food_01',
    name: 'Greek Yogurt & Chia Berry Bowl',
    category: 'Breakfast / Snack',
    calories: 240,
    protein: 20,
    carbs: 22,
    fat: 7,
    fiber: 6,
    sugar: 9,
    sodium: 65,
    tags: ['balanced', 'vegetarian', 'high_protein', 'gluten_free'],
    allergens: ['milk', 'dairy'],
    benefits: ['High protein satiety', 'Probiotics & omega-3 fiber'],
    goalAlignment: ['muscle_gain', 'weight_loss', 'blood_sugar_balance'],
  },
  {
    id: 'food_02',
    name: 'Grilled Quinoa & Chickpea Mediterranean Salad',
    category: 'Lunch / Dinner',
    calories: 380,
    protein: 16,
    carbs: 48,
    fat: 13,
    fiber: 11,
    sugar: 5,
    sodium: 290,
    tags: ['balanced', 'vegetarian', 'vegan', 'mediterranean', 'gluten_free'],
    allergens: [],
    benefits: ['Plant-based complete amino acids', 'Heart-healthy olive oil & fiber'],
    goalAlignment: ['heart_health', 'weight_loss', 'energy_boost', 'maintenance'],
  },
  {
    id: 'food_03',
    name: 'Roasted Salmon with Steamed Broccoli & Sweet Potato',
    category: 'Dinner',
    calories: 460,
    protein: 36,
    carbs: 34,
    fat: 18,
    fiber: 6,
    sugar: 6,
    sodium: 240,
    tags: ['balanced', 'high_protein', 'mediterranean', 'gluten_free'],
    allergens: ['fish'],
    benefits: ['Rich in Omega-3 EPA/DHA & Vitamin D', 'Supports lean muscle recovery'],
    goalAlignment: ['muscle_gain', 'heart_health', 'energy_boost'],
  },
  {
    id: 'food_04',
    name: 'Tofu & Edamame Sesame Stir-Fry',
    category: 'Lunch / Dinner',
    calories: 350,
    protein: 24,
    carbs: 28,
    fat: 14,
    fiber: 7,
    sugar: 4,
    sodium: 380,
    tags: ['vegan', 'vegetarian', 'high_protein', 'low_carb'],
    allergens: ['soy', 'sesame'],
    benefits: ['High plant protein', 'Low net carbohydrates'],
    goalAlignment: ['muscle_gain', 'weight_loss', 'blood_sugar_balance'],
  },
  {
    id: 'food_05',
    name: 'Steel-Cut Oats with Flaxseed & Sliced Apple',
    category: 'Breakfast',
    calories: 310,
    protein: 10,
    carbs: 52,
    fat: 7,
    fiber: 9,
    sugar: 10,
    sodium: 45,
    tags: ['balanced', 'vegetarian', 'vegan', 'mediterranean'],
    allergens: [],
    benefits: ['Beta-glucan soluble fiber for cholesterol', 'Steady morning energy'],
    goalAlignment: ['heart_health', 'energy_boost', 'blood_sugar_balance'],
  },
  {
    id: 'food_06',
    name: 'Herb-Grilled Chicken Breast & Avocado Greens',
    category: 'Lunch / Dinner',
    calories: 390,
    protein: 42,
    carbs: 11,
    fat: 19,
    fiber: 6,
    sugar: 2,
    sodium: 310,
    tags: ['balanced', 'high_protein', 'low_carb', 'gluten_free'],
    allergens: [],
    benefits: ['Very high lean protein', 'Low glycemic load'],
    goalAlignment: ['muscle_gain', 'weight_loss', 'blood_sugar_balance'],
  },
  {
    id: 'food_07',
    name: 'Lentil & Spinach Turmeric Soup',
    category: 'Lunch / Dinner',
    calories: 280,
    protein: 17,
    carbs: 42,
    fat: 4,
    fiber: 12,
    sugar: 4,
    sodium: 320,
    tags: ['balanced', 'vegetarian', 'vegan', 'gluten_free', 'mediterranean'],
    allergens: [],
    benefits: ['Iron & folate rich', 'High fiber and low saturated fat'],
    goalAlignment: ['heart_health', 'weight_loss', 'maintenance', 'energy_boost'],
  },
  {
    id: 'food_08',
    name: 'Almond Butter & Banana Whole-Grain Toast',
    category: 'Breakfast / Pre-Workout',
    calories: 330,
    protein: 11,
    carbs: 42,
    fat: 14,
    fiber: 7,
    sugar: 11,
    sodium: 150,
    tags: ['balanced', 'vegetarian', 'vegan'],
    allergens: ['tree nuts', 'gluten'],
    benefits: ['Potassium & sustained carbohydrates', 'Healthy monounsaturated fats'],
    goalAlignment: ['energy_boost', 'muscle_gain', 'maintenance'],
  },
];

export function generateDeterministicRecommendations(
  profile: HealthProfileRecord | null,
  dietaryFilter?: string,
  goalFilter?: string
): RecommendationItem[] {
  const allergies = (profile?.allergies || []).map((a) => a.toLowerCase().trim());
  const activePrefs: DietaryPreference[] = dietaryFilter
    ? [dietaryFilter as DietaryPreference]
    : profile?.dietaryPreferences || ['balanced'];
  const activeGoals: HealthGoal[] = goalFilter
    ? [goalFilter as HealthGoal]
    : profile?.goals || ['maintenance'];

  // Step 1: Deterministic allergy exclusion
  const allergySafe = FOOD_CATALOG.filter((item) => {
    return !item.allergens.some((allergen) =>
      allergies.some(
        (userAllergy) =>
          allergen.toLowerCase().includes(userAllergy) ||
          userAllergy.includes(allergen.toLowerCase())
      )
    );
  });

  // Step 2: Dietary preference filter (if specific filter chosen, enforce strictly; otherwise score higher)
  const prefFiltered = dietaryFilter
    ? allergySafe.filter((item) => item.tags.includes(dietaryFilter as DietaryPreference))
    : allergySafe;

  // Step 3 & 4: Score & rank deterministically
  const scored: RecommendationItem[] = prefFiltered.map((food) => {
    let score = 68;
    const reasons: string[] = [];

    const matchedPrefs = food.tags.filter((t) => activePrefs.includes(t));
    if (matchedPrefs.length > 0) {
      score += Math.min(14, matchedPrefs.length * 7);
      reasons.push(`Matches ${matchedPrefs.join(', ').replace(/_/g, ' ')} preference`);
    }

    const matchedGoals = food.goalAlignment.filter((g) => activeGoals.includes(g));
    if (matchedGoals.length > 0) {
      score += Math.min(14, matchedGoals.length * 7);
      reasons.push(`Supports ${matchedGoals.join(', ').replace(/_/g, ' ')}`);
    }

    if (food.fiber >= 6) {
      score += 4;
    }

    const finalScore = Math.min(99, score);
    const reasonText =
      reasons.length > 0
        ? reasons.join(' • ')
        : 'Balanced macro and micronutrient profile.';

    const aiExplanation = `${food.name} provides ${food.protein}g protein, ${food.fiber}g fiber, and ${food.calories} kcal. ${food.benefits.join('. ')}.`;

    return {
      food,
      suitabilityScore: finalScore,
      reason: reasonText,
      aiExplanation,
    };
  });

  return scored.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
}
