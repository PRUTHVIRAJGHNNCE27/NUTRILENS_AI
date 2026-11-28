import { ChatMessageRecord, LabMarkerItem, NutritionValues } from '../types';

/**
 * Deterministic placeholder AI/OCR helper used when the Python FastAPI service
 * is not connected. Never fabricates hidden clinical diagnoses.
 */
export function simulateFoodLabelExtraction(fileName: string): {
  extracted: NutritionValues;
  confidence: number;
  warnings: string[];
} {
  const lower = fileName.toLowerCase();

  if (lower.includes('oat') || lower.includes('cereal') || lower.includes('granola')) {
    return {
      extracted: {
        productName: 'Rolled Oats & Chia Breakfast Pack',
        servingSize: '45g',
        calories: 170,
        protein: 6,
        carbohydrates: 29,
        totalFat: 3.5,
        saturatedFat: 0.5,
        transFat: 0,
        totalSugar: 2,
        addedSugar: 0,
        sodium: 15,
        fiber: 5,
        ingredients: ['Whole Grain Rolled Oats', 'Black Chia Seeds'],
        allergenStatements: ['May contain traces of wheat'],
      },
      confidence: 0.91,
      warnings: [
        'Simulated OCR extraction (Python AI service not connected). Please verify values before confirming.',
      ],
    };
  }

  return {
    extracted: {
      productName: fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') || 'Scanned Packaged Food',
      servingSize: '100g',
      calories: 210,
      protein: 8,
      carbohydrates: 26,
      totalFat: 8,
      saturatedFat: 2.2,
      transFat: 0,
      totalSugar: 6,
      addedSugar: 4,
      sodium: 220,
      fiber: 3.5,
      ingredients: ['Whole Wheat Flour', 'Sunflower Oil', 'Cane Sugar', 'Sea Salt'],
      allergenStatements: ['Contains: Wheat'],
    },
    confidence: 0.86,
    warnings: [
      'Simulated OCR extraction (Python AI service not connected). Review and edit any fields before confirming.',
    ],
  };
}

export function simulateLabReportExtraction(fileName: string): {
  title: string;
  reportDate: string;
  markers: LabMarkerItem[];
  warnings: string[];
} {
  return {
    title: fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') || 'Uploaded Lab Report',
    reportDate: new Date().toISOString().slice(0, 10),
    warnings: [
      'Simulated extraction (Python PyMuPDF/OCR service not connected). Confirm every marker value and unit.',
    ],
    markers: [
      {
        id: `m_${Date.now()}_1`,
        name: 'Hemoglobin',
        value: 14.2,
        unit: 'g/dL',
        referenceRange: '13.5 - 17.5',
        status: 'normal',
        flagged: false,
      },
      {
        id: `m_${Date.now()}_2`,
        name: 'Fasting Blood Glucose',
        value: 92,
        unit: 'mg/dL',
        referenceRange: '70 - 99',
        status: 'normal',
        flagged: false,
      },
      {
        id: `m_${Date.now()}_3`,
        name: 'Vitamin D (25-OH)',
        value: 24,
        unit: 'ng/mL',
        referenceRange: '30 - 100',
        status: 'low',
        flagged: true,
      },
      {
        id: `m_${Date.now()}_4`,
        name: 'Total Cholesterol',
        value: 178,
        unit: 'mg/dL',
        referenceRange: '< 200',
        status: 'normal',
        flagged: false,
      },
    ],
  };
}

export function generateGroundedChatReply(
  question: string,
  userSummary: string
): Omit<ChatMessageRecord, 'id' | 'createdAt'> {
  const q = question.toLowerCase();

  if (q.includes('vitamin d')) {
    return {
      role: 'assistant',
      content:
        'Vitamin D (25-OH) supports bone mineralization, calcium absorption, and immune function. Common food sources include fortified dairy or plant milks, fatty fish like salmon, and egg yolks. Because lab reference ranges vary by laboratory, discuss any flagged result with a qualified clinician before starting supplements.',
      sources: [
        { title: 'Vitamin D Fact Sheet', organization: 'NIH Office of Dietary Supplements' },
        { title: 'FoodData Central', organization: 'USDA' },
      ],
    };
  }

  if (q.includes('sugar') || q.includes('label') || q.includes('sodium')) {
    return {
      role: 'assistant',
      content:
        'When reading packaged food labels, compare Added Sugars and Sodium per serving against Daily Value (%DV) benchmarks: 5% DV or less is considered low, while 20% DV or more is high. Always check the ingredient list and allergen statements alongside the nutrition table.',
      sources: [
        { title: 'How to Understand and Use the Nutrition Facts Label', organization: 'U.S. FDA' },
        { title: 'Healthy Diet Guidelines', organization: 'World Health Organization (WHO)' },
      ],
    };
  }

  if (q.includes('bmi') || q.includes('weight')) {
    return {
      role: 'assistant',
      content:
        'BMI is calculated as weight (kg) divided by height squared (m²). It is a simple population-level screening metric and does not distinguish lean muscle mass from body fat. Combining BMI trends with waist measurements, activity levels, and balanced nutrition gives a fuller picture.',
      sources: [
        { title: 'Body Mass Index (BMI) Screening Guidance', organization: 'WHO / CDC' },
      ],
    };
  }

  return {
    role: 'assistant',
    content: `Based on your current profile (${userSummary}), focusing on whole grains, adequate lean or plant protein, dietary fiber (25–35g/day), and minimizing added sugars is a strong general foundation. Ask me about specific nutrients, food-label fields, or general lab marker definitions!`,
    sources: [
      { title: 'Healthy Diet Fact Sheet', organization: 'World Health Organization (WHO)' },
      { title: 'Nutrition Labeling Guidance', organization: 'FDA / USDA' },
    ],
  };
}
