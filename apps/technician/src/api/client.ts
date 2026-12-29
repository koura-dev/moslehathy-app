// Technician client — talks to the Moslehathy API (same server as the customer app,
// different routes: everything under /worker and the booking status route).
export const API_BASE = 'https://moslehathy-api.vercel.app';

export type User = {
  id: string; email: string; full_name: string; phone?: string | null;
  governorate?: string | null; role?: string; avatar_url?: string | null;
};
export type Session = {
  access_token: string; refresh_token?: string; expires_at?: string | null; user: User;
};
export type Craft = { id: string; slug: string; name_ar: string; icon?: string; min_price_egp?: number };
export type WorkerProfile = {
  id: string; full_name: string; avatar_url?: string | null;
  craft: { slug: string; name_ar: string; icon?: string } | null;
  craft_id?: string | null;
  headline?: string | null; bio?: string | null;
  governorate?: string | null; area?: string | null;
  rating: number; rating_count: number; jobs_done: number;
  years_experience: number; is_available: boolean; is_verified: boolean;
  min_price_egp: number;
};
export type PaymentMethod = { method: string; number: string | null; holder_name?: string | null };
export type Customer = { id: string; full_name: string; phone?: string | null };
export type Booking = {
  id: string; code: string; status: string;
  payment_method?: string; payment_status?: string;
  scheduled_date: string; scheduled_slot: string;
  price_egp?: number; fee_egp?: number; total_egp?: number; final_price_egp?: number | null;
  address?: string | null; description?: string | null;
  created_at: string;
  worker?: { id: string; full_name: string; craft?: any } | null;
  customer?: Customer | null;
  review?: { id?: string; rating: number; comment?: string | null } | null;
  events?: { status: string; note?: string | null; created_at: string }[];
};
export type WorkerMe = {
  profile: User;
  worker: WorkerProfile | null;
  needs_profile: boolean;
  services: { id: string; title_ar: string; price_egp: number }[];
  payment_methods: PaymentMethod[];
  counts: { waiting: number; active: number; done: number };
};

export class ApiError extends Error {
  status: number; code?: string; details?: string[]; offline?: boolean;
  constructor(message: string, status = 0, code?: string, details?: string[], offline = false) {
    super(message);
    this.status = status; this.code = code; this.details = details; this.offline = offline;
  }
}

let tokenGetter: () => string | null = () => null;
let onUnauthorized: () => void = () => {};
export function bindAuth(getter: () => string | null, unauthorized: () => void) {
  tokenGetter = getter; onUnauthorized = unauthorized;
}

async function request<T>(path: string, opts: { method?: string; body?: any } = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const tk = tokenGetter();
  if (tk) headers.Authorization = 'Bearer ' + tk;
  let res: Response;
  try {
    res = await fetch(API_BASE + path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body != null ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError('مفيش اتصال بالإنترنت. اتأكد من الشبكة وجرّب تاني.', 0, 'offline', [], true);
  }
  const json = await res.json().catch(() => null);
  if (res.status === 401) onUnauthorized();
  if (!res.ok) {
    const err = json && json.error;
    throw new ApiError(
      (err && err.message) || 'حصل خطأ في الاتصال بالسيرفر. جرّب تاني.',
      res.status, err && err.code, err && err.details,
    );
  }
  return (json && json.data !== undefined ? json.data : json) as T;
}

export const api = {
  crafts: () => request<Craft[]>('/crafts'),
  login: (email: string, password: string) =>
    request<Session>('/auth/login', { method: 'POST', body: { email, password } }),
  register: (body: { full_name: string; email: string; password: string; phone: string; governorate: string }) =>
    request<Session>('/auth/register', { method: 'POST', body: { ...body, role: 'worker' } }),
  me: () => request<WorkerMe>('/worker/me'),
  saveProfile: (body: {
    craft_slug?: string; area?: string; governorate?: string; headline?: string; bio?: string;
    min_price_egp?: number; is_available?: boolean; full_name?: string;
  }) => request<{ worker: WorkerProfile | null; needs_profile: boolean }>('/worker/me', { method: 'PATCH', body }),
  requests: () => request<Booking[]>('/worker/requests'),
  jobs: () => request<Booking[]>('/worker/jobs'),
  history: () => request<Booking[]>('/worker/history'),
  booking: (id: string) => request<Booking>('/bookings/' + encodeURIComponent(id)),
  setStatus: (id: string, status: string, note?: string) =>
    request<Booking>('/bookings/' + encodeURIComponent(id) + '/status', { method: 'POST', body: { status, note: note || '' } }),
  setPaymentMethod: (method: string, number: string, holder_name?: string) =>
    request<{ ok: boolean }>('/worker/payment-methods', { method: 'POST', body: { method, number, holder_name } }),
  payment: (id: string) => request<{
    booking_id: string; method: string; status: string; total_egp: number;
    final_price_egp: number | null; proof_url: string | null;
    methods: PaymentMethod[];
  }>('/bookings/' + encodeURIComponent(id) + '/payment'),
  confirmPayment: (id: string, final_price_egp?: number) =>
    request<{ ok: boolean; status: string }>('/bookings/' + encodeURIComponent(id) + '/payment/confirm', {
      method: 'POST', body: { final_price_egp },
    }),
};

export const PAY_LABEL: Record<string, string> = {
  cash: 'كاش عند التسليم',
  vodafone_cash: 'فودافون كاش',
  orange_cash: 'أورنج كاش',
  etisalat_cash: 'اتصالات كاش',
  instapay: 'إنستاباي',
};

export const STATUS_LABEL: Record<string, string> = {
  waiting: 'طلب جديد',
  accepted: 'مقبول',
  on_the_way: 'في الطريق',
  done: 'خلصت الشغل',
  cancelled: 'ملغي',
};
