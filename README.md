# MY WORLD — Futuristik 3D Kelajak Shahri

**MY WORLD** — bu Three.js va WebGL texnologiyalari asosida yaratilgan interaktiv 3D kelajak shahri veb-ilovasidir. Foydalanuvchi osmono‘par binolar, neon yo‘llar, osma ko‘priklar, raqamli ekranlar va harakatlanuvchi uchuvchi transportlardan iborat futuristik shahar muhitini bevosita brauzerda boshqarishi va o‘rganishi mumkin.

---

## 1. Loyiha haqida ma’lumot

Asosiy imkoniyatlar:
- **Haqiqiy 3D shahar sahnasi**: dasturiy ravishda yaratilgan 5 ta asosiy diqqatga sazovor hudud (`Neo Tower`, `Tech District`, `Sky Bridge`, `Digital Plaza`, `Future Transport Hub`), shahar binolari va `InstancedMesh` yordamida optimallashtirilgan osmono‘par binolar silueti.
- **3D kamerani erkin boshqarish**: `OrbitControls` orqali aylantirish, siljitish, yaqinlashtirish/uzoqlahtirish, telefon ekranlarida sensorli boshqaruv va silliq kamera o‘tishlari.
- **Raycaster bilan obyekt tanlash**: istalgan bino, asosiy hudud yoki uchuvchi transport ustiga bosilganda uning nomi, tavsifi va kamerani yaqinlashtirish tugmasi ko‘rsatiladi.
- **Kun va tun rejimlari**: **Kunduz**, **Quyosh botishi** va **Tun** holatlari o‘rtasida osmon, yoritish, tuman, deraza chiroqlari hamda neon effektlarining silliq almashinuvi.
- **Qorong‘i va yorug‘ interfeys**: `localStorage` orqali saqlanadigan ikki xil vizual mavzu.
- **Ishlaydigan sozlamalar**: animatsiyalar, osmon zarrachalari, kamera tezligi, avtomatik aylanish va past quvvatli qurilmalar uchun yengil grafik rejimi.

---

## 2. Kerakli dasturlar

Loyihani mahalliy kompyuterda ishga tushirish uchun quyidagilar o‘rnatilgan bo‘lishi kerak:
- **Node.js** (18.x yoki undan yuqori versiya)
- **npm** (Node.js bilan birga o‘rnatiladi)
- Zamonaviy WebGL-ni qo‘llab-quvvatlovchi brauzer (Chrome, Edge, Firefox, Safari)

---

## 3. Loyihani o‘rnatish

Loyiha papkasiga kiring (masalan, `my-world`):

```bash
cd my-world
```

---

## 4. Bog‘liqliklarni o‘rnatish (`npm install`)

Kerakli kutubxonalarni (`three`, `react`, `lucide-react`, `tailwindcss`, `vite` va boshqalarni) o‘rnating:

```bash
npm install
```

---

## 5. Development rejimida ishga tushirish (`npm run dev`)

Lokal development serverni ishga tushirish uchun:

```bash
npm run dev
```

---

## 6. Brauzerda ochish

Terminalda ko‘rsatilgan manzilni brauzerda oching (odatda `http://localhost:3000` yoki `http://localhost:5173`).

> **Google AI Studio muhitida ishga tushirish:**
> Agar loyiha Google AI Studio Build muhitida ochilgan bo‘lsa, platforma fayllarni, `npm install` jarayonini va `3000`-portdagi development serverni avtomatik tarzda boshqaradi. Siz o‘ng tarafdagi ko‘rish oynasi (Preview) orqali 3D shaharni darhol sinab ko‘rishingiz mumkin.

---

## 7. Production build yaratish (`npm run build`)

Saytni tayyor optimallashtirilgan statik fayllarga yig‘ish uchun:

```bash
npm run build
```

Natija `dist/` papkasida yaratiladi.

---

## 8. Production buildni tekshirish (`npm run preview`)

Yig‘ilgan `dist/` versiyasini lokal serverda ko‘rib tekshirish uchun:

```bash
npm run preview
```

---

## 9. GitHub Pages yoki statik hostingga joylashtirish

1. `npm run build` buyrug‘ini bajaring.
2. Agar GitHub Pages’ga sub-papka ostida joylashtirsangiz, `vite.config.ts` faylida `base: '/repo-nomi/'` parametrini qo‘shing.
3. `dist/` papkasidagi fayllarni GitHub Pages, Vercel, Netlify yoki Cloudflare Pages xizmatiga yuklang.

---

## 10. Muammolarni bartaraf etish bo‘yicha tavsiyalar

- **3D sahna sekin ishlasa**: pastki boshqaruv panelidagi **Sozlamalar** tugmasini ochib, **Yengil grafik rejimi**ni yoqing yoki **Osmon zarrachalari effekti**ni o‘chirib qo‘ying.
- **WebGL xatosi chiqsa**: brauzer sozlamalarida *Hardware Acceleration* (apparat tezlashtirish) yoqilganini tekshiring yoki brauzerni yangilang.
- **Bog‘liqlik xatolari yuz bersa**: `node_modules` papkasini o‘chirib, `npm install` buyrug‘ini qayta bajaring.
