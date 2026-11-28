import { NutritionScoreBreakdown, NutritionValues } from '../types';

export function calculateNutritionScore(
  values: NutritionValues,
  userAllergies: string[] = []
): NutritionScoreBreakdown {
  let score = 72;
  const positives: string[] = [];
  const concerns: string[] = [];

  if (values.protein !== null) {
    if (values.protein >= 10) {
      score += 12;
      positives.push(`Strong protein content (${values.protein}g)`);
    } else if (values.protein >= 5) {
      score += 6;
      positives.push(`Moderate protein (${values.protein}g)`);
    }
  }

  if (values.fiber !== null) {
    if (values.fiber >= 4) {
      score += 10;
      positives.push(`High dietary fiber (${values.fiber}g)`);
    } else if (values.fiber >= 2) {
      score += 4;
      positives.push(`Contains dietary fiber (${values.fiber}g)`);
    }
  }

  const sugarToCheck = values.addedSugar !== null ? values.addedSugar : values.totalSugar;
  if (sugarToCheck !== null) {
    if (sugarToCheck === 0) {
      score += 8;
      positives.push(values.addedSugar !== null ? '0g added sugar' : '0g total sugar');
    } else if (sugarToCheck > 15) {
      score -= 18;
      concerns.push(`High sugar (${sugarToCheck}g)`);
    } else if (sugarToCheck > 8) {
      score -= 10;
      concerns.push(`Moderate-high sugar (${sugarToCheck}g)`);
    }
  }

  if (values.saturatedFat !== null) {
    if (values.saturatedFat <= 1) {
      score += 5;
      positives.push(`Low saturated fat (${values.saturatedFat}g)`);
    } else if (values.saturatedFat >= 5) {
      score -= 12;
      concerns.push(`High saturated fat (${values.saturatedFat}g)`);
    }
  }

  if (values.transFat !== null) {
    if (values.transFat > 0) {
      score -= 20;
      concerns.push(`Contains trans fat (${values.transFat}g)`);
    } else {
      positives.push('Zero trans fat');
    }
  }

  if (values.sodium !== null) {
    if (values.sodium <= 120) {
      score += 5;
      positives.push(`Low sodium (${values.sodium}mg)`);
    } else if (values.sodium >= 450) {
      score -= 14;
      concerns.push(`High sodium (${values.sodium}mg)`);
    } else if (values.sodium >= 250) {
      score -= 6;
      concerns.push(`Moderate sodium (${values.sodium}mg)`);
    }
  }

  // Check user allergies against allergen statements & ingredients
  const lowerAllergies = userAllergies.map((a) => a.toLowerCase().trim()).filter(Boolean);
  const combinedText = [
    ...values.allergenStatements,
    ...values.ingredients,
  ]
    .join(' ')
    .toLowerCase();

  for (const allergy of lowerAllergies) {
    if (combinedText.includes(allergy)) {
      score -= 15;
      concerns.push(`Allergen alert: matches your "${allergy}" sensitivity`);
    }
  }

  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  let grade: NutritionScoreBreakdown['grade'] = 'C';
  if (clamped >= 85) grade = 'A';
  else if (clamped >= 70) grade = 'B';
  else if (clamped >= 55) grade = 'C';
  else if (clamped >= 40) grade = 'D';
  else grade = 'E';

  const summary =
    positives.length > 0 && concerns.length === 0
      ? 'Well-balanced nutritional profile with minimal sugar, sodium, and saturated fat.'
      : concerns.length > 0
      ? `Scored ${clamped}/100 (Grade ${grade}). Watch out for ${concerns[0].toLowerCase()}.`
      : `Scored ${clamped}/100 (Grade ${grade}) based on available label fields.`;

  return { score: clamped, grade, summary, positives, concerns };
}
