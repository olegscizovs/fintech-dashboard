'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { LocalizationConfig } from '../types';
import { padZero } from '../lib/constants';
import enUS from '../translations/en-US.json';
import deDE from '../translations/de-DE.json';
import ruRU from '../translations/ru-RU.json';
import esES from '../translations/es-ES.json';

export const formatCurrency = (value: number, config: LocalizationConfig) => {
  const absVal = Math.abs(value);
  if (absVal >= 1e19) {
    const symbolMap: Record<string, string> = { USD: '$', EUR: '€', GBP: '£' };
    const symbol = symbolMap[config.currency] || config.currency;
    const formatted = absVal.toExponential(2);
    return value < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
  }
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.currency,
  }).format(value);
};

export const formatDate = (date: Date | string, config: LocalizationConfig) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';
  const day = padZero(d.getDate());
  const month = padZero(d.getMonth() + 1);
  const year = d.getFullYear();
  return config.dateFormat === 'DD/MM/YYYY' ? `${day}/${month}/${year}` : `${year}/${month}/${day}`;
};

export const parseDate = (value: string, format: 'DD/MM/YYYY' | 'YYYY/MM/DD'): Date | null => {
  if (!value) return null;
  const parts = value.split(/[./-]/);
  if (parts.length !== 3) return null;
  let day, month, year;
  let dayStr = '';
  let monthStr = '';
  let yearStr = '';
  if (format === 'DD/MM/YYYY') {
    dayStr = parts[0];
    monthStr = parts[1];
    yearStr = parts[2];
    [day, month, year] = parts.map(Number);
  } else {
    yearStr = parts[0];
    monthStr = parts[1];
    dayStr = parts[2];
    [year, month, day] = parts.map(Number);
  }
  if (!yearStr || yearStr.length !== 4) return null;
  if (!monthStr || monthStr.length !== 2) return null;
  if (!dayStr || dayStr.length !== 2) return null;
  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;

  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;

  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return isNaN(date.getTime()) ? null : date;
};

export const maskDate = (val: string, format: 'DD/MM/YYYY' | 'YYYY/MM/DD'): string => {
  const rawParts = val.split('/');
  const maxLengths = format === 'DD/MM/YYYY' ? [2, 2, 4] : [4, 2, 2];
  
  const cleanParts: string[] = [];
  let carry = '';

  for (let i = 0; i < 3; i++) {
    let segment = rawParts[i] !== undefined ? rawParts[i] : '';
    segment = carry + segment;
    carry = '';

    const digits = segment.replace(/\D/g, '');
    const maxLen = maxLengths[i];

    if (digits.length > maxLen) {
      cleanParts.push(digits.substring(0, maxLen));
      carry = digits.substring(maxLen);
    } else {
      cleanParts.push(digits);
    }
  }

  while (cleanParts.length > rawParts.length && cleanParts[cleanParts.length - 1] === '') {
    cleanParts.pop();
  }

  return cleanParts.join('/');
};


const translations: Record<string, Record<string, string>> = {
  'en-US': enUS,
  'de-DE': deDE,
  'ru-RU': ruRU,
  'es-ES': esES,
};

interface LocalizationContextType {
  config: LocalizationConfig;
  setLocale: (locale: 'de-DE' | 'en-US' | 'ru-RU' | 'es-ES') => void;
  setCurrency: (currency: 'EUR' | 'USD' | 'GBP') => void;
  setDateFormat: (format: 'DD/MM/YYYY' | 'YYYY/MM/DD') => void;
  formatCurrency: (value: number) => string;
  formatDate: (date: Date | string) => string;
  parseDate: (value: string) => Date | null;
  maskDate: (value: string) => string;
  t: (key: string) => string;
}

function validateConfig(parsed: any): LocalizationConfig | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const locales = ['en-US', 'de-DE', 'ru-RU', 'es-ES'];
  const currencies = ['USD', 'EUR', 'GBP'];
  const dateFormats = ['DD/MM/YYYY', 'YYYY/MM/DD'];

  if (
    locales.includes(parsed.locale) &&
    currencies.includes(parsed.currency) &&
    dateFormats.includes(parsed.dateFormat)
  ) {
    return {
      locale: parsed.locale,
      currency: parsed.currency,
      dateFormat: parsed.dateFormat,
    };
  }
  return null;
}

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export function LocalizationProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<LocalizationConfig>({ locale: 'en-US', currency: 'USD', dateFormat: 'YYYY/MM/DD' });

  useEffect(() => {
    const saved = localStorage.getItem('fintech-localization');
    if (saved) {
      try {
        const validated = validateConfig(JSON.parse(saved));
        if (validated) setConfig(validated);
      } catch (_) {}
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const langCode = config.locale.split('-')[0];
      document.documentElement.setAttribute('lang', langCode);
    }
  }, [config.locale]);

  const saveConfig = useCallback((newConfig: LocalizationConfig) => {
    setConfig(newConfig);
    localStorage.setItem('fintech-localization', JSON.stringify(newConfig));
  }, []);

  const t = useCallback((key: string) => {
    const lang = config.locale;
    return translations[lang]?.[key] || translations['en-US']?.[key] || key;
  }, [config.locale]);

  const contextValue = useMemo(() => ({
    config,
    setLocale: (locale: 'de-DE' | 'en-US' | 'ru-RU' | 'es-ES') => saveConfig({ ...config, locale }),
    setCurrency: (currency: 'EUR' | 'USD' | 'GBP') => saveConfig({ ...config, currency }),
    setDateFormat: (format: 'DD/MM/YYYY' | 'YYYY/MM/DD') => saveConfig({ ...config, dateFormat: format }),
    formatCurrency: (value: number) => formatCurrency(value, config),
    formatDate: (date: Date | string) => formatDate(date, config),
    parseDate: (value: string) => parseDate(value, config.dateFormat),
    maskDate: (value: string) => maskDate(value, config.dateFormat),
    t
  }), [config, saveConfig, t]);

  return (
    <LocalizationContext.Provider value={contextValue}>
      {children}
    </LocalizationContext.Provider>
  );
}

export function useLocalization() {
  const context = useContext(LocalizationContext);
  if (!context) throw new Error('useLocalization must be used within a LocalizationProvider');
  return context;
}
