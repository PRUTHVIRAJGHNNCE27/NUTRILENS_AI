export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type DietaryPreference =
  | 'balanced'
  | 'vegetarian'
  | 'vegan'
  | 'high_protein'
  | 'low_carb'
  | 'mediterranean'
  | 'gluten_free';

export type HealthGoal =
  | 'weight_loss'
  | 'muscle_gain'
  | 'maintenance'
  | 'heart_health'
  | 'blood_sugar_balance'
  | 'energy_boost';

export interface HealthProfileRecord {
  userId: string;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  dietaryPreferences: DietaryPreference[];
  allergies: string[];
  goals: HealthGoal[];
  bmi: number | null;
  bmiCategory: string | null;
  updatedAt: string;
}

export interface NutritionValues {
  productName: string;
  servingSize: string | null;
  calories: number | null;
  protein: number | null;
  carbohydrates: number | null;
  totalFat: number | null;
  saturatedFat: number | null;
  transFat: number | null;
  totalSugar: number | null;
  addedSugar: number | null;
  sodium: number | null;
  fiber: number | null;
  ingredients: string[];
  allergenStatements: string[];
}

export interface NutritionScoreBreakdown {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'E';
  summary: string;
  positives: string[];
  concerns: string[];
}

export interface LabelScanRecord {
  id: string;
  userId: string;
  fileName: string;
  imageUrl?: string;
  extracted: NutritionValues;
  confidence: number;
  warnings: string[];
  confirmed: boolean;
  scoreBreakdown: NutritionScoreBreakdown;
  createdAt: string;
  updatedAt: string;
}

export interface LabMarkerItem {
  id: string;
  name: string;
  value: number | null;
  unit: string;
  referenceRange: string;
  status: 'normal' | 'low' | 'high' | 'uncertain';
  flagged: boolean;
}

export interface LabReportRecord {
  id: string;
  userId: string;
  title: string;
  fileName: string;
  fileType: string;
  reportDate: string;
  confirmed: boolean;
  warnings: string[];
  markers: LabMarkerItem[];
  createdAt: string;
  updatedAt: string;
}

export interface FoodCatalogItem {
  id: string;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  tags: DietaryPreference[];
  allergens: string[];
  benefits: string[];
  goalAlignment: HealthGoal[];
}

export interface RecommendationItem {
  food: FoodCatalogItem;
  suitabilityScore: number;
  reason: string;
  aiExplanation: string;
}

export interface TrackingEntryRecord {
  id: string;
  userId: string;
  date: string;
  weightKg: number;
  bmi: number;
  bmiCategory: string;
  notes?: string;
}

export interface ChatMessageRecord {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: { title: string; organization: string; url?: string }[];
  createdAt: string;
}

export interface ChatSessionRecord {
  id: string;
  userId: string;
  messages: ChatMessageRecord[];
  updatedAt: string;
}

export interface DatabaseSchema {
  users: UserRecord[];
  profiles: HealthProfileRecord[];
  scans: LabelScanRecord[];
  reports: LabReportRecord[];
  tracking: TrackingEntryRecord[];
  chats: ChatSessionRecord[];
}
