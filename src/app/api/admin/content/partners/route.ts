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

const createPartnerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  logo_url: z
    .string()
    .trim()
    .max(2048)
    .optional()
    .default('')
    .refine((val) => val === '' || isSafeHttpUrl(val, { allowRelative: true }), {
      message: 'Logo URL must use https:// or a relative /path',
    }),
  website_url: z
    .string()
    .trim()
    .max(2048)
    .optional()
    .default('')
    .refine((val) => val === '' || isSafeHttpUrl(val), {
      message: 'Website URL must use https://',
    }),
});

const deletePartnerSchema = z.object({
  id: z.string().uuid('Invalid partner ID'),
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
    .from('partners')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Partners fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to load partners.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ partners: data ?? [] });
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

    const parsed = createPartnerSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid partner payload.' },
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
      .from('partners')
      .insert([
        {
          name: parsed.data.name,
          logo_url: parsed.data.logo_url || null,
          website_url: parsed.data.website_url || null,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Partner create error:', error);
      return NextResponse.json(
        { error: 'Failed to create partner.' },
        { status: 500 }
      );
    }

    revalidatePublicCmsPaths();
    return NextResponse.json({ success: true, partner: data });
  } catch (error) {
    console.error('Partner POST error:', error);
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

    const parsed = deletePartnerSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Valid partner ID is required.' },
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
      .from('partners')
      .delete()
      .eq('id', parsed.data.id);

    if (error) {
      console.error('Partner delete error:', error);
      return NextResponse.json(
        { error: 'Failed to delete partner.' },
        { status: 500 }
      );
    }

    revalidatePublicCmsPaths();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Partner DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
