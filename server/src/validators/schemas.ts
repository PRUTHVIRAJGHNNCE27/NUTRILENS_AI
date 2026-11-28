import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const profileSchema = z.object({
  age: z.number().int().min(10, 'Age must be at least 10').max(120),
  heightCm: z.number().min(80, 'Height must be at least 80 cm').max(260),
  weightKg: z.number().min(20, 'Weight must be at least 20 kg').max(350),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
  dietaryPreferences: z.array(
    z.enum([
      'balanced',
      'vegetarian',
      'vegan',
      'high_protein',
      'low_carb',
      'mediterranean',
      'gluten_free',
    ])
  ),
  allergies: z.array(z.string().trim().min(1)),
  goals: z.array(
    z.enum([
      'weight_loss',
      'muscle_gain',
      'maintenance',
      'heart_health',
      'blood_sugar_balance',
      'energy_boost',
    ])
  ),
});

export const bmiSchema = z.object({
  weightKg: z.number().min(20).max(350),
  heightCm: z.number().min(80).max(260),
  recordEntry: z.boolean().optional(),
  notes: z.string().max(200).optional(),
});

export const confirmScanSchema = z.object({
  productName: z.string().trim().min(1),
  servingSize: z.string().nullable(),
  calories: z.number().min(0).nullable(),
  protein: z.number().min(0).nullable(),
  carbohydrates: z.number().min(0).nullable(),
  totalFat: z.number().min(0).nullable(),
  saturatedFat: z.number().min(0).nullable(),
  transFat: z.number().min(0).nullable(),
  totalSugar: z.number().min(0).nullable(),
  addedSugar: z.number().min(0).nullable(),
  sodium: z.number().min(0).nullable(),
  fiber: z.number().min(0).nullable(),
  ingredients: z.array(z.string()),
  allergenStatements: z.array(z.string()),
});

export const compareScansSchema = z.object({
  scanIds: z.array(z.string()).min(2, 'Select at least 2 scans to compare').max(4),
});

export const confirmReportSchema = z.object({
  title: z.string().trim().min(1),
  reportDate: z.string().trim().min(1),
  markers: z.array(
    z.object({
      id: z.string(),
      name: z.string().trim().min(1),
      value: z.number().nullable(),
      unit: z.string(),
      referenceRange: z.string(),
      status: z.enum(['normal', 'low', 'high', 'uncertain']),
      flagged: z.boolean(),
    })
  ),
});

export const recommendationRequestSchema = z.object({
  dietaryFilter: z.string().optional(),
  goalFilter: z.string().optional(),
});

export const chatSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(1500),
});
