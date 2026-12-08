/**
 * DEMO SEED: bazaga demo mijozlar va ularning buyurtmalarini qo'shadi.
 *
 * Ishga tushirish:  npm run seed:demo      (avval: npm run seed)
 *
 * - 14 ta mijoz (parol hammasida: velora1234), har birida avatar (seed/avatars/)
 * - har biriga 1–6 ta buyurtma, 1–3 xil parfyum bilan
 * - holatlar: FINISH (yetkazilgan), PROCESS (to'langan), PAUSE (to'lanmagan)
 * - memberPoints = to'langan buyurtmalar soni (backend ham to'lovda +1 beradi)
 *
 * Qayta ishga tushirsa, eski demo mijozlar va ularning buyurtmalarini o'chirib, yangidan yozadi.
 */
import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import * as bcrypt from "bcryptjs";
import MemberModel from "./schema/Member.model";
import OrderModel from "./schema/Order.model";
import OrderItemModel from "./schema/OrderItem.model";
import ProductModel from "./schema/Product.model";
import { MemberStatus, MemberType } from "./libs/enums/member.enum";
import { OrderStatus } from "./libs/enums/order.enum";
import { ProductStatus } from "./libs/enums/product.enum";

const PASSWORD = "velora1234";

const DEMO_MEMBERS = [
  { nick: "minji", desc: "Woody scents in winter, citrus in summer.", address: "Gangnam-gu, Seoul" },
  { nick: "jaehyun", desc: "Collector of niche houses.", address: "Mapo-gu, Seoul" },
  { nick: "sora", desc: "Rose and musk, always.", address: "Seongdong-gu, Seoul" },
  { nick: "aziz", desc: "Looking for the perfect signature scent.", address: "Yongsan-gu, Seoul" },
  { nick: "hana", desc: "Soft florals for every day.", address: "Haeundae-gu, Busan" },
  { nick: "doyun", desc: "Fresh and clean, nothing too sweet.", address: "Songpa-gu, Seoul" },
  { nick: "yuna", desc: "Gourmand lover: vanilla, tonka, praline.", address: "Suwon, Gyeonggi-do" },
  { nick: "taeho", desc: "One bottle for the office, one for the weekend.", address: "Bundang-gu, Seongnam" },
  { nick: "eunji", desc: "Buying gifts for my family.", address: "Jung-gu, Daegu" },
  { nick: "junseo", desc: "Smoky, leathery, dark.", address: "Yeonsu-gu, Incheon" },
  { nick: "nilufar", desc: "Amber and oud from home.", address: "Jongno-gu, Seoul" },
  { nick: "seojun", desc: "Just started collecting.", address: "Dongjak-gu, Seoul" },
  { nick: "chaeyoung", desc: "Light scents for spring.", address: "Gwangjin-gu, Seoul" },
  { nick: "bekzod", desc: "Classic colognes only.", address: "Guro-gu, Seoul" },
];

// Takrorlanadigan "tasodifiy" sonlar (har safar bir xil natija)
let state = 20261208;
const random = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};
const randomInt = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

// demo telefon raqamlari: faqat shular bilan yaratilgan mijozlar o'chiriladi
const demoPhone = (index: number) => `010${String(41000000 + index * 731117).padStart(8, "0")}`;

async function seedDemo() {
  console.log("seed:demo: connecting to MongoDB...");
  mongoose.set("strictQuery", false);
  await mongoose.connect(process.env.MONGODB_URL as string);

  const products = await ProductModel.find({ productStatus: ProductStatus.PROCESS }).lean().exec();
  if (!products.length) throw new Error("Do'konda parfyum yo'q. Avval ishga tushiring: npm run seed");

  // 1. eski demo ma'lumotlarni tozalash (nomi VA demo telefoni mos kelganlar)
  const oldMembers = await MemberModel.find(
    { $or: DEMO_MEMBERS.map((m, i) => ({ memberNick: m.nick, memberPhone: demoPhone(i) })) },
    { _id: 1 },
  )
    .lean()
    .exec();
  const oldMemberIds = oldMembers.map((m) => m._id);
  const oldOrders = await OrderModel.find({ memberId: { $in: oldMemberIds } }, { _id: 1 }).lean().exec();
  await OrderItemModel.deleteMany({ orderId: { $in: oldOrders.map((o) => o._id) } }).exec();
  await OrderModel.deleteMany({ memberId: { $in: oldMemberIds } }).exec();
  await MemberModel.deleteMany({ _id: { $in: oldMemberIds } }).exec();

  // ba'zi parfyumlar ko'proq sotilsin (best sellers farqli chiqishi uchun)
  const weights = products.map((_, i) => (i % 5 === 0 ? 6 : i % 3 === 0 ? 3 : 1));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const pickProduct = () => {
    let r = random() * totalWeight;
    for (let i = 0; i < products.length; i++) {
      r -= weights[i];
      if (r <= 0) return products[i];
    }
    return products[products.length - 1];
  };

  // avatarlar: seed/avatars -> uploads/members
  const AVATAR_SRC = path.join(process.cwd(), "seed", "avatars");
  const AVATAR_DIR = path.join(process.cwd(), "uploads", "members");
  fs.mkdirSync(AVATAR_DIR, { recursive: true });

  const salt = await bcrypt.genSalt();
  const passwordHash = await bcrypt.hash(PASSWORD, salt);
  const DAY = 24 * 60 * 60 * 1000;
  let orderCount = 0;

  for (const [index, demo] of DEMO_MEMBERS.entries()) {
    // shu nom bilan haqiqiy foydalanuvchi bo'lsa, unga tegmaymiz
    if (await MemberModel.exists({ memberNick: demo.nick })) {
      console.log(`  – ${demo.nick}: this nick is already used by a real member, skipped`);
      continue;
    }
    let memberImage: string | undefined;
    if (fs.existsSync(path.join(AVATAR_SRC, `${demo.nick}.jpg`))) {
      fs.copyFileSync(path.join(AVATAR_SRC, `${demo.nick}.jpg`), path.join(AVATAR_DIR, `${demo.nick}.jpg`));
      memberImage = `uploads/members/${demo.nick}.jpg`;
    }

    const joined = new Date(Date.now() - randomInt(40, 90) * DAY);

    // 2. mijoz
    const memberId = new mongoose.Types.ObjectId();
    const orders = [];
    const items = [];
    let paidOrders = 0;

    // birinchi mijozlar faolroq bo'lsin
    const howMany = Math.max(1, 6 - Math.floor(index / 3) + randomInt(-1, 1));
    for (let o = 0; o < howMany; o++) {
      const roll = random();
      const status = roll < 0.5 ? OrderStatus.FINISH : roll < 0.8 ? OrderStatus.PROCESS : OrderStatus.PAUSE;
      if (status !== OrderStatus.PAUSE) paidOrders++;

      const orderId = new mongoose.Types.ObjectId();
      const createdAt = new Date(joined.getTime() + randomInt(1, 38) * DAY + randomInt(0, 86399) * 1000);

      // 1–3 xil parfyum
      const chosen = new Map<string, (typeof products)[number]>();
      const kinds = randomInt(1, 3);
      while (chosen.size < kinds) {
        const p = pickProduct();
        chosen.set(String(p._id), p);
      }
      let amount = 0;
      for (const p of chosen.values()) {
        const quantity = random() < 0.8 ? 1 : 2;
        amount += p.productPrice * quantity;
        items.push({
          _id: new mongoose.Types.ObjectId(),
          itemQuantity: quantity,
          itemPrice: p.productPrice,
          orderId,
          productId: p._id,
          createdAt,
          updatedAt: createdAt,
        });
      }
      const delivery = amount < 100 ? 5 : 0;
      orders.push({
        _id: orderId,
        orderTotal: amount + delivery,
        orderDelivery: delivery,
        orderStatus: status,
        memberId,
        createdAt,
        updatedAt: createdAt,
        __v: 0,
      });
    }

    await MemberModel.collection.insertOne({
      _id: memberId,
      memberType: MemberType.USER,
      memberStatus: MemberStatus.ACTIVE,
      memberNick: demo.nick,
      memberPhone: demoPhone(index),
      memberPassword: passwordHash,
      memberAddress: demo.address,
      memberDesc: demo.desc,
      ...(memberImage ? { memberImage } : {}),
      memberPoints: paidOrders,
      createdAt: joined,
      updatedAt: joined,
      __v: 0,
    });
    await OrderModel.collection.insertMany(orders);
    await OrderItemModel.collection.insertMany(items);
    orderCount += orders.length;
    console.log(`  ✓ ${demo.nick.padEnd(10)} ${orders.length} orders, ${paidOrders} points`);
  }

  console.log(`seed:demo: done, ${orderCount} orders. Password for all demo users: ${PASSWORD}`);
  await mongoose.disconnect();
}

seedDemo().catch(async (err) => {
  console.log("seed:demo error:", err);
  await mongoose.disconnect();
  process.exit(1);
});
