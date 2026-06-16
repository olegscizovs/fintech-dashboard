export interface LocalizationConfig {
  locale: 'de-DE' | 'en-US' | 'ru-RU' | 'es-ES';
  currency: 'EUR' | 'USD' | 'GBP';
  dateFormat: 'DD/MM/YYYY' | 'YYYY/MM/DD';
}

export interface Transaction {
  id: string;
  date: string;
  category: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  userId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Note {
  id: string;
  text: string;
  userId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  transactions?: Transaction[];
  notes?: Note[];
}
