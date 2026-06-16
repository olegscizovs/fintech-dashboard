import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { readLocalDB, writeLocalDB } from '@/lib/local-db';

function isValidId(id: string): boolean {
  if (!id || typeof id !== 'string') return false;
  if (id.length < 5 || id.length > 50) return false;
  return /^[a-zA-Z0-9-]+$/.test(id);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid transaction ID format.' }, { status: 400 });
    }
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
      const updated = await prisma.transaction.update({
        where: { id },
        data: { category: trimmedCategory, amount: parsedAmount, type, date: txDate }
      });
      return NextResponse.json(updated);
    } catch (_) {
      const localData = readLocalDB();
      const index = localData.findIndex((t) => t.id === id);
      if (index === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      
      localData[index] = {
        ...localData[index],
        category: trimmedCategory,
        amount: parsedAmount,
        type,
        date: txDate.toISOString()
      };
      writeLocalDB(localData);
      return NextResponse.json(localData[index]);
    }
  } catch (_) {
    return NextResponse.json({ error: 'Malformed request payload' }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid transaction ID format.' }, { status: 400 });
    }
    try {
      await prisma.transaction.delete({ where: { id } });
      return NextResponse.json({ success: true });
    } catch (_) {
      const localData = readLocalDB();
      const filtered = localData.filter((t) => t.id !== id);
      if (filtered.length === localData.length) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
      writeLocalDB(filtered);
      return NextResponse.json({ success: true });
    }
  } catch (_) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
