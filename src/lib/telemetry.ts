export interface ClientTelemetry {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  device_type?: string;
  browser?: string;
  os?: string;
  referrer?: string;
}

export function collectClientTelemetry(): ClientTelemetry {
  if (typeof window === 'undefined') {
    return {};
  }

  const searchParams = new URLSearchParams(window.location.search);
  const ua = navigator.userAgent;

  let device_type = 'Desktop';
  if (
    /Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(
      ua
    )
  ) {
    device_type = 'Mobile';
  } else if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    device_type = 'Tablet';
  }

  let os = 'Unknown';
  if (ua.includes('Win')) os = 'Windows';
  if (ua.includes('Mac')) os = 'macOS';
  if (ua.includes('X11')) os = 'UNIX';
  if (ua.includes('Linux')) os = 'Linux';
  if (/Android/.test(ua)) os = 'Android';
  if (/like Mac OS X/.test(ua)) os = 'iOS';

  let browser = 'Unknown';
  if (ua.includes('Edg')) browser = 'Edge';
  else if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Safari')) browser = 'Safari';
  else if (ua.includes('Firefox')) browser = 'Firefox';

  const telemetry: ClientTelemetry = {
    device_type,
    browser,
    os,
  };

  const utmSource = searchParams.get('utm_source')?.trim();
  const utmMedium = searchParams.get('utm_medium')?.trim();
  const utmCampaign = searchParams.get('utm_campaign')?.trim();
  const referrer = document.referrer?.trim();

  if (utmSource) telemetry.utm_source = utmSource;
  if (utmMedium) telemetry.utm_medium = utmMedium;
  if (utmCampaign) telemetry.utm_campaign = utmCampaign;
  if (referrer) telemetry.referrer = referrer;

  return telemetry;
}
