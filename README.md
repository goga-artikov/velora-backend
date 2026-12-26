# Velora — backend

Premium parfyum do'koni uchun backend: Express + TypeScript + MongoDB, MVC arxitektura.

## Ishga tushirish

```bash
npm install
cp .env.example .env    # keyin .env ichidagi qiymatlarni to'ldiring
npm run start:dev
```

- REST API (React uchun): `http://localhost:3003`
- Admin panel (EJS): `http://localhost:3003/admin`

Birinchi marta `/admin/signup` orqali admin hisobini yarating (faqat bitta admin bo'ladi).

Do'konni 16 ta premium parfyum bilan to'ldirish uchun:

```bash
bash seed/download-images.sh   # original flakon rasmlarini yuklab, oq fonini olib tashlaydi
npm run seed
```

Rasmlar Fragrantica'dan `seed/images/` ga yuklanadi (GitHub'ga chiqmaydi), keyin `uploads/products/` ga nusxalanadi, parfyumlar `PROCESS` holatida qo'shiladi. Qayta ishga tushirsa dublikat qilmaydi.

React'dagi 3D hikoya flakonlarni shu rasmlardan yasaydi, shuning uchun foni toza kesilgan bo'lishi kerak.
Tiniq shishali flakonlarning chizig'i `seed/outlines.json` da ([x, y] nuqtalar, rasmga nisbatan foizda), `seed/remove-bg.js` shu bo'yicha kesadi.
Rasmni almashtirsangiz, u yerdagi chiziqni ham yangilang yoki o'chiring.

Bitta atirni qo'shish yoki yangilash (masalan 3D modelli **Velora Anor**):

```bash
npm run seed -- Anor
```

Qolgan parfyumlarning narxi va soniga tegmaydi. Anor rasmi (`seed/images/anor.png`) repoda bor, yuklash shart emas.

## API

| Method | URL | Auth | Vazifa |
|---|---|---|---|
| GET | `/member/admin` | — | Do'kon (admin) ma'lumoti |
| POST | `/member/signup` | — | Ro'yxatdan o'tish |
| POST | `/member/login` | — | Kirish |
| POST | `/member/logout` | ✓ | Chiqish |
| GET | `/member/detail` | ✓ | Mening profilim |
| POST | `/member/update` | ✓ | Profilni yangilash (`memberImage` fayl) |
| GET | `/member/top-users` | — | Eng faol foydalanuvchilar |
| GET | `/product/all?page=1&limit=8&order=createdAt&productCollection=MEN&search=dior` | — | Parfyumlar ro'yxati |
| GET | `/product/best-sellers?limit=4` | — | Eng ko'p sotilgan parfyumlar (`soldCount` bilan) |
| GET | `/product/:id` | ixtiyoriy | Bitta parfyum (+ ko'rishlar soni) |
| POST | `/order/create` | ✓ | Buyurtma berish |
| GET | `/order/all?page=1&limit=5&orderStatus=PAUSE` | ✓ | Mening buyurtmalarim |
| POST | `/order/update` | ✓ | Buyurtma holatini o'zgartirish |

ER diagramma: `members`, `products`, `orders`, `orderItems`, `views`, `likes`, `follows`, `boardArticles`, `sessions`.
