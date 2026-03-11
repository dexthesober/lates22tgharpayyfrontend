export const PIPELINE_STAGES = [
  'New Lead', 'Contacted', 'Requirement Collected', 'Property Suggested',
  'Visit Scheduled', 'Visit Completed', 'Booked', 'Lost',
];

export const SOURCES = ['WhatsApp', 'Website Form', 'Social Media', 'Phone Call', 'Lead Form', 'Referral'];

export const PROPERTIES = [
  { id: 'p1', name: 'Koramangala Nest', location: 'Koramangala, Bangalore', price: 12000 },
  { id: 'p2', name: 'Indiranagar Hub', location: 'Indiranagar, Bangalore', price: 14000 },
  { id: 'p3', name: 'HSR Enclave', location: 'HSR Layout, Bangalore', price: 18000 },
  { id: 'p4', name: 'BTM Residency', location: 'BTM Layout, Bangalore', price: 10000 },
  { id: 'p5', name: 'Electronic City Stay', location: 'Electronic City, Bangalore', price: 9000 },
];

export const STAGE_COLORS = {
  'New Lead': '#6366f1', 'Contacted': '#f59e0b', 'Requirement Collected': '#8b5cf6',
  'Property Suggested': '#06b6d4', 'Visit Scheduled': '#3b82f6', 'Visit Completed': '#10b981',
  'Booked': '#22c55e', 'Lost': '#ef4444',
};

export const STAGE_ICONS = {
  'New Lead': '🆕', 'Contacted': '📞', 'Requirement Collected': '📋',
  'Property Suggested': '🏘️', 'Visit Scheduled': '📅', 'Visit Completed': '✅',
  'Booked': '🎉', 'Lost': '❌',
};

export const SOURCE_COLORS = {
  WhatsApp: '#25D366', 'Website Form': '#6366f1', 'Social Media': '#f59e0b',
  'Phone Call': '#ef4444', 'Lead Form': '#3b82f6', Referral: '#10b981',
};

export function timeAgo(iso) {
  try {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '—';
    const h = Math.floor((Date.now() - date.getTime()) / 3600000);
    if (h < 1) return 'Just now';
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return `${d}d ago`;
  } catch {
    return '—';
  }
}

export function fmtDate(iso) {
  try {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '—';
    return date.toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export function isStale(lead) {
  if (!lead || lead.stage === 'Booked' || lead.stage === 'Lost') return false;
  try {
    return (Date.now() - new Date(lead.lastActivity).getTime()) > 86400000;
  } catch {
    return false;
  }
}
