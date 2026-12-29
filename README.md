# المصلحتي — El-Moslehathy

خدمات منزلية: عميل يطلب صنايعي، وصنايعي يستقبل الطلب وينفذه.

## المحتويات

| المسار | إيه هو |
|---|---|
| `server/` | الـAPI (Node، من غير أي مكتبات) — عميل + صنايعي. ده اللي متوصل بـVercel project `moslehathy-api`. |
| `apps/customer/` | تطبيق العميل (Expo / React Native). package: `com.koura.moslehathy` |
| `apps/technician/` | تطبيق الصنايعي (Expo / React Native). package: `com.koura.moslehathy.technician` |

الموقع (HTML/CSS/JS) في ريبو تاني: `koura-dev/moslehathy`، وبيتكلم مع نفس الـAPI.

## الـAPI

- كل الردود JSON: `{ "data": ... }` أو `{ "error": { code, message, details } }`
- المصادقة: `Authorization: Bearer <access_token>` (Supabase Auth)
- مفاتيح البيئة: `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `DATA_ENC_KEY`, `DATA_HMAC_KEY`, `ALLOWED_ORIGINS`, `REQUIRE_EMAIL_CONFIRM`
- بيانات المستخدمين الحساسة (أرقام الموبايل، العناوين، أرقام المحافظ) متشفّرة AES-256-GCM، والبحث برقم الموبايل بـHMAC.

### مسارات العميل

| method | path | ملاحظات |
|---|---|---|
| GET | `/health` | فحص سريع |
| GET | `/crafts` | الأقسام |
| GET | `/workers?craft=&governorate=&q=` | قائمة الصنايعية |
| GET | `/workers/:id` | تفاصيل + خدمات + معرض + مواعيد + تقييمات |
| POST | `/auth/register` | `{ full_name, email, password, phone, governorate, role? }` |
| POST | `/auth/login` | `{ email, password }` |
| POST | `/auth/refresh` | `{ refresh_token }` |
| GET/PATCH | `/me` | الحساب |
| GET/POST | `/addresses` , DELETE `/addresses/:id` | العناوين |
| GET/POST | `/bookings` | إنشاء طلب / طلباتي |
| GET | `/bookings/:id` | تفاصيل الطلب |
| POST | `/bookings/:id/status` | العميل: `cancelled` فقط |
| POST | `/bookings/:id/review` | تقييم بعد `done` — بيحدّث تقييم الصنايعي |
| GET | `/bookings/:id/payment` | طرق دفع الصنايعي + حالة الدفع |
| POST | `/bookings/:id/payment/proof` | العميل يرفع إثبات التحويل `{ method, image_base64, mime }` |
| POST | `/bookings/:id/payment/confirm` | الصنايعي يأكد استلام المبلغ |

### مسارات الصنايعي

| method | path | ملاحظات |
|---|---|---|
| GET | `/worker/me` | البروفايل + الخدمات + أرقام المحافظ + العدادات |
| PATCH | `/worker/me` | إنشاء/تعديل بروفايل الصنايعي (`craft_slug`, `area`, `governorate`, `headline`, `bio`, `min_price_egp`, `is_available`) |
| GET | `/worker/requests` | الطلبات الجديدة (`waiting`) |
| GET | `/worker/jobs` | الشغل الجاري (`accepted`, `on_the_way`) |
| GET | `/worker/history` | المنتهي (`done`, `cancelled`) |
| POST | `/bookings/:id/status` | الصنايعي: `accepted` / `on_the_way` / `done` / `cancelled` |
| POST | `/worker/payment-methods` | `{ method, number, holder_name }` — فودافون/أورنج/اتصالات كاش/إنستاباي |

### الدفع

العميل بيدفع للصنايعي مباشرة: كاش عند التسليم، أو تحويل على فودافون كاش / أورنج كاش / اتصالات كاش / إنستاباي.
بعد ما الصنايعي يعلّم الشغل `done`، العميل بيشوف أرقام الصنايعي ويحوّل ويرفع صورة الإثبات (`payment_status = claimed`)،
والصنايعي يأكد الاستلام (`confirmed`). مفيش كروت ومفيش أرقام سرية.

## تشغيل

```bash
cd server && node api/index.js   # محلياً عبر أي runtime بيقرأ process.env
cd apps/customer && npm install && npx expo start
cd apps/technician && npm install && npx expo start
```
