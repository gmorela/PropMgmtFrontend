import axios from 'axios';
import { Property, Income, IncomeCreate, Expense, ExpenseCreate } from './types';

const API_BASE_URL = 'https://prop-mgmt-backend-362650770213.us-central1.run.app';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const propertyService = {
  getAll: () => api.get<Property[]>('/properties').then(res => res.data),
  getById: (id: number) => api.get<Property>(`/properties/${id}`).then(res => res.data),
};

export const incomeService = {
  getByProperty: (propertyId: number) => api.get<Income[]>(`/income/${propertyId}`).then(res => res.data),
  create: (propertyId: number, data: IncomeCreate) => api.post<string>(`/income/${propertyId}`, data).then(res => res.data),
  update: (incomeId: string, data: Partial<IncomeCreate>) => api.put(`/income/${incomeId}`, data).then(res => res.data),
  delete: (incomeId: string) => api.delete(`/income/${incomeId}`).then(res => res.data),
};

export const expenseService = {
  getByProperty: (propertyId: number) => api.get<Expense[]>(`/expenses/${propertyId}`).then(res => res.data),
  create: (propertyId: number, data: ExpenseCreate) => api.post<string>(`/expenses/${propertyId}`, data).then(res => res.data),
  update: (expenseId: string, data: Partial<ExpenseCreate>) => api.put(`/expenses/${expenseId}`, data).then(res => res.data),
  delete: (expenseId: string) => api.delete(`/expenses/${expenseId}`).then(res => res.data),
};
