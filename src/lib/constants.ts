export const DEMO_USER = {
  email: 'user@fintech.com',
  name: 'Demo User',
};

export const DEFAULT_USER_ID = 'default-user';

/** Zero-pads a number to at least 2 digits. */
export const padZero = (n: number): string => String(n).padStart(2, '0');
