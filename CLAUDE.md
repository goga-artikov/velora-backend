# Velora backend

Premium parfyum do'koni backendi. BURAK (github.com/goga-artikov/burak) loyihasi asosida qurilgan, o'sha tuzilma va uslubni saqlang.

Muallif Goga o'rganish jarayonida: tushuntirishlarni **o'zbek tilida**, qisqa va tartib bilan bering. Butun faylni qayta yozishdan ko'ra aniq joyini tuzatishni afzal ko'radi.

## Stack
- Node.js + Express 4 + TypeScript (ts-node, nodemon)
- MongoDB + Mongoose 6
- Auth: JWT (`accessToken` cookie) React uchun, `express-session` + `connect-mongodb-session` admin panel uchun
- Admin panel: EJS (SSR), `/admin` ostida
- Frontend alohida repo: `velora-react` (React + Redux Toolkit + Tailwind CSS)

## Arxitektura (MVC, BURAK bilan bir xil)
```
src/
  server.ts            MongoDB ulanish + app.listen
  app.ts               middleware, session, views, routerlar
  router.ts            REST API (React SPA uchun)  -> "/"
  router-admin.ts      EJS admin panel (SSR)        -> "/admin"
  controllers/         req/res bilan ishlaydi, service chaqiradi
  models/              *.service.ts — biznes logika (DB so'rovlari)
  schema/              *.model.ts — Mongoose sxemalari
  libs/enums, libs/types, libs/utils
  views/, public/      admin panel EJS, CSS, JS
```
Oqim: router -> controller -> service (models/) -> schema.

## ER model (collectionlar)
members, products, orders, orderItems, views, likes, follows, boardArticles, sessions.
- `products`: productBrand, productName, productCollection (MEN | WOMEN | UNISEX | NICHE), productVolume (30 | 50 | 100 ml)
- `members.memberType`: USER | ADMIN (BURAK'dagi RESTAURANT o'rniga ADMIN). Faqat bitta ADMIN bo'ladi.
- `likes.likeRefId` / `views.viewRefId` polymorphic: group ga qarab member, product yoki article.

## Qoidalar
- Nomlash: funksiya/o'zgaruvchi camelCase, class PascalCase, fayl/papka kebab-case, CSS snake_case.
- Har bir controller BURAK uslubida: `try/catch`, `console.log("methodName")`, xatoda `Errors` klassi va `HttpCode`.
- Yangi xabarlar `libs/utils/Errors.ts` dagi `Message` enumiga qo'shiladi.
- `.env` ni hech qachon commit qilmang (`.env.example` bor).

## Buyruqlar
- `npm run start:dev` — ishlab chiqish (nodemon)
- `npm run build` && `npm run start:prod` — production
