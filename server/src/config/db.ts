import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { DatabaseSchema } from '../types';

const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createSeedDatabase(): DatabaseSchema {
  const demoUserId = 'usr_demo_001';
  const passwordHash = bcrypt.hashSync('Demo@1234', 10);

  return {
    users: [
      {
        id: demoUserId,
        name: 'Aarav Sharma',
        email: 'demo@nutrilens.ai',
        passwordHash,
        createdAt: '2026-10-01T09:00:00.000Z',
      },
    ],
    profiles: [
      {
        userId: demoUserId,
        age: 22,
        heightCm: 175,
        weightKg: 71.5,
        activityLevel: 'moderate',
        dietaryPreferences: ['balanced', 'high_protein'],
        allergies: ['peanuts'],
        goals: ['muscle_gain', 'energy_boost'],
        bmi: 23.3,
        bmiCategory: 'Normal weight',
        updatedAt: '2026-11-25T10:30:00.000Z',
      },
    ],
    scans: [
      {
        id: 'scan_demo_001',
        userId: demoUserId,
        fileName: 'greek-yogurt-label.jpg',
        extracted: {
          productName: 'Greek Strained Plain Yogurt',
          servingSize: '150g',
          calories: 95,
          protein: 15,
          carbohydrates: 5.5,
          totalFat: 0.4,
          saturatedFat: 0.2,
          transFat: 0,
          totalSugar: 4.8,
          addedSugar: 0,
          sodium: 55,
          fiber: 0,
          ingredients: ['Pasteurized Skim Milk', 'Live Active Yogurt Cultures'],
          allergenStatements: ['Contains: Milk'],
        },
        confidence: 0.94,
        warnings: [],
        confirmed: true,
        scoreBreakdown: {
          score: 91,
          grade: 'A',
          summary: 'High protein, zero added sugar, and very low saturated fat and sodium.',
          positives: ['15g protein per serving', '0g added sugar', 'Low sodium (55mg)'],
          concerns: ['Contains milk allergen'],
        },
        createdAt: '2026-11-20T14:15:00.000Z',
        updatedAt: '2026-11-20T14:16:00.000Z',
      },
      {
        id: 'scan_demo_002',
        userId: demoUserId,
        fileName: 'crunchy-granola-bar.jpg',
        extracted: {
          productName: 'Honey Oat Crunchy Granola Bar',
          servingSize: '42g',
          calories: 190,
          protein: 3.5,
          carbohydrates: 29,
          totalFat: 7,
          saturatedFat: 1.5,
          transFat: 0,
          totalSugar: 12,
          addedSugar: 11,
          sodium: 160,
          fiber: 2,
          ingredients: ['Whole Grain Oats', 'Sugar', 'Canola Oil', 'Honey', 'Salt', 'Soy Lecithin'],
          allergenStatements: ['Contains: Soy', 'May contain traces of tree nuts'],
        },
        confidence: 0.88,
        warnings: ['Added sugar is relatively high per 42g serving.'],
        confirmed: true,
        scoreBreakdown: {
          score: 54,
          grade: 'C',
          summary: 'Moderate calories with whole oats, but high added sugar relative to protein and fiber.',
          positives: ['Zero trans fat', '2g dietary fiber'],
          concerns: ['11g added sugar per serving', 'Low protein (3.5g)'],
        },
        createdAt: '2026-11-24T11:20:00.000Z',
        updatedAt: '2026-11-24T11:22:00.000Z',
      },
    ],
    reports: [
      {
        id: 'rep_demo_001',
        userId: demoUserId,
        title: 'Comprehensive Metabolic & Vitamin Panel',
        fileName: 'annual-lab-panel-nov2026.pdf',
        fileType: 'application/pdf',
        reportDate: '2026-11-12',
        confirmed: true,
        warnings: ['Vitamin D (25-OH) is below the standard reference range.'],
        markers: [
          {
            id: 'm_1',
            name: 'Hemoglobin',
            value: 14.8,
            unit: 'g/dL',
            referenceRange: '13.5 - 17.5',
            status: 'normal',
            flagged: false,
          },
          {
            id: 'm_2',
            name: 'Fasting Glucose',
            value: 89,
            unit: 'mg/dL',
            referenceRange: '70 - 99',
            status: 'normal',
            flagged: false,
          },
          {
            id: 'm_3',
            name: 'Vitamin D (25-OH)',
            value: 21,
            unit: 'ng/mL',
            referenceRange: '30 - 100',
            status: 'low',
            flagged: true,
          },
          {
            id: 'm_4',
            name: 'LDL Cholesterol',
            value: 96,
            unit: 'mg/dL',
            referenceRange: '< 100',
            status: 'normal',
            flagged: false,
          },
          {
            id: 'm_5',
            name: 'Vitamin B12',
            value: 460,
            unit: 'pg/mL',
            referenceRange: '200 - 900',
            status: 'normal',
            flagged: false,
          },
        ],
        createdAt: '2026-11-12T16:40:00.000Z',
        updatedAt: '2026-11-12T16:45:00.000Z',
      },
    ],
    tracking: [
      {
        id: 'trk_1',
        userId: demoUserId,
        date: '2026-09-15',
        weightKg: 74.2,
        bmi: 24.2,
        bmiCategory: 'Normal weight',
        notes: 'Baseline check-in',
      },
      {
        id: 'trk_2',
        userId: demoUserId,
        date: '2026-10-01',
        weightKg: 73.4,
        bmi: 24.0,
        bmiCategory: 'Normal weight',
        notes: 'Started higher protein breakfasts',
      },
      {
        id: 'trk_3',
        userId: demoUserId,
        date: '2026-10-18',
        weightKg: 72.8,
        bmi: 23.8,
        bmiCategory: 'Normal weight',
        notes: 'Consistent 4x/week workouts',
      },
      {
        id: 'trk_4',
        userId: demoUserId,
        date: '2026-11-05',
        weightKg: 72.0,
        bmi: 23.5,
        bmiCategory: 'Normal weight',
        notes: 'Switched snacks to Greek yogurt & fruit',
      },
      {
        id: 'trk_5',
        userId: demoUserId,
        date: '2026-11-25',
        weightKg: 71.5,
        bmi: 23.3,
        bmiCategory: 'Normal weight',
        notes: 'Feeling steady energy',
      },
    ],
    chats: [
      {
        id: 'chat_demo_001',
        userId: demoUserId,
        updatedAt: '2026-11-25T11:00:00.000Z',
        messages: [
          {
            id: 'msg_1',
            role: 'assistant',
            content:
              'Hello Aarav! I am your NutriLens AI assistant. Ask me about nutrition labels, general lab marker definitions, or balanced meal ideas tailored to your profile.',
            sources: [
              {
                title: 'Dietary Guidelines & Nutrition Labeling',
                organization: 'FDA / USDA FoodData Central',
              },
            ],
            createdAt: '2026-11-25T11:00:00.000Z',
          },
        ],
      },
    ],
  };
}

export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw) as DatabaseSchema;
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
