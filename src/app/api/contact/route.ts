import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/supabase';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  escapeHtml,
  escapeTelegramHtml,
  isVipEmail,
} from '@/lib/sanitize';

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
  quote: string;
  ctaLabel: string;
  footerLocation: string;
}

const EMAIL_TRANSLATIONS: Record<'en' | 'tg' | 'ru', EmailTranslation> = {
  en: {
    subject: 'Inquiry Received - Salam Consulting',
    hello: (firstName) => `Hello ${firstName},`,
    received:
      'Thank you for reaching out to <strong>Salam Consulting</strong>. We have successfully received your inquiry.',
    reviewing:
      'Our team is currently reviewing your message and will get back to you shortly to discuss how we can assist you.',
    quote:
      '"Empowering global leaders through world-class educational consulting."',
    ctaLabel: 'Visit Our Website',
    footerLocation: 'Salam Consulting &bull; Headquartered in Dushanbe, Tajikistan',
  },
  tg: {
    subject: 'Дархост қабул шуд - Salam Consulting',
    hello: (firstName) => `Салом ${firstName},`,
    received:
      'Ташаккур барои тамос бо <strong>Salam Consulting</strong>. Мо дархости шуморо бо муваффақият қабул кардем.',
    reviewing:
      'Гурӯҳи мо айни ҳол паёми шуморо баррасӣ дорад ва ба зудӣ бо шумо тамос хоҳад гирифт.',
    quote:
      '"Омодасозии пешвоёни ҷаҳонӣ тавассути машваратҳои таълимии сатҳи олӣ."',
    ctaLabel: 'Ба сомонаи мо гузаред',
    footerLocation: 'Salam Consulting &bull; Душанбе, Тоҷикистон',
  },
  ru: {
    subject: 'Запрос получен - Salam Consulting',
    hello: (firstName) => `Здравствуйте, ${firstName},`,
    received:
      'Спасибо за обращение в <strong>Salam Consulting</strong>. Мы успешно получили ваш запрос.',
    reviewing:
      'Наша команда в настоящее время рассматривает ваше сообщение и свяжется с вами в ближайшее время.',
    quote:
      '"Подготовка мировых лидеров через образовательный консалтинг мирового класса."',
    ctaLabel: 'Перейти на наш сайт',
    footerLocation: 'Salam Consulting &bull; Душанбе, Таджикистан',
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

        <p style="color: #4B5563; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">
          ${t.reviewing}
        </p>

        <div style="background-color: #EEF4FC; border: 1px solid #C7DDF8; padding: 20px; margin-bottom: 32px; border-radius: 8px;">
          <p style="margin: 0; color: #0A192F; font-size: 15px; font-style: italic;">
            ${t.quote}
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

async function sendTelegramAlert(htmlMessage: string): Promise<void> {
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const telegramChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!telegramToken || !telegramChatId) return;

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
    }
  } catch (error) {
    console.error('Failed to send Telegram alert:', error);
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
      }
    }

    // 2. VIP B2B Telegram alert (awaited alongside emails so serverless never drops it)
    if (isVipEmail(email)) {
      const tgMessage =
        `<b>VIP B2B LEAD ALERT</b>\n\n` +
        `<b>Name:</b> ${escapeTelegramHtml(name)}\n` +
        `<b>Email:</b> ${escapeTelegramHtml(email)}\n` +
        `<b>Subject:</b> ${escapeTelegramHtml(subject || 'N/A')}\n` +
        `<b>Location:</b> ${escapeTelegramHtml(finalCity)}, ${escapeTelegramHtml(finalCountry)}\n\n` +
        `<i>Flagged as a VIP institutional/university inquiry.</i>`;
      notifications.push(sendTelegramAlert(tgMessage));
    }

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
            if (res.error) console.error('Resend Admin Email error:', res.error);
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
      );
    }

    if (notifications.length > 0) {
      await Promise.allSettled(notifications);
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
