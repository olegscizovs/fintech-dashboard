import fs from 'fs';
import path from 'path';
import { Transaction } from '@/types';

const DB_PATH = process.env.NODE_ENV === 'test'
  ? path.join(process.cwd(), 'src/lib/transactions-db-test.json')
  : path.join(process.cwd(), 'src/lib/transactions-db.json');

export function readLocalDB(): Transaction[] {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch (_) {
    return [];
  }
}

export function writeLocalDB(data: Transaction[]) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to write to local DB:", err);
  }
}
