# UstaHub — Xizmatlar Marketplace Platformasi

UstaHub — O‘zbekiston bozori uchun yaratilgan zamonaviy xizmatlar marketplace platformasi. Mijozlar ishonchli mutaxassislarni qidirishi, portfolio va sharhlarni tekshirishi, bosqichma-bosqich buyurtma berishi, real vaqt rejimida muloqot qilishi va Gemini AI yordamchisidan maslahat olishi mumkin.

## Asosiy imkoniyatlar

- **Ommaviy kataloglar**: Bosh sahifa, Xizmatlar, Kategoriyalar, Mutaxassislar katalogi, Mutaxassis profili, Interaktiv O‘zbekiston xaritasi, Tariflar, Qanday ishlaydi va Aloqa sahifalari.
- **Mijoz kabineti**: Buyurtmalar tarixi va bekor qilish, real vaqt rejimidagi chat, sevimli mutaxassislar, bildirishnomalar va profil sozlamalari.
- **Mutaxassis kabineti**: Xizmatlar CRUD (yaratish, yashirish/ko‘rsatish, o‘chirish), kiruvchi buyurtmalar holatini boshqarish, chat va daromad grafigi.
- **Admin panel**: Foydalanuvchilarni bloklash/ochish, buyurtmalar monitoringi, shikoyatlarni ko‘rib chiqish va aloqa murojaatlari.
- **AI Usta Yordamchisi**: Server tomonidagi Gemini API (`/api/ai/assistant`) orqali muammoni tahlil qilib, mos kategoriya va tayyor buyurtma tavsifini shakllantiradi.
- **To‘lov adapteri (Sandbox)**: `/api/payments/sandbox` endpointi orqali haqiqiy to‘lov provayderi ulanmaguncha xavfsiz sandbox rejimida ishlaydi.
- **Dark / Light mode va 3 til (UZ / RU / EN)**: Tanlov `localStorage` da saqlanadi.

## Arxitektura

- **Frontend**: React 19, Vite 8, TypeScript, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons.
- **Backend**: Express (`server.ts`) + `@google/genai` (server-side Gemini API).
- **Database & Auth**: Firebase Firestore (Enterprise Edition) va Firebase Authentication (Google Sign-In), `firestore.rules` va `firebase-blueprint.json`.

## Muhit o‘zgaruvchilari (`.env.example`)

- `GEMINI_API_KEY` — AI yordamchisi uchun server-side API kalit (`Settings > Secrets` orqali qo‘shiladi).
- `APP_URL` — Ilova manzili.
- `PAYME_MERCHANT_ID`, `CLICK_SERVICE_ID`, `CLICK_MERCHANT_ID` — Ixtiyoriy to‘lov integratsiyasi uchun.

## Xavfsizlik qoidalari

`firestore.rules` faylida sakkiz ustunli qat’iy ruxsatlar joriy qilingan: foydalanuvchi profili (PII) faqat egasi va admin uchun ochiq, buyurtmalar faqat mijoz/mutaxassis/admin uchun ko‘rinadi, sharh qoldirish faqat yakunlangan buyurtma bilan tekshiriladi va admin huquqlari tasdiqlangan email bilan himoyalangan. Platformani keng foydalanishga chiqarishdan oldin `firestore.rules` faylini yana bir bor ko‘rib chiqish tavsiya etiladi.

## Ishga tushirish

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run start
```
