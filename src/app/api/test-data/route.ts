import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { readLocalDB, writeLocalDB } from '@/lib/local-db';
import { DEMO_USER, DEFAULT_USER_ID } from '@/lib/constants';

export async function POST() {
  try {
    const currentYear = new Date().getFullYear();
    const years = [currentYear - 2, currentYear - 1, currentYear];
    interface GeneratedTx { category: string; amount: number; type: 'INCOME' | 'EXPENSE'; date: string; }
    const generatedTxs: GeneratedTx[] = [];
    let counter = 1;

    for (const year of years) {
      for (let month = 0; month < 12; month++) {
        // 7 to 10 transactions per month
        const count = Math.floor(Math.random() * 4) + 7;
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let i = 0; i < count; i++) {
          const day = Math.floor(Math.random() * daysInMonth) + 1;
          const date = new Date(year, month, day, 12, 0, 0);
          
          // Mix of incomes and expenses (e.g. 1st is always INCOME, others mostly EXPENSE)
          const type = i === 0 ? 'INCOME' : (Math.random() < 0.15 ? 'INCOME' : 'EXPENSE');
          
          let amount;
          if (type === 'INCOME') {
            amount = Math.round((Math.random() * 4000 + 1000) * 100) / 100;
          } else {
            amount = Math.round((Math.random() * 290 + 10) * 100) / 100;
          }

          generatedTxs.push({
            category: `test${counter++}`,
            amount,
            type,
            date: date.toISOString(),
          });
        }
      }
    }

    // Attempt to write to Prisma
    try {
      const user = await prisma.user.findFirst();
      const userId = user?.id || (await prisma.user.create({ data: DEMO_USER })).id;

      const prismaData = generatedTxs.map(tx => ({
        category: tx.category,
        amount: tx.amount,
        type: tx.type,
        userId,
        date: new Date(tx.date)
      }));

      // Prisma createMany is highly efficient here
      await prisma.transaction.createMany({
        data: prismaData
      });

      return NextResponse.json({ success: true, count: generatedTxs.length });
    } catch (_) {
      // Fallback: write to local JSON db
      const localData = readLocalDB();
      const mappedLocal = generatedTxs.map(tx => ({
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
        ...tx,
        userId: DEFAULT_USER_ID,
      }));
      localData.push(...mappedLocal);
      writeLocalDB(localData);

      return NextResponse.json({ success: true, count: generatedTxs.length, fallback: true });
    }
  } catch (error) {
    const err = error as Error;
    return NextResponse.json({ error: err.message || 'Failed to add test data' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    // Attempt to delete from Prisma
    try {
      // Delete transactions starting with "test" (case-insensitive)
      const result = await prisma.transaction.deleteMany({
        where: {
          category: {
            startsWith: 'test',
            mode: 'insensitive'
          }
        }
      });
      return NextResponse.json({ success: true, count: result.count });
    } catch (_) {
      // Fallback: delete from local JSON db
      const localData = readLocalDB();
      const filtered = localData.filter((t) => !/^test\d+$/i.test(t.category));
      const deletedCount = localData.length - filtered.length;
      writeLocalDB(filtered);
      return NextResponse.json({ success: true, count: deletedCount, fallback: true });
    }
  } catch (error) {
    const err = error as Error;
    return NextResponse.json({ error: err.message || 'Failed to delete test data' }, { status: 500 });
  }
}
