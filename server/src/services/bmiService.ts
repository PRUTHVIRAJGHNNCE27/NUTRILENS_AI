export interface BmiResult {
  bmi: number;
  category: string;
  disclaimer: string;
}

export function calculateBmi(weightKg: number, heightCm: number): BmiResult {
  const heightM = heightCm / 100;
  const rawBmi = weightKg / (heightM * heightM);
  const bmi = Math.round(rawBmi * 10) / 10;

  let category = 'Normal weight';
  if (bmi < 18.5) {
    category = 'Underweight';
  } else if (bmi < 25) {
    category = 'Normal weight';
  } else if (bmi < 30) {
    category = 'Overweight';
  } else {
    category = 'Obesity';
  }

  return {
    bmi,
    category,
    disclaimer:
      'BMI is a general screening measure based on height and weight, not a medical diagnosis.',
  };
}
