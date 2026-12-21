import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { isSafeHttpUrl } from '@/lib/url';

const REVALIDATE_PATHS = [
  '/en',
  '/ru',
  '/tg',
  '/en/study-abroad',
  '/ru/study-abroad',
  '/tg/study-abroad',
] as const;

function revalidatePublicCmsPaths() {
  for (const path of REVALIDATE_PATHS) {
    try {
      revalidatePath(path);
    } catch {
      // Ignore outside Next.js request context (e.g. unit tests)
    }
  }
}

const createDestinationSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  description: z.string().trim().max(2000).optional().default(''),
  image_url: z
    .string()
    .trim()
    .max(2048)
    .optional()
    .default('')
    .refine((val) => val === '' || isSafeHttpUrl(val, { allowRelative: true }), {
      message: 'Image URL must use https:// or a relative /path',
    }),
});

const deleteDestinationSchema = z.object({
  id: z.string().uuid('Invalid destination ID'),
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
    .from('destinations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Destinations fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to load destinations.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ destinations: data ?? [] });
}

export async function POST(req: Request) {
  const isAdmin = await verifyAdminRequest(req);
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON payload.' },
        { status: 400 }
      );
    }

    const parsed = createDestinationSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid destination payload.' },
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

    const { data, error } = await supabase
      .from('destinations')
      .insert([
        {
          name: parsed.data.name,
          description: parsed.data.description || null,
          image_url: parsed.data.image_url || null,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Destination create error:', error);
      return NextResponse.json(
        { error: 'Failed to create destination.' },
        { status: 500 }
      );
    }

    revalidatePublicCmsPaths();
    return NextResponse.json({ success: true, destination: data });
  } catch (error) {
    console.error('Destination POST error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const isAdmin = await verifyAdminRequest(req);
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON payload.' },
        { status: 400 }
      );
    }

    const parsed = deleteDestinationSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Valid destination ID is required.' },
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

    const { error } = await supabase
      .from('destinations')
      .delete()
      .eq('id', parsed.data.id);

    if (error) {
      console.error('Destination delete error:', error);
      return NextResponse.json(
        { error: 'Failed to delete destination.' },
        { status: 500 }
      );
    }

    revalidatePublicCmsPaths();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Destination DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
