// Global Timezone Database with Major Horology & Metropolitan Hubs
export const TIMEZONE_LIST = [
  { id: 'local', name: 'Local Time (System)', city: 'Local System', region: 'Auto', iana: Intl.DateTimeFormat().resolvedOptions().timeZone },
  { id: 'london', name: 'London (GMT/BST)', city: 'London', region: 'Europe', iana: 'Europe/London' },
  { id: 'geneva', name: 'Geneva / Paris (CET)', city: 'Geneva', region: 'Europe', iana: 'Europe/Paris' },
  { id: 'zurich', name: 'Zurich (CET)', city: 'Zurich', region: 'Europe', iana: 'Europe/Zurich' },
  { id: 'new_york', name: 'New York (EST/EDT)', city: 'New York', region: 'America', iana: 'America/New_York' },
  { id: 'los_angeles', name: 'Los Angeles (PST/PDT)', city: 'Los Angeles', region: 'America', iana: 'America/Los_Angeles' },
  { id: 'chicago', name: 'Chicago (CST/CDT)', city: 'Chicago', region: 'America', iana: 'America/Chicago' },
  { id: 'tokyo', name: 'Tokyo (JST)', city: 'Tokyo', region: 'Asia', iana: 'Asia/Tokyo' },
  { id: 'hong_kong', name: 'Hong Kong (HKT)', city: 'Hong Kong', region: 'Asia', iana: 'Asia/Hong_Kong' },
  { id: 'singapore', name: 'Singapore (SGT)', city: 'Singapore', region: 'Asia', iana: 'Asia/Singapore' },
  { id: 'dubai', name: 'Dubai (GST)', city: 'Dubai', region: 'Middle East', iana: 'Asia/Dubai' },
  { id: 'sydney', name: 'Sydney (AEST/AEDT)', city: 'Sydney', region: 'Australia', iana: 'Australia/Sydney' },
  { id: 'auckland', name: 'Auckland (NZST)', city: 'Auckland', region: 'Pacific', iana: 'Pacific/Auckland' },
  { id: 'shanghai', name: 'Shanghai (CST)', city: 'Shanghai', region: 'Asia', iana: 'Asia/Shanghai' },
  { id: 'bangkok', name: 'Bangkok / Jakarta (ICT)', city: 'Bangkok', region: 'Asia', iana: 'Asia/Bangkok' },
  { id: 'mumbai', name: 'Mumbai / New Delhi (IST)', city: 'Mumbai', region: 'Asia', iana: 'Asia/Kolkata' },
  { id: 'cairo', name: 'Cairo (EET)', city: 'Cairo', region: 'Africa', iana: 'Africa/Cairo' },
  { id: 'sao_paulo', name: 'São Paulo (BRT)', city: 'São Paulo', region: 'America', iana: 'America/Sao_Paulo' },
  { id: 'utc', name: 'UTC / Greenwich Meridian', city: 'UTC (Zulu)', region: 'Universal', iana: 'UTC' }
];

export function getTimezoneByIana(iana) {
  return TIMEZONE_LIST.find(tz => tz.iana === iana) || {
    id: 'custom',
    name: iana,
    city: iana.split('/').pop().replace(/_/g, ' '),
    region: 'Custom',
    iana: iana
  };
}
