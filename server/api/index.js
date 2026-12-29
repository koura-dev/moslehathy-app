/* Moslehathy API v2 — customers + technicians.
   Plain Node (no deps). Supabase for auth, data and storage. */

const crypto = require('crypto');

const ENV = process.env;
const SB_URL = (ENV.SUPABASE_URL || '').replace(/\/$/, '');
const SB_SECRET = ENV.SUPABASE_SECRET_KEY || '';
const SB_PUBLIC = ENV.SUPABASE_PUBLISHABLE_KEY || '';
const ENC_KEY = ENV.DATA_ENC_KEY || '';
const HMAC_KEY = ENV.DATA_HMAC_KEY || '';
const ORIGINS = (ENV.ALLOWED_ORIGINS || '*').split(',').map((s) => s.trim()).filter(Boolean);
const CONFIRM_EMAIL = String(ENV.REQUIRE_EMAIL_CONFIRM || '').toLowerCase() === 'true';

const SLOTS = ['09:00-11:00', '11:00-13:00', '13:00-15:00', '15:00-17:00', '17:00-19:00', '19:00-21:00'];
const PAY_METHODS = ['cash', 'vodafone_cash', 'orange_cash', 'etisalat_cash', 'instapay'];
const PAY_LABEL = {
  cash: 'كاش عند التسليم',
  vodafone_cash: 'فودافون كاش',
  orange_cash: 'أورنج كاش',
  etisalat_cash: 'اتصالات كاش',
  instapay: 'إنستاباي',
};
const WORKER_SET = ['accepted', 'on_the_way', 'done', 'cancelled'];

/* ------------------------------------------------------------------ errors */
class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message || 'حصلت مشكلة، حاول تاني');
    this.status = status || 500;
    this.code = code || 'server_error';
    this.details = details;
  }
}
const bad = (m, d) => new ApiError(422, 'validation_error', m, d);
const unauth = (m) => new ApiError(401, 'unauthorized', m || 'لازم تسجل دخول الأول.');
const forbidden = (m) => new ApiError(403, 'forbidden', m || 'مش مسموح لك بالإجراء ده.');
const notFound = (m) => new ApiError(404, 'not_found', m || 'مش موجود.');

/* -------------------------------------------------------------------- pii */
function keyCandidates() {
  const out = [];
  const raw = Buffer.from(ENC_KEY, 'utf8');
  if (raw.length === 32) out.push(raw);
  try {
    const b64 = Buffer.from(ENC_KEY, 'base64');
    if (b64.length === 32) out.push(b64);
  } catch {}
  if (/^[0-9a-fA-F]{64}$/.test(ENC_KEY)) out.push(Buffer.from(ENC_KEY, 'hex'));
  out.push(crypto.createHash('sha256').update(ENC_KEY).digest());
  return out;
}
const B64U = (buf) => Buffer.from(buf).toString('base64url');
const unb64u = (s) => Buffer.from(String(s), 'base64url');

function encrypt(plain) {
  if (plain == null || plain === '') return null;
  const key = keyCandidates()[0];
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([c.update(String(plain), 'utf8'), c.final()]);
  return ['v1', B64U(iv), B64U(ct), B64U(c.getAuthTag())].join('.');
}

function decrypt(value) {
  if (!value) return null;
  const parts = String(value).split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return null;
  const iv = unb64u(parts[1]);
  const ct = unb64u(parts[2]);
  const tag = unb64u(parts[3]);
  for (const key of keyCandidates()) {
    try {
      const d = crypto.createDecipheriv('aes-256-gcm', key, iv);
      d.setAuthTag(tag);
      const out = Buffer.concat([d.update(ct), d.final()]);
      return out.toString('utf8');
    } catch {}
  }
  return null;
}

function normPhone(raw) {
  let d = String(raw || '').replace(/[^\d+]/g, '');
  if (d.startsWith('+20')) d = d.slice(3);
  else if (d.startsWith('20') && d.length > 11) d = d.slice(2);
  else if (d.startsWith('0')) d = d.slice(1);
  return '20' + d;
}
function phoneHmac(raw) {
  return crypto.createHmac('sha256', HMAC_KEY).update(normPhone(raw)).digest('hex');
}

/* ------------------------------------------------------------------- http */
function cors(res, origin) {
  const allow = ORIGINS.includes('*') ? '*' : (ORIGINS.includes(origin) ? origin : ORIGINS[0] || '*');
  res.setHeader('Access-Control-Allow-Origin', allow);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type, apikey, x-client-info');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Max-Age', '86400');
}
function send(res, status, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
}
const ok = (res, data, status) => send(res, status || 200, { data });
function fail(res, err) {
  const e = err instanceof ApiError ? err : new ApiError(500, 'server_error', 'حصل خطأ في السيرفر، جرب تاني.');
  if (!(err instanceof ApiError)) console.error('unhandled', err);
  const body = { error: { code: e.code, message: e.message } };
  if (e.details) body.error.details = e.details;
  send(res, e.status, body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 8 * 1024 * 1024) reject(bad('الملف كبير جداً.'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(bad('صيغة الطلب غير صحيحة.'));
      }
    });
    req.on('error', reject);
  });
}

/* --------------------------------------------------------------- supabase */
async function rest(path, opts = {}) {
  const headers = {
    apikey: SB_SECRET,
    Authorization: 'Bearer ' + SB_SECRET,
    'Content-Type': 'application/json',
  };
  if (opts.prefer) headers.Prefer = opts.prefer;
  const res = await fetch(SB_URL + '/rest/v1' + path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body != null ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) {
    const msg = (data && (data.message || data.hint || data.details)) || '';
    throw new ApiError(res.status === 401 || res.status === 403 ? 500 : 500, 'db_error', 'حصل خطأ في السيرفر، جرب تاني.', msg ? [String(msg)] : undefined);
  }
  return data;
}
const sbSelect = (path) => rest(path);
const sbInsert = (table, row) => rest('/' + table, { method: 'POST', body: row, prefer: 'return=representation' });
const sbPatch = (path, patch) => rest(path, { method: 'PATCH', body: patch, prefer: 'return=representation' });
const sbDelete = (path) => rest(path, { method: 'DELETE', prefer: 'return=minimal' });
const eq = (v) => encodeURIComponent(String(v));

async function sbAuth(path, opts = {}) {
  const headers = { apikey: SB_PUBLIC, 'Content-Type': 'application/json' };
  if (opts.token) headers.Authorization = 'Bearer ' + opts.token;
  const res = await fetch(SB_URL + '/auth/v1' + path, {
    method: opts.method || 'POST',
    headers,
    body: opts.body != null ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch {}
  return { status: res.status, data };
}

async function sbAdmin(path, opts = {}) {
  const res = await fetch(SB_URL + '/auth/v1' + path, {
    method: opts.method || 'POST',
    headers: { apikey: SB_SECRET, Authorization: 'Bearer ' + SB_SECRET, 'Content-Type': 'application/json' },
    body: opts.body != null ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch {}
  return { status: res.status, data };
}

async function storageUpload(bucket, path, buffer, mime) {
  const res = await fetch(SB_URL + '/storage/v1/object/' + bucket + '/' + path, {
    method: 'POST',
    headers: {
      apikey: SB_SECRET,
      Authorization: 'Bearer ' + SB_SECRET,
      'Content-Type': mime || 'application/octet-stream',
      'x-upsert': 'true',
    },
    body: buffer,
  });
  if (!res.ok) {
    const t = await res.text();
    throw new ApiError(500, 'storage_error', 'مقدرناش نرفع الملف. جرب تاني.', [t.slice(0, 200)]);
  }
  return path;
}
async function storageSigned(bucket, path, seconds = 3600) {
  const res = await fetch(SB_URL + '/storage/v1/object/sign/' + bucket + '/' + path, {
    method: 'POST',
    headers: { apikey: SB_SECRET, Authorization: 'Bearer ' + SB_SECRET, 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresIn: seconds }),
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const signed = data && data.signedURL;
  return signed ? SB_URL + '/storage/v1' + signed : null;
}

/* ------------------------------------------------------------------- auth */
async function currentUser(req) {
  const header = req.headers.authorization || '';
  const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
  if (!token) throw unauth();
  const { status, data } = await sbAuth('/user', { method: 'GET', token });
  if (status !== 200 || !data || !data.id) throw unauth('الجلسة انتهت، سجل دخول تاني.');
  return { id: data.id, email: data.email, token, meta: data.user_metadata || {} };
}

async function profileOf(id) {
  const rows = await sbSelect('/profiles?select=*&id=eq.' + eq(id) + '&limit=1');
  return (rows && rows[0]) || null;
}

function userView(p) {
  if (!p) return null;
  return {
    id: p.id,
    email: p.email,
    full_name: p.full_name,
    role: p.role,
    governorate: p.governorate,
    avatar_url: p.avatar_url,
    phone: decrypt(p.phone_enc),
  };
}

async function requireProfile(user) {
  let p = await profileOf(user.id);
  if (!p) {
    const row = {
      id: user.id,
      full_name: (user.meta && user.meta.full_name) || (user.email || '').split('@')[0],
      role: 'customer',
      email: user.email,
    };
    const created = await sbInsert('profiles', row);
    p = created && created[0];
  }
  if (!p) throw new ApiError(500, 'server_error', 'مقدرناش نقرأ الحساب.');
  return p;
}

/* ---------------------------------------------------------------- helpers */
function craftView(c) {
  return c ? { id: c.id, slug: c.slug, name_ar: c.name_ar, tagline_ar: c.tagline_ar, icon: c.icon, min_price_egp: c.min_price_egp, sort_order: c.sort_order } : null;
}

async function workerRows(filter) {
  const craftJoin = 'craft:crafts(id,slug,name_ar,tagline_ar,icon,min_price_egp,sort_order)';
  const rows = await sbSelect('/workers?select=*,' + craftJoin + (filter || '') + '&order=rating.desc');
  return rows || [];
}

function workerView(w) {
  return {
    id: w.id,
    full_name: w.full_name || '',
    avatar_url: w.avatar_url || w.photo_url || null,
    craft: w.craft ? { slug: w.craft.slug, name_ar: w.craft.name_ar, icon: w.craft.icon } : null,
    craft_id: w.craft_id,
    headline: w.headline,
    bio: w.bio,
    governorate: w.governorate,
    area: w.area,
    rating: Number(w.rating || 0),
    rating_count: w.rating_count || 0,
    jobs_done: w.jobs_done || 0,
    years_experience: w.years_experience || 0,
    response_minutes: w.response_minutes,
    is_available: w.is_available !== false,
    is_verified: !!w.is_verified,
    min_price_egp: w.min_price_egp || 0,
  };
}

function bookingView(b, opts = {}) {
  const worker = b.worker ? {
    id: b.worker.id,
    full_name: b.worker.full_name,
    craft: b.worker.craft ? { slug: b.worker.craft.slug, name_ar: b.worker.craft.name_ar, icon: b.worker.craft.icon } : null,
    area: b.worker.area,
    governorate: b.worker.governorate,
  } : null;
  const out = {
    id: b.id,
    code: b.code,
    status: b.status,
    payment_method: b.payment_method,
    payment_status: b.payment_status || 'unpaid',
    scheduled_date: b.scheduled_date,
    scheduled_slot: b.scheduled_slot,
    price_egp: b.service_price_egp,
    fee_egp: b.booking_fee_egp,
    total_egp: b.total_egp != null ? b.total_egp : b.service_price_egp,
    final_price_egp: b.final_price_egp,
    address: decrypt(b.address_text_enc),
    description: b.description,
    created_at: b.created_at,
    accepted_at: b.accepted_at,
    completed_at: b.completed_at,
    cancelled_at: b.cancelled_at,
    cancel_reason: b.cancel_reason,
    worker,
    review: b.review || null,
    events: b.events || [],
  };
  if (opts.customer) out.customer = b.customer || null;
  return out;
}

async function bookingById(id) {
  const rows = await sbSelect('/bookings?select=*,worker:workers(id,full_name,area,governorate,craft:crafts(slug,name_ar,icon)),customer:profiles!bookings_customer_id_fkey(id,full_name,email,phone_enc)&id=eq.' + eq(id) + '&limit=1');
  return (rows && rows[0]) || null;
}

async function bookingDetail(id, forWorker) {
  const b = await bookingById(id);
  if (!b) throw notFound('الحجز مش موجود.');
  const [events, review] = await Promise.all([
    sbSelect('/booking_events?select=status,note,created_at&booking_id=eq.' + eq(id) + '&order=created_at.asc'),
    sbSelect('/reviews?select=id,rating,comment,created_at&booking_id=eq.' + eq(id) + '&limit=1'),
  ]);
  b.events = events || [];
  b.review = (review && review[0]) || null;
  if (b.customer) b.customer = { id: b.customer.id, full_name: b.customer.full_name, phone: decrypt(b.customer.phone_enc) };
  return bookingView(b, { customer: !!forWorker });
}

async function addEvent(bookingId, status, note, actorId) {
  try {
    await sbInsert('booking_events', { booking_id: bookingId, status, note: note || null, actor_id: actorId || null });
  } catch (e) {
    console.error('event insert failed', e.message);
  }
}

function code() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return 'MSL-' + out;
}

function requireFields(body, fields) {
  const missing = fields.filter((f) => body[f] == null || String(body[f]).trim() === '');
  if (missing.length) throw bad('فيه بيانات ناقصة.', missing);
}

async function settings() {
  const rows = await sbSelect('/platform_settings?select=booking_fee_egp&id=eq.true&limit=1');
  return { booking_fee_egp: (rows && rows[0] && rows[0].booking_fee_egp) || 0 };
}

async function workerForProfile(profileId) {
  const rows = await sbSelect('/workers?select=*,craft:crafts(id,slug,name_ar,tagline_ar,icon,min_price_egp,sort_order)&id=eq.' + eq(profileId) + '&limit=1');
  return (rows && rows[0]) || null;
}

/* ---------------------------------------------------------------- routes */
const routes = [];
const route = (method, pattern, handler, opts = {}) => routes.push({ method, pattern, handler, opts });

/* health */
route('GET', /^\/health$/, async () => ({ ok: true, service: 'moslehathy-api', ts: new Date().toISOString() }), { public: true });

/* crafts */
route('GET', /^\/crafts$/, async () => {
  const rows = await sbSelect('/crafts?select=*&is_active=eq.true&order=sort_order.asc');
  return (rows || []).map(craftView);
}, { public: true });

/* workers */
route('GET', /^\/workers$/, async (ctx) => {
  const params = ctx.query;
  const parts = [];
  if (params.craft) {
    const cr = await sbSelect('/crafts?select=id&slug=eq.' + eq(params.craft) + '&limit=1');
    if (!cr || !cr.length) return [];
    parts.push('craft_id=eq.' + eq(cr[0].id));
  }
  if (params.governorate) parts.push('governorate=eq.' + eq(params.governorate));
  const filter = parts.length ? '&' + parts.join('&') : '';
  let rows = await workerRows(filter + (filter ? '&' : '&') + 'is_verified=eq.true&is_available=eq.true');
  const q = (params.q || '').trim();
  if (q) {
    rows = rows.filter((w) => [w.full_name, w.craft && w.craft.name_ar, w.area, w.governorate, w.headline]
      .filter(Boolean).join(' ').includes(q));
  }
  return rows.map(workerView);
}, { public: true });

route('GET', /^\/workers\/([^/]+)$/, async (ctx) => {
  const id = ctx.params[0];
  const w = await workerForProfile(id);
  if (!w) throw notFound('الفني مش موجود.');
  const [services, portfolio, availability, reviews] = await Promise.all([
    sbSelect('/worker_services?select=id,title_ar,price_egp,sort_order&worker_id=eq.' + eq(id) + '&order=sort_order.asc'),
    sbSelect('/portfolio?select=id,caption,sort_order&worker_id=eq.' + eq(id) + '&order=sort_order.asc'),
    sbSelect('/availability?select=weekday,start_time,end_time&worker_id=eq.' + eq(id) + '&is_active=eq.true&order=weekday.asc'),
    sbSelect('/reviews?select=rating,comment,created_at,customer:profiles!reviews_customer_id_fkey(full_name)&worker_id=eq.' + eq(id) + '&is_visible=eq.true&order=created_at.desc&limit=10'),
  ]);
  return {
    ...workerView(w),
    services: (services || []).map((s) => ({ id: s.id, title_ar: s.title_ar, price_egp: s.price_egp })),
    portfolio: (portfolio || []).map((p) => ({ id: p.id, caption: p.caption })),
    availability: availability || [],
    reviews: (reviews || []).map((r) => ({
      rating: r.rating,
      comment: r.comment,
      created_at: r.created_at,
      customer_name: (r.customer && r.customer.full_name) || 'عميل',
    })),
  };
}, { public: true });

/* auth */
route('POST', /^\/auth\/register$/, async (ctx) => {
  const body = ctx.body;
  requireFields(body, ['full_name', 'email', 'password', 'phone']);
  const email = String(body.email).trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw bad('الإيميل مش صحيح.', ['email']);
  if (String(body.password).length < 6) throw bad('كلمة السر لازم 6 حروف على الأقل.', ['password']);
  const phone = normPhone(body.phone);
  if (phone.length < 11) throw bad('رقم الموبايل مش صحيح.', ['phone']);
  const hmac = phoneHmac(body.phone);
  const dup = await sbSelect('/profiles?select=id&phone_hmac=eq.' + eq(hmac) + '&limit=1');
  if (dup && dup.length) throw new ApiError(409, 'phone_taken', 'رقم الموبايل مستخدم في حساب تاني.');
  const role = (body.role === 'worker' || body.role === 'technician') ? 'worker' : 'customer';
  const created = await sbAdmin('/admin/users', {
    body: { email, password: body.password, email_confirm: !CONFIRM_EMAIL, user_metadata: { full_name: body.full_name } },
  });
  if (created.status >= 400 || !created.data || !created.data.id) {
    const msg = (created.data && (created.data.msg || created.data.message)) || '';
    if (/already|registered|exists/i.test(msg)) throw new ApiError(409, 'email_taken', 'الإيميل ده مسجل قبل كده. جرّب تسجيل الدخول.');
    throw new ApiError(400, 'signup_failed', 'مقدرناش نعمل الحساب. جرّب تاني.', msg ? [msg] : undefined);
  }
  const profile = {
    id: created.data.id,
    full_name: body.full_name,
    email,
    role,
    governorate: body.governorate || null,
    phone_enc: encrypt(body.phone),
    phone_hmac: hmac,
  };
  await sbInsert('profiles', profile);
  const login = await sbAuth('/token?grant_type=password', { body: { email, password: body.password } });
  if (login.status !== 200 || !login.data || !login.data.access_token) {
    return { requires_confirmation: true, user: userView({ ...profile }) };
  }
  return {
    requires_confirmation: false,
    access_token: login.data.access_token,
    refresh_token: login.data.refresh_token,
    expires_at: login.data.expires_at,
    user: userView({ ...profile }),
  };
}, { public: true });

route('POST', /^\/auth\/login$/, async (ctx) => {
  requireFields(ctx.body, ['email', 'password']);
  const email = String(ctx.body.email).trim().toLowerCase();
  const out = await sbAuth('/token?grant_type=password', { body: { email, password: ctx.body.password } });
  if (out.status !== 200 || !out.data || !out.data.access_token) {
    throw new ApiError(401, 'invalid_credentials', 'الإيميل أو كلمة السر غلط.');
  }
  const p = await profileOf(out.data.user.id);
  return {
    access_token: out.data.access_token,
    refresh_token: out.data.refresh_token,
    expires_at: out.data.expires_at,
    user: userView(p || { id: out.data.user.id, email, full_name: (out.data.user.user_metadata || {}).full_name, role: 'customer' }),
  };
}, { public: true });

route('POST', /^\/auth\/refresh$/, async (ctx) => {
  requireFields(ctx.body, ['refresh_token']);
  const out = await sbAuth('/token?grant_type=refresh_token', { body: { refresh_token: ctx.body.refresh_token } });
  if (out.status !== 200 || !out.data || !out.data.access_token) throw unauth('الجلسة انتهت، سجل دخول تاني.');
  return { access_token: out.data.access_token, refresh_token: out.data.refresh_token, expires_at: out.data.expires_at };
}, { public: true });

route('GET', /^\/auth\/google\/start$/, async (ctx) => {
  const redirect = ctx.query.redirect_to || '';
  const url = SB_URL + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(redirect);
  return { url };
}, { public: true });

/* me */
route('GET', /^\/me$/, async (ctx) => {
  const p = await requireProfile(ctx.user);
  return userView(p);
});

route('PATCH', /^\/me$/, async (ctx) => {
  const p = await requireProfile(ctx.user);
  const patch = {};
  if (ctx.body.full_name != null) {
    if (String(ctx.body.full_name).trim().length < 3) throw bad('الاسم قصير جداً.', ['full_name']);
    patch.full_name = String(ctx.body.full_name).trim();
  }
  if (ctx.body.governorate != null) patch.governorate = String(ctx.body.governorate);
  if (ctx.body.phone != null) {
    patch.phone_enc = encrypt(ctx.body.phone);
    patch.phone_hmac = phoneHmac(ctx.body.phone);
  }
  patch.updated_at = new Date().toISOString();
  const rows = await sbPatch('/profiles?id=eq.' + eq(p.id), patch);
  return userView((rows && rows[0]) || { ...p, ...patch });
});

/* addresses */
route('GET', /^\/addresses$/, async (ctx) => {
  const rows = await sbSelect('/addresses?select=*&profile_id=eq.' + eq(ctx.user.id) + '&order=is_default.desc,created_at.desc');
  return (rows || []).map((a) => ({ id: a.id, label: a.label, line: decrypt(a.line_enc), area: a.area, city: a.city, is_default: a.is_default }));
});

route('POST', /^\/addresses$/, async (ctx) => {
  requireFields(ctx.body, ['line']);
  const row = {
    profile_id: ctx.user.id,
    label: ctx.body.label || 'العنوان',
    line_enc: encrypt(ctx.body.line),
    area: ctx.body.area || '',
    city: ctx.body.city || '',
    is_default: !!ctx.body.is_default,
  };
  const rows = await sbInsert('addresses', row);
  const a = rows && rows[0];
  return a ? { id: a.id, label: a.label, line: decrypt(a.line_enc), area: a.area, city: a.city, is_default: a.is_default } : null;
});

route('DELETE', /^\/addresses\/([^/]+)$/, async (ctx) => {
  const rows = await sbSelect('/addresses?select=id,profile_id&id=eq.' + eq(ctx.params[0]) + '&limit=1');
  const a = rows && rows[0];
  if (!a) throw notFound('العنوان مش موجود.');
  if (a.profile_id !== ctx.user.id) throw forbidden();
  await sbDelete('/addresses?id=eq.' + eq(a.id));
  return { ok: true };
});

/* bookings — customer */
route('GET', /^\/bookings$/, async (ctx) => {
  const rows = await sbSelect('/bookings?select=*,worker:workers(id,full_name,area,governorate,craft:crafts(slug,name_ar,icon))&customer_id=eq.' + eq(ctx.user.id) + '&order=created_at.desc');
  const out = [];
  for (const b of rows || []) out.push(await bookingDetail(b.id, false));
  return out;
});

route('POST', /^\/bookings$/, async (ctx) => {
  const b = ctx.body;
  requireFields(b, ['worker_id', 'address_text', 'scheduled_date', 'scheduled_slot']);
  if (!SLOTS.includes(String(b.scheduled_slot))) throw bad('الميعاد مش صحيح.', ['scheduled_slot']);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.scheduled_date))) throw bad('التاريخ مش صحيح.', ['scheduled_date']);
  const w = await workerForProfile(b.worker_id);
  if (!w) throw notFound('الفني مش موجود.');
  const cfg = await settings();
  const price = b.service_price_egp != null ? Number(b.service_price_egp) : Number(w.min_price_egp || 0);
  const row = {
    customer_id: ctx.user.id,
    worker_id: w.id,
    service_id: b.service_id || null,
    address_text_enc: encrypt(b.address_text),
    description: b.description || null,
    scheduled_date: b.scheduled_date,
    scheduled_slot: b.scheduled_slot,
    status: 'waiting',
    payment_method: PAY_METHODS.includes(b.payment_method) ? b.payment_method : 'cash',
    payment_status: 'unpaid',
    service_price_egp: price,
    booking_fee_egp: cfg.booking_fee_egp,
    code: code(),
  };
  const created = await sbInsert('bookings', row);
  const saved = created && created[0];
  if (!saved) throw new ApiError(500, 'server_error', 'مقدرناش نحفظ الحجز.');
  await addEvent(saved.id, 'waiting', 'تم إنشاء الطلب', ctx.user.id);
  return bookingDetail(saved.id, false);
});

route('GET', /^\/bookings\/([^/]+)$/, async (ctx) => {
  const b = await bookingById(ctx.params[0]);
  if (!b) throw notFound('الحجز مش موجود.');
  if (b.customer_id !== ctx.user.id && b.worker_id !== ctx.user.id) throw forbidden();
  return bookingDetail(b.id, b.worker_id === ctx.user.id);
});

route('POST', /^\/bookings\/([^/]+)\/status$/, async (ctx) => {
  const status = String(ctx.body.status || '');
  const b = await bookingById(ctx.params[0]);
  if (!b) throw notFound('الحجز مش موجود.');
  const isCustomer = b.customer_id === ctx.user.id;
  const isWorker = b.worker_id === ctx.user.id;
  if (!isCustomer && !isWorker) throw forbidden();
  const next = {};
  if (status === 'cancelled') {
    if (!['waiting', 'accepted'].includes(b.status)) throw bad('مش ممكن تلغي الطلب في الحالة دي.');
    next.status = 'cancelled';
    next.cancelled_at = new Date().toISOString();
    next.cancel_reason = ctx.body.note || null;
  } else if (WORKER_SET.includes(status)) {
    if (!isWorker) throw forbidden('تغيير حالة الطلب من حق الفني.');
    if (status === 'accepted' && b.status !== 'waiting') throw bad('الطلب مش متاح للقبول.');
    if (status === 'on_the_way' && b.status !== 'accepted') throw bad('لازم تقبل الطلب الأول.');
    if (status === 'done' && !['accepted', 'on_the_way'].includes(b.status)) throw bad('لازم تبدأ الشغل الأول.');
    next.status = status;
    if (status === 'accepted') next.accepted_at = new Date().toISOString();
    if (status === 'done') next.completed_at = new Date().toISOString();
  } else {
    throw bad('الحالة مش صحيحة.', ['status']);
  }
  await sbPatch('/bookings?id=eq.' + eq(b.id), next);
  await addEvent(b.id, next.status, ctx.body.note || null, ctx.user.id);
  return bookingDetail(b.id, isWorker);
});

route('POST', /^\/bookings\/([^/]+)\/review$/, async (ctx) => {
  const b = await bookingById(ctx.params[0]);
  if (!b) throw notFound('الحجز مش موجود.');
  if (b.customer_id !== ctx.user.id) throw forbidden();
  if (b.status !== 'done') throw bad('التقييم بعد إتمام الشغل.');
  const rating = Number(ctx.body.rating);
  if (!(rating >= 1 && rating <= 5)) throw bad('التقييم من 1 لـ 5.', ['rating']);
  const existing = await sbSelect('/reviews?select=id&booking_id=eq.' + eq(b.id) + '&limit=1');
  if (existing && existing.length) throw bad('قيّمت الشغل ده قبل كده.');
  await sbInsert('reviews', {
    booking_id: b.id,
    customer_id: ctx.user.id,
    worker_id: b.worker_id,
    rating,
    comment: ctx.body.comment || null,
  });
  const all = await sbSelect('/reviews?select=rating&worker_id=eq.' + eq(b.worker_id));
  const count = (all || []).length;
  const avg = count ? (all.reduce((s, r) => s + Number(r.rating || 0), 0) / count) : rating;
  const workerRow = await workerForProfile(b.worker_id);
  const jobs = Number((workerRow && workerRow.jobs_done) || 0) + 1;
  await sbPatch('/workers?id=eq.' + eq(b.worker_id), { rating: Math.round(avg * 100) / 100, rating_count: count, jobs_done: jobs });
  return { ok: true, rating: Math.round(avg * 100) / 100, rating_count: count };
});

/* payments */
route('GET', /^\/bookings\/([^/]+)\/payment$/, async (ctx) => {
  const b = await bookingById(ctx.params[0]);
  if (!b) throw notFound('الحجز مش موجود.');
  if (b.customer_id !== ctx.user.id && b.worker_id !== ctx.user.id) throw forbidden();
  const methods = await sbSelect('/worker_payment_methods?select=method,number_enc,holder_name&worker_id=eq.' + eq(b.worker_id) + '&is_active=eq.true');
  const proof = b.payment_proof_path ? await storageSigned('payment-proofs', b.payment_proof_path) : null;
  return {
    booking_id: b.id,
    method: b.payment_method,
    status: b.payment_status || 'unpaid',
    total_egp: b.total_egp != null ? b.total_egp : b.service_price_egp,
    final_price_egp: b.final_price_egp,
    proof_url: proof,
    claimed_at: b.payment_claimed_at,
    confirmed_at: b.payment_confirmed_at,
    methods: (methods || []).map((m) => ({ method: m.method, number: decrypt(m.number_enc), holder_name: m.holder_name })),
  };
});

route('POST', /^\/bookings\/([^/]+)\/payment\/proof$/, async (ctx) => {
  const b = await bookingById(ctx.params[0]);
  if (!b) throw notFound('الحجز مش موجود.');
  if (b.customer_id !== ctx.user.id) throw forbidden();
  if (!['done'].includes(b.status)) throw bad('الدفع بعد إتمام الشغل.');
  const method = PAY_METHODS.includes(ctx.body.method) ? ctx.body.method : b.payment_method;
  let path = null;
  if (ctx.body.image_base64) {
    const raw = String(ctx.body.image_base64).replace(/^data:[^;]+;base64,/, '');
    const buf = Buffer.from(raw, 'base64');
    if (buf.length > 6 * 1024 * 1024) throw bad('الصورة كبيرة. جرّب صورة أصغر.');
    const ext = (ctx.body.mime || 'image/jpeg').includes('png') ? 'png' : 'jpg';
    path = b.id + '/' + Date.now() + '.' + ext;
    await storageUpload('payment-proofs', path, buf, ctx.body.mime || 'image/jpeg');
  }
  const patch = {
    payment_method: method,
    payment_status: 'claimed',
    payment_claimed_at: new Date().toISOString(),
  };
  if (path) patch.payment_proof_path = path;
  await sbPatch('/bookings?id=eq.' + eq(b.id), patch);
  await addEvent(b.id, 'done', 'العميل أكد التحويل', ctx.user.id);
  return { ok: true, status: 'claimed' };
});

route('POST', /^\/bookings\/([^/]+)\/payment\/confirm$/, async (ctx) => {
  const b = await bookingById(ctx.params[0]);
  if (!b) throw notFound('الحجز مش موجود.');
  if (b.worker_id !== ctx.user.id) throw forbidden();
  if (b.status !== 'done') throw bad('الحجز لسه ما خلصش.');
  const patch = { payment_status: 'confirmed', payment_confirmed_at: new Date().toISOString() };
  if (ctx.body.final_price_egp != null) patch.final_price_egp = Number(ctx.body.final_price_egp);
  await sbPatch('/bookings?id=eq.' + eq(b.id), patch);
  await addEvent(b.id, 'done', 'الفني أكد استلام المبلغ', ctx.user.id);
  return { ok: true, status: 'confirmed' };
});

/* worker side */
route('GET', /^\/worker\/me$/, async (ctx) => {
  const p = await requireProfile(ctx.user);
  const w = await workerForProfile(p.id);
  const methods = w ? await sbSelect('/worker_payment_methods?select=method,number_enc,holder_name,is_active&worker_id=eq.' + eq(p.id)) : [];
  const services = w ? await sbSelect('/worker_services?select=id,title_ar,price_egp&worker_id=eq.' + eq(p.id) + '&order=sort_order.asc') : [];
  const counts = { waiting: 0, active: 0, done: 0 };
  if (w) {
    const rows = await sbSelect('/bookings?select=status&worker_id=eq.' + eq(p.id));
    for (const r of rows || []) {
      if (r.status === 'waiting') counts.waiting += 1;
      else if (['accepted', 'on_the_way'].includes(r.status)) counts.active += 1;
      else if (r.status === 'done') counts.done += 1;
    }
  }
  return {
    profile: userView(p),
    worker: w ? { ...workerView(w), craft_id: w.craft_id } : null,
    needs_profile: !w,
    services: services || [],
    payment_methods: (methods || []).map((m) => ({ method: m.method, number: decrypt(m.number_enc), holder_name: m.holder_name })),
    counts,
  };
});

route('PATCH', /^\/worker\/me$/, async (ctx) => {
  const p = await requireProfile(ctx.user);
  const b = ctx.body;
  let w = await workerForProfile(p.id);
  const craft = b.craft_slug ? (await sbSelect('/crafts?select=id,slug&slug=eq.' + eq(b.craft_slug) + '&limit=1'))[0] : null;
  if (b.craft_slug && !craft) throw bad('القسم مش موجود.', ['craft_slug']);
  if (!w) {
    let craftObj = craft;
    if (!craftObj) {
      const activeCrafts = await sbSelect('/crafts?select=id,slug&is_active=eq.true&order=sort_order.asc&limit=1');
      craftObj = activeCrafts && activeCrafts[0];
    }
    if (!craftObj) throw bad('لا يوجد أقسام متاحة حالياً.', ['craft_slug']);

    const fullName = (b.full_name && String(b.full_name).trim()) || p.full_name || 'صنايعي';
    const governorate = (b.governorate && String(b.governorate).trim()) || p.governorate || 'القاهرة';
    const area = (b.area && String(b.area).trim()) || 'المنطقة الرئيسية';

    const row = {
      id: p.id,
      craft_id: craftObj.id,
      full_name: fullName,
      area: area,
      governorate: governorate,
      headline: b.headline || null,
      bio: b.bio || null,
      min_price_egp: b.min_price_egp != null ? Number(b.min_price_egp) : 0,
      is_available: true,
      is_verified: false,
    };
    const created = await sbInsert('workers', row);
    w = created && created[0];
    if (p.role !== 'worker') await sbPatch('/profiles?id=eq.' + eq(p.id), { role: 'worker' });
  } else {
    const patch = {};
    if (b.full_name != null) {
      patch.full_name = b.full_name;
      await sbPatch('/profiles?id=eq.' + eq(p.id), { full_name: b.full_name });
    }
    if (b.area != null) patch.area = b.area;
    if (b.governorate != null) patch.governorate = b.governorate;
    if (b.headline != null) patch.headline = b.headline;
    if (b.bio != null) patch.bio = b.bio;
    if (b.min_price_egp != null) patch.min_price_egp = Number(b.min_price_egp);
    if (b.is_available != null) patch.is_available = !!b.is_available;
    if (craft) patch.craft_id = craft.id;
    patch.updated_at = new Date().toISOString();
    const rows = await sbPatch('/workers?id=eq.' + eq(p.id), patch);
    w = (rows && rows[0]) || w;
  }
  return { worker: w ? workerView(w) : null, needs_profile: !w };
});

route('GET', /^\/worker\/requests$/, async (ctx) => {
  const rows = await sbSelect('/bookings?select=*,worker:workers(id,full_name,area,governorate,craft:crafts(slug,name_ar,icon)),customer:profiles!bookings_customer_id_fkey(id,full_name,phone_enc)&worker_id=eq.' + eq(ctx.user.id) + '&status=eq.waiting&order=created_at.asc');
  const out = [];
  for (const b of rows || []) out.push(await bookingDetail(b.id, true));
  return out;
});

route('GET', /^\/worker\/jobs$/, async (ctx) => {
  const rows = await sbSelect('/bookings?select=id&worker_id=eq.' + eq(ctx.user.id) + '&status=in.(accepted,on_the_way)&order=created_at.asc');
  const out = [];
  for (const b of rows || []) out.push(await bookingDetail(b.id, true));
  return out;
});

route('GET', /^\/worker\/history$/, async (ctx) => {
  const rows = await sbSelect('/bookings?select=id&worker_id=eq.' + eq(ctx.user.id) + '&status=in.(done,cancelled)&order=created_at.desc&limit=100');
  const out = [];
  for (const b of rows || []) out.push(await bookingDetail(b.id, true));
  return out;
});

route('POST', /^\/worker\/payment-methods$/, async (ctx) => {
  requireFields(ctx.body, ['method', 'number']);
  if (!PAY_METHODS.includes(ctx.body.method)) throw bad('طريقة الدفع مش صحيحة.', ['method']);
  const rows = await sbSelect('/worker_payment_methods?select=id&worker_id=eq.' + eq(ctx.user.id) + '&method=eq.' + eq(ctx.body.method) + '&limit=1');
  const row = { number_enc: encrypt(ctx.body.number), holder_name: ctx.body.holder_name || null, is_active: true };
  if (rows && rows[0]) await sbPatch('/worker_payment_methods?id=eq.' + eq(rows[0].id), row);
  else await sbInsert('worker_payment_methods', { worker_id: ctx.user.id, method: ctx.body.method, ...row });
  return { ok: true };
});

/* admin */
route('GET', /^\/admin\/overview$/, async (ctx) => {
  await requireAdmin(ctx.user);
  const [bookings, workers, profiles] = await Promise.all([
    sbSelect('/bookings?select=status'),
    sbSelect('/workers?select=id'),
    sbSelect('/profiles?select=id'),
  ]);
  return {
    bookings: (bookings || []).length,
    workers: (workers || []).length,
    customers: (profiles || []).length,
    pending_bookings: (bookings || []).filter((b) => b.status === 'waiting').length,
  };
});

route('GET', /^\/admin\/workers$/, async (ctx) => {
  await requireAdmin(ctx.user);
  return (await workerRows('')).map(workerView);
});

route('GET', /^\/admin\/bookings$/, async (ctx) => {
  await requireAdmin(ctx.user);
  const rows = await sbSelect('/bookings?select=id&order=created_at.desc&limit=200');
  const out = [];
  for (const b of rows || []) out.push(await bookingDetail(b.id, true));
  return out;
});

route('PATCH', /^\/admin\/workers\/([^/]+)$/, async (ctx) => {
  await requireAdmin(ctx.user);
  const patch = {};
  ['is_verified', 'is_available'].forEach((k) => { if (ctx.body[k] != null) patch[k] = !!ctx.body[k]; });
  if (ctx.body.headline != null) patch.headline = ctx.body.headline;
  const rows = await sbPatch('/workers?id=eq.' + eq(ctx.params[0]), patch);
  return rows && rows[0] ? workerView(rows[0]) : { ok: true };
});

async function requireAdmin(user) {
  const p = await requireProfile(user);
  if (p.role !== 'admin') throw forbidden();
  return p;
}

/* --------------------------------------------------------------- dispatch */
function parseUrl(req) {
  const url = new URL(req.url, 'https://api.local');
  let path = url.searchParams.get('p') || url.pathname;
  if (!path.startsWith('/')) path = '/' + path;
  path = path.replace(/^\/api\/index(\.js)?/, '') || '/';
  path = path.replace(/^\/api(\/|$)/, '/');
  path = path.replace(/\/+$/, '') || '/';
  const query = {};
  url.searchParams.forEach((v, k) => { if (k !== 'p') query[k] = v; });
  return { path, query };
}

module.exports = async (req, res) => {
  cors(res, req.headers.origin);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }
  const { path, query } = parseUrl(req);
  try {
    for (const r of routes) {
      if (r.method !== req.method) continue;
      const m = r.pattern.exec(path);
      if (!m) continue;
      const ctx = { req, res, params: m.slice(1), query, body: {} };
      if (['POST', 'PATCH', 'PUT'].includes(req.method)) ctx.body = await readBody(req);
      if (!r.opts.public) ctx.user = await currentUser(req);
      const data = await r.handler(ctx);
      return ok(res, data);
    }
    throw notFound('المسار مش موجود.');
  } catch (err) {
    return fail(res, err);
  }
};
