import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/supabase';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { escapeHtml, escapeTelegramHtml } from '@/lib/sanitize';
import { isB2BOrVipLead } from '@/lib/crm';

const CONTACT_RATE_LIMIT = {
  limit: 5,
  windowMs: 10 * 60 * 1000, // 10 minutes
};

const telemetrySchema = z
  .object({
    referrer: z.string().trim().max(500).optional(),
    country: z.string().trim().max(100).optional(),
    city: z.string().trim().max(100).optional(),
    utm_source: z.string().trim().max(150).optional(),
    utm_medium: z.string().trim().max(150).optional(),
    utm_campaign: z.string().trim().max(150).optional(),
    device_type: z.string().trim().max(60).optional(),
    browser: z.string().trim().max(100).optional(),
    os: z.string().trim().max(100).optional(),
  })
  .optional()
  .default({});

const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  email: z.string().trim().email('Valid email is required').max(254),
  subject: z.string().trim().max(200).optional().default(''),
  message: z.string().trim().min(1, 'Message is required').max(5000),
  locale: z.string().trim().max(10).optional().default('en'),
  _botTrap: z.string().max(200).optional(),
  telemetry: telemetrySchema,
});

interface EmailTranslation {
  subject: string;
  hello: (firstNameEscaped: string) => string;
  received: string;
  reviewing: string;
  directDeskNote: string;
  ctaLabel: string;
  footerLocation: string;
}

const EMAIL_TRANSLATIONS: Record<'en' | 'tg' | 'ru', EmailTranslation> = {
  en: {
    subject: 'Inquiry Received - Salam Consulting',
    hello: (firstName) => `Hello ${firstName},`,
    received:
      'Thank you for reaching out to <strong>Salam Consulting</strong>. We have received your inquiry at our Dushanbe office.',
    reviewing:
      'Our team is reviewing your message and will follow up with you shortly.',
    directDeskNote:
      'Direct Dushanbe office channels: WhatsApp +992 94 007 60 06 &bull; Telegram @salamconsultingedu',
    ctaLabel: 'Visit Our Website',
    footerLocation:
      'Salam Consulting &bull; Rudaki Avenue 53, Dushanbe 734001, Tajikistan',
  },
  tg: {
    subject: 'Дархост қабул шуд - Salam Consulting',
    hello: (firstName) => `Салом ${firstName},`,
    received:
      'Ташаккур барои тамос бо <strong>Salam Consulting</strong>. Дархости шумо дар дафтари мо дар Душанбе қабул гардид.',
    reviewing:
      'Дастаи мо паёми шуморо баррасӣ карда, ба зудӣ бо шумо тамос мегирад.',
    directDeskNote:
      'Каналҳои мустақими дафтари Душанбе: WhatsApp +992 94 007 60 06 &bull; Telegram @salamconsultingedu',
    ctaLabel: 'Ба сомонаи мо гузаред',
    footerLocation:
      'Salam Consulting &bull; Хиёбони Рӯдакӣ 53, Душанбе 734001, Тоҷикистон',
  },
  ru: {
    subject: 'Запрос получен - Salam Consulting',
    hello: (firstName) => `Здравствуйте, ${firstName},`,
    received:
      'Спасибо за обращение в <strong>Salam Consulting</strong>. Ваш запрос получен в нашем офисе в Душанбе.',
    reviewing:
      'Наша команда рассматривает ваше сообщение и скоро свяжется с вами.',
    directDeskNote:
      'Прямые каналы офиса в Душанбе: WhatsApp +992 94 007 60 06 &bull; Telegram @salamconsultingedu',
    ctaLabel: 'Перейти на наш сайт',
    footerLocation:
      'Salam Consulting &bull; Проспект Рудаки 53, Душанбе 734001, Таджикистан',
  },
};

export function buildAdminEmailHtml(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
  ipAddress: string;
  referrer: string;
  userAgent: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safeSubject = escapeHtml(params.subject || 'General Inquiry');
  const safeMessage = escapeHtml(params.message);
  const safeIp = escapeHtml(params.ipAddress);
  const safeReferrer = escapeHtml(params.referrer);
  const safeUserAgent = escapeHtml(params.userAgent);

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #E5E5E0; border-radius: 10px; background-color: #FFFFFF;">
      <h2 style="color: #0B489A; margin-top: 0;">New Inquiry Captured</h2>
      <div style="background-color: #FBFBF9; padding: 16px; border-radius: 8px; border: 1px solid #E5E5E0; margin-bottom: 16px;">
        <p style="margin: 0 0 8px 0;"><strong>Name:</strong> ${safeName}</p>
        <p style="margin: 0 0 8px 0;"><strong>Email:</strong> ${safeEmail}</p>
        <p style="margin: 0;"><strong>Subject:</strong> ${safeSubject}</p>
      </div>
      <div style="background-color: #FBFBF9; padding: 16px; border-radius: 8px; border: 1px solid #E5E5E0; margin-bottom: 16px;">
        <p style="margin: 0 0 8px 0;"><strong>Message:</strong></p>
        <p style="margin: 0; white-space: pre-wrap;">${safeMessage}</p>
      </div>
      <div style="font-size: 12px; color: #6B7280; border-top: 1px solid #E5E5E0; padding-top: 14px;">
        <p style="margin: 0 0 4px 0;"><strong>Request Metadata:</strong></p>
        <p style="margin: 0 0 4px 0;">IP: ${safeIp}</p>
        <p style="margin: 0 0 4px 0;">Referrer: ${safeReferrer}</p>
        <p style="margin: 0;">User-Agent: ${safeUserAgent}</p>
      </div>
    </div>
  `;
}

export function buildUserConfirmationEmail(params: {
  name: string;
  locale: string;
}): { subject: string; html: string } {
  const safeLocale: 'en' | 'tg' | 'ru' =
    params.locale === 'tg' || params.locale === 'ru' ? params.locale : 'en';
  const t = EMAIL_TRANSLATIONS[safeLocale];
  const firstNameEscaped = escapeHtml(params.name.split(/\s+/)[0] || params.name);

  return {
    subject: t.subject,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 32px;">
          <img src="https://www.salamconsultingedu.com/logo/salamconsulting-logo-original.png" alt="Salam Consulting Logo" width="240" style="display: block; margin: 0 auto;" />
        </div>

        <h1 style="color: #111827; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 24px;">
          ${t.hello(firstNameEscaped)}
        </h1>

        <p style="color: #4B5563; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
          ${t.received}
        </p>

        <p style="color: #4B5563; font-size: 16px; line-height: 1.6; margin-bottom: 28px;">
          ${t.reviewing}
        </p>

        <div style="background-color: #FBFBF9; border: 1px solid #E5E5E0; padding: 16px 20px; margin-bottom: 32px; border-radius: 8px;">
          <p style="margin: 0; color: #111827; font-size: 14px; line-height: 1.5;">
            ${t.directDeskNote}
          </p>
        </div>

        <div style="margin-bottom: 40px;">
          <a href="https://www.salamconsultingedu.com/${safeLocale}" style="background-color: #0B489A; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500; font-size: 15px; display: inline-block;">
            ${t.ctaLabel}
          </a>
        </div>

        <hr style="border: none; border-top: 1px solid #E5E5E0; margin-bottom: 24px;" />

        <p style="color: #6B7280; font-size: 13px; line-height: 1.5; margin: 0;">
          ${t.footerLocation}<br/>
          <a href="mailto:info@salamconsultingedu.com" style="color: #0B489A; text-decoration: none;">info@salamconsultingedu.com</a>
        </p>
      </div>
    `,
  };
}

async function sendTelegramAlert(htmlMessage: string): Promise<boolean> {
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const telegramChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!telegramToken || !telegramChatId) return false;

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${telegramToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: htmlMessage,
          parse_mode: 'HTML',
        }),
      }
    );
    if (!response.ok) {
      console.error('Telegram API returned non-OK status:', response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Failed to send Telegram alert:', error);
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateLimit = await checkRateLimit(
      `contact:${clientIp}`,
      CONTACT_RATE_LIMIT
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimit.retryAfterSeconds),
          },
        }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid request payload.' },
        { status: 400 }
      );
    }

    // Honeypot trap check before validation errors leak info to bots
    if (
      rawBody &&
      typeof rawBody === 'object' &&
      '_botTrap' in rawBody &&
      typeof (rawBody as { _botTrap?: unknown })._botTrap === 'string' &&
      (rawBody as { _botTrap: string })._botTrap.trim().length > 0
    ) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const parsed = contactSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please provide a valid name, email, and message.' },
        { status: 400 }
      );
    }

    const { name, email, subject, message, locale, telemetry } = parsed.data;

    // Trusted server-side headers take strict precedence over client-provided telemetry
    const userAgent = (req.headers.get('user-agent') || 'Unknown').slice(0, 500);
    const vercelCountry = req.headers.get('x-vercel-ip-country')?.trim();
    const vercelCity = req.headers.get('x-vercel-ip-city')?.trim();
    const backendReferrer = (req.headers.get('referer') || 'Direct').slice(0, 500);

    const finalCountry = vercelCountry || telemetry.country || 'Unknown';
    const finalCity = vercelCity || telemetry.city || 'Unknown';
    const finalReferrer = telemetry.referrer || backendReferrer;

    let supabaseSaved = false;
    let adminEmailSent = false;
    const notifications: Promise<unknown>[] = [];

    // 1. Persist lead in Supabase CRM (server-only service role)
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error: dbError } = await supabase.from('leads').insert([
        {
          name,
          email,
          subject: subject || null,
          message,
          user_agent: userAgent,
          ip_address: clientIp,
          referrer: finalReferrer,
          status: 'new',
          utm_source: telemetry.utm_source || null,
          utm_medium: telemetry.utm_medium || null,
          utm_campaign: telemetry.utm_campaign || null,
          device_type: telemetry.device_type || null,
          browser: telemetry.browser || null,
          os: telemetry.os || null,
          country: finalCountry,
          city: finalCity,
        },
      ]);

      if (dbError) {
        console.error('Supabase CRM insert error:', dbError);
        notifications.push(
          sendTelegramAlert(
            `<b>CRITICAL DATABASE ERROR</b>\n\nA lead failed to save to Supabase.\n\n<b>Name:</b> ${escapeTelegramHtml(name)}\n<b>Email:</b> ${escapeTelegramHtml(email)}`
          )
        );
      } else {
        supabaseSaved = true;
      }
    }

    // 2. Telegram alert for ALL submitted leads (tagged [VIP / B2B] or [New Inquiry])
    const isVip = isB2BOrVipLead({ email, subject });
    const leadTag = isVip ? '[VIP / B2B]' : '[New Inquiry]';
    const messagePreview =
      message.length > 400 ? `${message.slice(0, 400)}...` : message;

    const tgMessage =
      `<b>${leadTag} Salam Consulting</b>\n\n` +
      `<b>Name:</b> ${escapeTelegramHtml(name)}\n` +
      `<b>Email:</b> ${escapeTelegramHtml(email)}\n` +
      `<b>Subject:</b> ${escapeTelegramHtml(subject || 'General Inquiry')}\n` +
      `<b>Location:</b> ${escapeTelegramHtml(finalCity)}, ${escapeTelegramHtml(finalCountry)}\n\n` +
      `<b>Message:</b>\n${escapeTelegramHtml(messagePreview)}`;
    notifications.push(sendTelegramAlert(tgMessage));

    // 3. Send transactional emails via Resend if configured
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    if (resendApiKey) {
      const resend = new Resend(resendApiKey);
      const fromEmail =
        process.env.EMAIL_FROM?.trim() ||
        'Salam Consulting <onboarding@resend.dev>';
      const toEmail =
        process.env.EMAIL_TO?.trim() || 'info@salamconsultingedu.com';

      const sanitizedSubjectLine = `${name} - ${subject || 'General Inquiry'}`
        .replace(/[\r\n]+/g, ' ')
        .slice(0, 180);

      const adminHtml = buildAdminEmailHtml({
        name,
        email,
        subject,
        message,
        ipAddress: clientIp,
        referrer: finalReferrer,
        userAgent,
      });

      const userEmail = buildUserConfirmationEmail({ name, locale });

      notifications.push(
        resend.emails
          .send({
            from: fromEmail,
            to: toEmail,
            replyTo: email,
            subject: `New Inquiry: ${sanitizedSubjectLine}`,
            html: adminHtml,
          })
          .then((res) => {
            if (res.error) {
              console.error('Resend Admin Email error:', res.error);
            } else {
              adminEmailSent = true;
            }
          })
          .catch((err) => {
            console.error('Resend Admin Email exception:', err);
          }),
        resend.emails
          .send({
            from: fromEmail,
            to: email,
            subject: userEmail.subject,
            html: userEmail.html,
          })
          .then((res) => {
            if (res.error) console.error('Resend User Email error:', res.error);
          })
          .catch((err) => {
            console.error('Resend User Email exception:', err);
          })
      );
    }

    if (notifications.length > 0) {
      await Promise.allSettled(notifications);
    }

    // Fail closed: never return 200 if neither Supabase persistence nor Resend admin email succeeded
    if (!supabaseSaved && !adminEmailSent) {
      return NextResponse.json(
        {
          error:
            'Inquiry delivery is temporarily unavailable. Please email info@salamconsultingedu.com or message WhatsApp +992 94 007 60 06.',
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact API Internal Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
