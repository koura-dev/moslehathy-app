# المصلحتي — تطبيق الموبايل (Expo + TypeScript)

نسخة موبايل من موقع المصلحتي (https://koura-dev.github.io/moslehathy/) على نفس الباك اند الحي.

- **الـAPI:** `https://moslehathy-api.vercel.app` (Node + Supabase)
- **الهوية:** كحلي `#0F172A` + برتقالي `#F97316`، خط Tajawal، عربي RTL بالكامل، أرقام لاتيني.
- **الوضع الليلي:** يتبع إعداد الموبايل تلقائيًا (`userInterfaceStyle: automatic`).

## التشغيل

```bash
npm install
npx expo start          # افتح الكود على Expo Go
npx expo start --web    # نسخة ويب للاختبار السريع
```

## الشاشات

| # | الشاشة | الملف | الـendpoint |
|---|--------|-------|-------------|
| 1 | سبلاش | `src/screens/Splash.tsx` | — |
| 2 | تسجيل الدخول | `src/screens/Login.tsx` | `POST /auth/login` |
| 3 | حساب جديد | `src/screens/Signup.tsx` | `POST /auth/register` |
| 4 | الرئيسية | `src/screens/Home.tsx` | `GET /crafts`, `GET /workers` |
| 5 | الخدمات | `src/screens/Services.tsx` | `GET /crafts` |
| 6 | الفنيين + الفلترة | `src/screens/Pros.tsx` | `GET /workers` |
| 7 | صفحة الفني | `src/screens/Pro.tsx` | `GET /workers/:id` |
| 8 | الحجز | `src/screens/Booking.tsx` | `POST /bookings` |
| 9 | طلباتي | `src/screens/Orders.tsx` | `GET /bookings`, `POST /bookings/:id/status` |
| 10 | التقييم | `src/screens/Review.tsx` | `POST /bookings/:id/review` |
| 11 | حسابي | `src/screens/Profile.tsx` | `GET /me`, `PATCH /me` |
| 12 | تواصل معنا | `src/screens/Contact.tsx` | — (واتساب/إيميل) |

## البنية

```
src/
  api/client.ts        عميل الـAPI (نفس عقد الموقع: Bearer + {data} + {error:{code,message}})
  store/auth.tsx       الجلسة (expo-secure-store على الموبايل، localStorage على الويب)
  theme/tokens.ts      ألوان وأحجام وخطوط الموقع حرفيًا
  theme/ThemeContext   الوضع الليلي/النهاري
  components/Icon.tsx  ٣٤ أيقونة منقولة من SVG sprite بتاع الموقع نفسه
  ui/kit.tsx           أزرار، كروت، شيبس، نجوم، حقول، توست، حالات فاضي/تحميل
  ui/Screen.tsx        الهيدر + الإطار المشترك
  screens/             الشاشات
  nav.tsx              تابات سفلية + ستاك
```

## بناء APK من غير حساب Expo

الريبو فيه `.github/workflows/android-apk.yml`: ترفع الكود على GitHub، وتشغّل الـworkflow من تبويب Actions، وهيديك APK جاهز للتركيب (debug) كـartifact — من غير EAS ولا حساب Expo.

## ملاحظات

- مفاتيح: مفيش أي مفتاح سري في الكود — بس `API_BASE` والمفتاح العام `sb_publishable_…` (نفس اللي في `config.js` بتاع الموقع).
- **جوجل:** زرار «الدخول بجوجل» موجود وشكله جاهز، لكن `/auth/google/start` بيجبر الـredirect على `https://koura-dev.github.io/moslehathy/` ومش بيحترم `redirect_to`، فالتطبيق مش يقدر يستلم التوكن. لما الـbackend يسمح بـ`moslehathy://auth` (أو Supabase يضيفه في Redirect URLs) يتوصل الزرار بـ`expo-auth-session` + `POST /auth/google/session`.
- **APK:** لسه محتاج حساب Expo/EAS. `eas build -p android --profile preview` بعد `eas login`.
