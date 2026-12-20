import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

const addNoteSchema = z.object({
  id: z.string().uuid('Invalid lead ID'),
  text: z.string().trim().min(1, 'Note text is required').max(2000),
});

export async function POST(req: Request) {
  try {
    const isAdmin = await verifyAdminRequest(req);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON payload.' },
        { status: 400 }
      );
    }

    const parsed = addNoteSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Valid lead ID and note text are required.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json(
        { error: 'Database is not configured.' },
        { status: 503 }
      );
    }

    const { data: lead, error: fetchError } = await supabase
      .from('leads')
      .select('notes')
      .eq('id', parsed.data.id)
      .single();

    if (fetchError || !lead) {
      console.error('Error fetching lead notes:', fetchError);
      return NextResponse.json(
        { error: 'Failed to fetch lead.' },
        { status: 500 }
      );
    }

    const currentNotes = Array.isArray(lead.notes) ? lead.notes : [];
    const newNote = {
      id: crypto.randomUUID(),
      text: parsed.data.text,
      created_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('leads')
      .update({ notes: [...currentNotes, newNote] })
      .eq('id', parsed.data.id)
      .select()
      .single();

    if (error) {
      console.error('Supabase note update error:', error);
      return NextResponse.json(
        { error: 'Database update failed.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, note: newNote });
  } catch (error) {
    console.error('Lead note add error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
