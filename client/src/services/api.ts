import axios from 'axios';
import type {
  BmiResult,
  ChatMessage,
  HealthProfile,
  LabReport,
  LabelScan,
  NutritionValues,
  RecommendationItem,
  TrackingEntry,
  User,
} from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nutrilens_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
      localStorage.removeItem('nutrilens_token');
      localStorage.removeItem('nutrilens_user');
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    api.post<{ success: boolean; data: { token: string; user: User } }>('/auth/register', payload),
  login: (payload: { email: string; password: string }) =>
    api.post<{ success: boolean; data: { token: string; user: User } }>('/auth/login', payload),
  me: () => api.get<{ success: boolean; data: User }>('/auth/me'),
};

export const profileApi = {
  get: () => api.get<{ success: boolean; data: HealthProfile | null }>('/profile'),
  update: (payload: Omit<HealthProfile, 'userId' | 'bmi' | 'bmiCategory' | 'updatedAt'>) =>
    api.put<{ success: boolean; data: HealthProfile }>('/profile', payload),
  calculateBmi: (payload: {
    weightKg: number;
    heightCm: number;
    recordEntry?: boolean;
    notes?: string;
  }) => api.post<{ success: boolean; data: BmiResult }>('/health/bmi', payload),
};

export const nutriscanApi = {
  list: () => api.get<{ success: boolean; data: LabelScan[] }>('/nutriscan/scans'),
  getById: (id: string) => api.get<{ success: boolean; data: LabelScan }>(`/nutriscan/scans/${id}`),
  upload: (file: File, onProgress?: (pct: number) => void) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post<{ success: boolean; data: LabelScan }>('/nutriscan/scans', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    });
  },
  confirm: (id: string, payload: NutritionValues) =>
    api.post<{ success: boolean; data: LabelScan }>(`/nutriscan/scans/${id}/confirm`, payload),
  compare: (scanIds: string[]) =>
    api.post<{
      success: boolean;
      data: { winnerId: string; winnerName: string; products: LabelScan[] };
    }>('/nutriscan/compare', { scanIds }),
};

export const reportsApi = {
  list: () => api.get<{ success: boolean; data: LabReport[] }>('/reports'),
  getById: (id: string) => api.get<{ success: boolean; data: LabReport }>(`/reports/${id}`),
  upload: (file: File, onProgress?: (pct: number) => void) => {
    const formData = new FormData();
    formData.append('report', file);
    return api.post<{ success: boolean; data: LabReport }>('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    });
  },
  confirm: (
    id: string,
    payload: Pick<LabReport, 'title' | 'reportDate' | 'markers'>
  ) => api.post<{ success: boolean; data: LabReport }>(`/reports/${id}/confirm`, payload),
};

export const recommendationsApi = {
  generate: (payload?: { dietaryFilter?: string; goalFilter?: string }) =>
    api.post<{
      success: boolean;
      data: {
        appliedAllergies: string[];
        appliedPreferences: string[];
        items: RecommendationItem[];
      };
    }>('/recommendations/generate', payload || {}),
};

export const chatApi = {
  history: () => api.get<{ success: boolean; data: ChatMessage[] }>('/chat'),
  send: (message: string) =>
    api.post<{
      success: boolean;
      data: { userMessage: ChatMessage; assistantMessage: ChatMessage };
    }>('/chat', { message }),
};

export const trackingApi = {
  trends: () =>
    api.get<{
      success: boolean;
      data: {
        weightAndBmiHistory: TrackingEntry[];
        recentScans: LabelScan[];
        recentReports: LabReport[];
      };
    }>('/tracking/trends'),
};

export default api;
