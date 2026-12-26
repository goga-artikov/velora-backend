/**
 * SEED: bazaga premium parfyumlarni qo'shadi.
 *
 * Ishga tushirish:  npm run seed            (hamma parfyumlar)
 *                   npm run seed -- Anor    (faqat nomi "Anor" bo'lgani, qolganlariga tegmaydi)
 *
 * 1. seed/perfumes.json dan parfyumlar ro'yxatini o'qiydi
 * 2. seed/images/ dagi original flakon rasmlarini uploads/products/ ga nusxalaydi
 *    (rasmlarni avval yuklab oling: bash seed/download-images.sh)
 * 3. Har bir parfyumni bazaga yozadi (status: PROCESS, ya'ni do'konda ko'rinadi)
 *
 * Qayta ishga tushirsa ham dublikat qilmaydi: brend + nom + hajm bo'yicha yangilaydi.
 */
import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import ProductModel from "./schema/Product.model";
import { ProductStatus } from "./libs/enums/product.enum";

interface SeedPerfume {
  productBrand: string;
  productName: string;
  productCollection: string;
  productVolume: number;
  productPrice: number;
  productLeftCount: number;
  productDesc: string;
  image: string;
  // shu atirning boshqa hajmlari (har biri bazada alohida mahsulot bo'ladi)
  otherSizes?: { productVolume: number; productPrice: number; productLeftCount: number }[];
}

const SEED_DIR = path.join(process.cwd(), "seed");
const UPLOAD_DIR = path.join(process.cwd(), "uploads", "products");

async function seed() {
  console.log("seed: connecting to MongoDB...");
  mongoose.set("strictQuery", false);
  await mongoose.connect(process.env.MONGODB_URL as string);

  const allPerfumes: SeedPerfume[] = JSON.parse(
    fs.readFileSync(path.join(SEED_DIR, "perfumes.json"), "utf8"),
  );
  // "npm run seed -- Anor" bo'lsa faqat shu nomdagisini olamiz
  const onlyName = process.argv.slice(2).join(" ").trim().toLowerCase();
  const perfumes = onlyName
    ? allPerfumes.filter((item) => item.productName.toLowerCase() === onlyName)
    : allPerfumes;
  if (!perfumes.length) throw new Error(`"${onlyName}" seed/perfumes.json ichida topilmadi`);
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  // rasmlar yuklab olinganini tekshirish
  const missing = perfumes.filter(
    (item) => !fs.existsSync(path.join(SEED_DIR, "images", item.image)),
  );
  if (missing.length) {
    throw new Error(
      `${missing.length} ta rasm topilmadi. Avval ishga tushiring: bash seed/download-images.sh`,
    );
  }

  for (const item of perfumes) {
    // rasmni uploads/products ga nusxalash
    fs.copyFileSync(
      path.join(SEED_DIR, "images", item.image),
      path.join(UPLOAD_DIR, item.image),
    );

    // asosiy hajm + qo'shimcha hajmlar
    const sizes = [
      { productVolume: item.productVolume, productPrice: item.productPrice, productLeftCount: item.productLeftCount },
      ...(item.otherSizes ?? []),
    ];

    for (const size of sizes) {
      const filter = {
        productBrand: item.productBrand,
        productName: item.productName,
        productVolume: size.productVolume,
      };
      const update = {
        productStatus: ProductStatus.PROCESS,
        productCollection: item.productCollection,
        productBrand: item.productBrand,
        productName: item.productName,
        productVolume: size.productVolume,
        productPrice: size.productPrice,
        productLeftCount: size.productLeftCount,
        productDesc: item.productDesc,
        productImages: [`uploads/products/${item.image}`],
      };

      await ProductModel.findOneAndUpdate(filter, update, {
        upsert: true,
        new: true,
      }).exec();
    }
    console.log(`  ✓ ${item.productBrand} — ${item.productName} (${sizes.map((x) => x.productVolume).join(" / ")} ml)`);
  }

  console.log(`seed: ${perfumes.length} perfumes are in the shop.`);
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.log("seed error:", err);
  await mongoose.disconnect();
  process.exit(1);
});
