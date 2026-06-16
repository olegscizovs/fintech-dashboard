import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { LocalizationProvider, useLocalization } from '../hooks/useLocalization';
import { sanitizeString } from '../lib/pdfGenerator';

jest.mock('jspdf', () => {
  return jest.fn().mockImplementation(() => ({
    setFont: jest.fn(),
    setFontSize: jest.fn(),
    text: jest.fn(),
    save: jest.fn(),
  }));
});
jest.mock('jspdf-autotable', () => jest.fn());

function TestLocalizationComponent() {
  const { setLocale, setCurrency, setDateFormat, formatCurrency, formatDate, parseDate, maskDate } = useLocalization();
  
  // Test values computed on-the-fly to verify parsing/masking state
  const testParsedDMY = parseDate('15/06/2026') ? 'DMY-OK' : 'DMY-FAIL';
  const testParsedYMD = parseDate('2026/06/15') ? 'YMD-OK' : 'YMD-FAIL';
  const testMasked = maskDate('15062026');

  return (
    <div>
      <span data-testid="currency">{formatCurrency(1000)}</span>
      <span data-testid="date">{formatDate('2026-06-15T12:00:00.000Z')}</span>
      <span data-testid="parsed-dmy">{testParsedDMY}</span>
      <span data-testid="parsed-ymd">{testParsedYMD}</span>
      <span data-testid="masked">{testMasked}</span>
      
      <button onClick={() => setLocale('de-DE')} data-testid="btn-de">DE</button>
      <button onClick={() => setLocale('en-US')} data-testid="btn-en">EN</button>
      <button onClick={() => setCurrency('EUR')} data-testid="btn-eur">EUR</button>
      <button onClick={() => setCurrency('USD')} data-testid="btn-usd">USD</button>
      <button onClick={() => setDateFormat('DD/MM/YYYY')} data-testid="btn-dmy">DMY</button>
      <button onClick={() => setDateFormat('YYYY/MM/DD')} data-testid="btn-ymd">YMD</button>
    </div>
  );
}

describe('Localization & Formatter Engine', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('should format currency correctly and swap instantly on state mutation', () => {
    render(
      <LocalizationProvider>
        <TestLocalizationComponent />
      </LocalizationProvider>
    );

    expect(screen.getByTestId('currency').textContent).toContain('$1,000.00');

    fireEvent.click(screen.getByTestId('btn-eur'));
    expect(screen.getByTestId('currency').textContent).toContain('€1,000.00');

    fireEvent.click(screen.getByTestId('btn-de'));
    const currencyText = screen.getByTestId('currency').textContent || '';
    const cleanText = currencyText.replace(/\u00a0/g, ' ').replace(/\u202f/g, ' ');
    expect(cleanText).toMatch(/1\.000,00\s*€/);
  });

  test('should format date layout options and toggle correctly', () => {
    render(
      <LocalizationProvider>
        <TestLocalizationComponent />
      </LocalizationProvider>
    );

    expect(screen.getByTestId('date').textContent).toBe('2026/06/15');

    fireEvent.click(screen.getByTestId('btn-dmy'));
    expect(screen.getByTestId('date').textContent).toBe('15/06/2026');
  });

  test('should parse and mask date inputs correctly based on active format', () => {
    render(
      <LocalizationProvider>
        <TestLocalizationComponent />
      </LocalizationProvider>
    );

    // Default format is YYYY/MM/DD
    expect(screen.getByTestId('parsed-ymd').textContent).toBe('YMD-OK');
    expect(screen.getByTestId('parsed-dmy').textContent).toBe('DMY-FAIL');

    // Switch to DD/MM/YYYY
    fireEvent.click(screen.getByTestId('btn-dmy'));
    expect(screen.getByTestId('parsed-dmy').textContent).toBe('DMY-OK');
    expect(screen.getByTestId('parsed-ymd').textContent).toBe('YMD-FAIL');

    // Check input masking format output
    expect(screen.getByTestId('masked').textContent).toBe('15/06/2026');
  });

  test('Input Isolation: should sanitize string inputs to block injection attacks', () => {
    const maliciousInput = '<script>alert("hack")</script>';
    const sanitized = sanitizeString(maliciousInput);
    expect(sanitized).not.toContain('<script>');
    expect(sanitized).toBe('scriptalert(hack)/script');
  });
});
