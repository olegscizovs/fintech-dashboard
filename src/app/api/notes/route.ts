import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import fs from 'fs';
import path from 'path';
import { Note } from '@/types';
import { DEMO_USER, DEFAULT_USER_ID } from '@/lib/constants';

const DB_PATH = path.join(process.cwd(), 'src/lib/notes-db.json');

function readLocalNote(): Note {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch (_) {
    return { id: 'default-note', text: '', userId: DEFAULT_USER_ID };
  }
}

function writeLocalNote(data: Note) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to write to local Note:", err);
  }
}

export async function GET() {
  try {
    const note = await prisma.note.findFirst();
    return NextResponse.json(note || readLocalNote());
  } catch (_) {
    return NextResponse.json(readLocalNote());
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { text } = body;

    if (typeof text !== 'string') {
      return NextResponse.json({ error: 'Text payload must be a string' }, { status: 400 });
    }
    const byteLength = Buffer.byteLength(text, 'utf-8');
    if (byteLength > 100000) {
      return NextResponse.json({ error: 'Payload size limit exceeded (max 100KB)' }, { status: 413 });
    }

    try {
      const user = await prisma.user.findFirst();
      let userId = user?.id || (await prisma.user.create({ data: DEMO_USER })).id;

      const existingNote = await prisma.note.findFirst();
      let updatedNote;
      if (existingNote) {
        updatedNote = await prisma.note.update({
          where: { id: existingNote.id },
          data: { text }
        });
      } else {
        updatedNote = await prisma.note.create({
          data: { text, userId }
        });
      }
      return NextResponse.json(updatedNote);
    } catch (_) {
      const local = readLocalNote();
      local.text = text;
      writeLocalNote(local);
      return NextResponse.json(local);
    }
  } catch (_) {
    return NextResponse.json({ error: 'Malformed request payload' }, { status: 400 });
  }
}
