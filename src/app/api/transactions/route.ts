import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { readLocalDB, writeLocalDB } from '@/lib/local-db';
import { DEMO_USER, DEFAULT_USER_ID } from '@/lib/constants';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawSearch = searchParams.get('search') || '';
  const search = rawSearch.slice(0, 100);
  let page = parseInt(searchParams.get('page') || '1', 10);
  let limit = parseInt(searchParams.get('limit') || '100', 10);
  if (isNaN(page) || page < 1) page = 1;
  if (isNaN(limit) || limit < 1) limit = 100;
  limit = Math.min(limit, 500);
  
  try {
    const count = await prisma.transaction.count({
      where: { category: { contains: search, mode: 'insensitive' } }
    });
    const transactions = await prisma.transaction.findMany({
      where: { category: { contains: search, mode: 'insensitive' } },
      orderBy: { date: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });
    return NextResponse.json({ transactions, total: count });
  } catch (_) {
    const localData = readLocalDB();
    const filtered = localData.filter((t) =>
      t.category.toLowerCase().includes(search.toLowerCase())
    );
    const sorted = [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const paginated = sorted.slice((page - 1) * limit, page * limit);
    return NextResponse.json({ transactions: paginated, total: filtered.length });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { category, amount, type, date } = body;

    if (!category || typeof category !== 'string' || category.trim() === '') {
      return NextResponse.json({ error: 'Category cannot be empty.' }, { status: 400 });
    }
    const trimmedCategory = category.trim().replace(/[\x00-\x1F\x7F-\x9F\u200E\u200F\u202A-\u202E]/g, '');
    if (trimmedCategory.length > 100) {
      return NextResponse.json({ error: 'Category must be at most 100 characters.' }, { status: 400 });
    }
    
    const parsedAmount = Number(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json({ error: 'Numeric entry must be greater than zero' }, { status: 400 });
    }
    if (parsedAmount > 1000000000) {
      return NextResponse.json({ error: 'Numeric entry must be less than 1,000,000,000' }, { status: 400 });
    }

    if (type !== 'INCOME' && type !== 'EXPENSE') {
      return NextResponse.json({ error: 'Type must be INCOME or EXPENSE' }, { status: 400 });
    }

    const txDate = date ? new Date(date) : new Date();
    if (isNaN(txDate.getTime())) {
      return NextResponse.json({ error: 'Invalid date format' }, { status: 400 });
    }

    try {
      const user = await prisma.user.findFirst();
      let userId = user?.id || (await prisma.user.create({ data: DEMO_USER })).id;
      const newTx = await prisma.transaction.create({
        data: { category: trimmedCategory, amount: parsedAmount, type, date: txDate, userId }
      });
      return NextResponse.json(newTx, { status: 201 });
    } catch (_) {
      const localData = readLocalDB();
      const newId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11);
      const newTx = {
        id: newId,
        category: trimmedCategory,
        amount: parsedAmount,
        type,
        date: txDate.toISOString(),
        userId: DEFAULT_USER_ID,
      };
      localData.push(newTx);
      writeLocalDB(localData);
      return NextResponse.json(newTx, { status: 201 });
    }
  } catch (_) {
    return NextResponse.json({ error: 'Malformed request payload' }, { status: 400 });
  }
}
