'use client';

import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format, subDays, isSameDay } from 'date-fns';
import { enUS, ru } from 'date-fns/locale';
import { useLocale, useTranslations } from 'next-intl';

interface ChartLead {
  id: string;
  created_at: string;
  status: string;
}

export default function LeadsChart({ leads }: { leads: ChartLead[] }) {
  const t = useTranslations('Admin.dashboard');
  const locale = useLocale();
  const dateLocale = locale === 'ru' ? ru : enUS;

  const { data, recentTotal } = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date,
        dayName: format(date, 'MMM dd', { locale: dateLocale }),
        count: 0,
      };
    });

    let sum = 0;
    for (const lead of leads) {
      const leadDate = new Date(lead.created_at);
      const match = days.find((d) => isSameDay(d.date, leadDate));
      if (match) {
        match.count += 1;
        sum += 1;
      }
    }

    return { data: days, recentTotal: sum };
  }, [leads, dateLocale]);

  if (recentTotal === 0) {
    return (
      <div className="h-[260px] w-full flex items-center justify-center rounded-[8px] border border-dashed border-[#E5E5E0] bg-[#FBFBF9] px-4 text-center">
        <p className="text-sm text-[#6B7280]">{t('noChartData')}</p>
      </div>
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="salamCobaltFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0B489A" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#0B489A" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E5E5E0"
          />
          <XAxis
            dataKey="dayName"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6B7280', fontSize: 12 }}
            dy={8}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6B7280', fontSize: 12 }}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #E5E5E0',
              boxShadow: '0 8px 24px -6px rgba(10,25,47,0.12)',
              fontSize: '13px',
            }}
            itemStyle={{ color: '#111827', fontWeight: 600 }}
          />
          <Area
            type="monotone"
            dataKey="count"
            name={t('newLeads')}
            stroke="#0B489A"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#salamCobaltFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
