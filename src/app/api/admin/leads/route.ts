import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

const VALID_STATUSES = [
  'new',
  'contacted',
  'meeting',
  'contract',
  'mou',
  'enrolled',
  'rejected',
] as const;

const patchLeadSchema = z
  .object({
    id: z.string().uuid('Invalid lead ID'),
    status: z.enum(VALID_STATUSES).optional(),
    name: z.string().trim().min(1).max(120).optional(),
  })
  .refine((data) => data.status !== undefined || data.name !== undefined, {
    message: 'At least one field (status or name) must be provided',
  });

export async function GET(req: Request) {
  const isAdmin = await verifyAdminRequest(req);
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: 'Database is not configured.' },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Supabase leads fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to load leads.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ leads: data ?? [] });
}

export async function PATCH(req: Request) {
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

    const parsed = patchLeadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid lead update payload.' },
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

    const updates: { status?: string; name?: string } = {};
    if (parsed.data.status !== undefined) updates.status = parsed.data.status;
    if (parsed.data.name !== undefined) updates.name = parsed.data.name;

    const { data, error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', parsed.data.id)
      .select()
      .single();

    if (error) {
      console.error('Supabase lead update error:', error);
      return NextResponse.json(
        { error: 'Database update failed.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, lead: data });
  } catch (error) {
    console.error('Lead update error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
