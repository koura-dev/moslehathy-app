// Talks to the live moslehathy Node API exactly like the website does
// (Bearer token, {data:...} envelope, {error:{code,message,details}} failures).
export const API_BASE = 'https://moslehathy-api.vercel.app';
export const SUPABASE_URL = 'https://bptlsmuisfdiwrnqaznr.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_3zy6JyH35SvLI3MQCS140Q_SyttfuwR';

export type User = {
  id: string; email: string; full_name: string; phone?: string | null;
  governorate?: string | null; role?: string;
};
export type Session = {
  access_token: string; refresh_token?: string; expires_at?: string | null; user: User;
};
export type Craft = {
  id: string; slug: string; name_ar: string; tagline_ar?: string;
  icon?: string; min_price_egp?: number; sort_order?: number;
};
export type WorkerService = { id: string; title_ar: string; price_egp: number };
export type WorkerReview = { rating: number; comment?: string | null; customer_name?: string | null; created_at?: string };
export type Availability = { weekday: number; start_time: string; end_time: string };
export type Worker = {
  id: string; full_name: string; avatar_url?: string | null;
  craft: { slug: string; name_ar: string; icon?: string };
  headline?: string | null; bio?: string | null;
  governorate?: string | null; area?: string | null;
  rating: number; rating_count: number; jobs_done: number;
  years_experience: number; response_minutes?: number;
  is_available?: boolean; min_price_egp: number; is_demo?: boolean;
  services?: WorkerService[]; portfolio?: { id: string; caption?: string }[];
  availability?: Availability[]; reviews?: WorkerReview[];
};
export type Booking = {
  id: string; code: string; status: string;
  scheduled_date: string; scheduled_slot: string;
  price_egp?: number; address?: string | null; description?: string | null;
  created_at: string;
  worker?: { id: string; full_name: string; craft?: any } | null;
  review?: { id: string; rating: number; comment?: string | null; created_at?: string } | null;
  events?: { status: string; note?: string; created_at: string }[];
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
  workers: (p: { craft?: string; governorate?: string; q?: string } = {}) => {
    const qs = Object.keys(p)
      .filter((k) => (p as any)[k])
      .map((k) => k + '=' + encodeURIComponent(String((p as any)[k])))
      .join('&');
    return request<Worker[]>('/workers' + (qs ? '?' + qs : ''));
  },
  worker: (id: string) => request<Worker>('/workers/' + encodeURIComponent(id)),
  login: (email: string, password: string) =>
    request<Session>('/auth/login', { method: 'POST', body: { email, password } }),
  register: (body: { full_name: string; email: string; password: string; phone: string; governorate: string }) =>
    request<Session>('/auth/register', { method: 'POST', body }),
  me: () => request<User>('/me'),
  patchMe: (body: Partial<Pick<User, 'full_name' | 'phone' | 'governorate'>>) =>
    request<User>('/me', { method: 'PATCH', body }),
  bookings: () => request<Booking[]>('/bookings'),
  createBooking: (body: {
    worker_id: string; address_text: string; scheduled_date: string;
    scheduled_slot: string; description?: string;
  }) => request<Booking>('/bookings', { method: 'POST', body }),
  setBookingStatus: (id: string, status: string, note?: string) =>
    request<any>('/bookings/' + encodeURIComponent(id) + '/status', { method: 'POST', body: { status, note: note || '' } }),
  reviewBooking: (id: string, rating: number, comment: string) =>
    request<any>('/bookings/' + encodeURIComponent(id) + '/review', { method: 'POST', body: { rating, comment } }),
  payment: (id: string) => request<{
    booking_id: string; method: string; status: string; total_egp: number;
    final_price_egp: number | null; proof_url: string | null;
    methods: { method: string; number: string | null; holder_name?: string | null }[];
  }>('/bookings/' + encodeURIComponent(id) + '/payment'),
  sendProof: (id: string, method: string, image_base64: string, mime: string) =>
    request<{ ok: boolean; status: string }>('/bookings/' + encodeURIComponent(id) + '/payment/proof', {
      method: 'POST', body: { method, image_base64: image_base64 || null, mime: mime || null },
    }),
  googleStart: (redirectTo: string) =>
    request<{ url: string }>('/auth/google/start?redirect_to=' + encodeURIComponent(redirectTo)),
};
