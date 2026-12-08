import Errors, { HttpCode, Message } from "../libs/utils/Errors";
import {
  Product,
  ProductInput,
  ProductInquiry,
  ProductUpdateInput,
} from "../libs/types/product";
import ProductModel from "../schema/Product.model";
import OrderItemModel from "../schema/OrderItem.model";
import { OrderStatus } from "../libs/enums/order.enum";
import { shapeIntoMongooseObjectId } from "../libs/utils/config";
import { T } from "../libs/types/common";
import { ProductStatus } from "../libs/enums/product.enum";
import { ObjectId } from "mongoose";
import ViewService from "./View.service";
import { ViewInput } from "../libs/types/view";
import { ViewGroup } from "../libs/enums/view.enum";

class ProductService {
  private readonly productModel;
  private readonly orderItemModel;
  public viewService;

  constructor() {
    this.productModel = ProductModel;
    this.orderItemModel = OrderItemModel;
    this.viewService = new ViewService();
  }
  /* SPA */

  public async getProducts(inquiry: ProductInquiry): Promise<Product[]> {
    const match: T = { productStatus: ProductStatus.PROCESS };

    if (inquiry.productCollection)
      match.productCollection = inquiry.productCollection;

    // Qidiruv: parfyum nomi YOKI brend bo'yicha
    if (inquiry.search) {
      const regex = new RegExp(inquiry.search, "i");
      match.$or = [{ productName: regex }, { productBrand: regex }];
    }

    const sort: T =
      inquiry.order === "productPrice"
        ? { [inquiry.order]: 1 }
        : { [inquiry.order]: -1 };

    const result = await this.productModel
      .aggregate([
        { $match: match },
        { $sort: sort },
        { $skip: (inquiry.page - 1) * inquiry.limit },
        { $limit: inquiry.limit * 1 },
      ])
      .exec();
    return result;
  }

  /**
   * Eng ko'p sotilgan parfyumlar.
   * Faqat to'langan (PROCESS) va yetkazilgan (FINISH) buyurtmalar sanaladi.
   * Har bir parfyumga soldCount (sotilgan dona) qo'shib qaytaradi.
   */
  public async getBestSellers(limit: number): Promise<Product[]> {
    const result = await this.orderItemModel
      .aggregate([
        // buyurtma holatini olish uchun orders bilan bog'laymiz
        {
          $lookup: {
            from: "orders",
            localField: "orderId",
            foreignField: "_id",
            as: "order",
          },
        },
        { $unwind: "$order" },
        {
          $match: {
            "order.orderStatus": {
              $in: [OrderStatus.PROCESS, OrderStatus.FINISH],
            },
          },
        },
        // har bir parfyum bo'yicha sotilgan donalar yig'indisi
        {
          $group: { _id: "$productId", soldCount: { $sum: "$itemQuantity" } },
        },
        { $sort: { soldCount: -1 } },
        // parfyum ma'lumotlarini qo'shamiz (faqat do'konda ko'rinadiganlari)
        {
          $lookup: {
            from: "products",
            localField: "_id",
            foreignField: "_id",
            as: "product",
          },
        },
        { $unwind: "$product" },
        { $match: { "product.productStatus": ProductStatus.PROCESS } },
        { $limit: limit },
        {
          $replaceRoot: {
            newRoot: {
              $mergeObjects: ["$product", { soldCount: "$soldCount" }],
            },
          },
        },
      ])
      .exec();
    return result;
  }

  public async getProduct(
    memberId: ObjectId | null,
    id: string,
  ): Promise<Product> {
    const productId = shapeIntoMongooseObjectId(id);

    let result = await this.productModel
      .findOne({
        _id: productId,
        productStatus: ProductStatus.PROCESS,
      })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    if (memberId) {
      // Check Existence
      const input: ViewInput = {
        memberId: memberId,
        viewRefId: productId,
        viewGroup: ViewGroup.PRODUCT,
      };
      const existView = await this.viewService.checkViewExistence(input);

      console.log("existView", !!existView);
      if (!existView) {
        // Insert View
        console.log("PLANNING TO INSERT NEW VIEW ");
        await this.viewService.insertMemberView(input);
        // Increase Counts
        result = await this.productModel
          .findOneAndUpdate(
            { _id: productId },
            { $inc: { productViews: +1 } },
            { new: true },
          )
          .exec();
      }
    }

    return result;
  }

  /* SSR */

  public async getAllProducts(): Promise<Product[]> {
    const result = await this.productModel.find().exec();

    if (!result) {
      throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    }

    return result;
  }

  public async createNewProduct(input: ProductInput): Promise<Product> {
    try {
      return await this.productModel.create(input);
    } catch (error) {
      console.error("Error, model:createNewProduct", error);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async updateChosenProduct(
    id: string,
    input: ProductUpdateInput,
  ): Promise<Product> {
    id = shapeIntoMongooseObjectId(id);

    const result = await this.productModel
      .findOneAndUpdate({ _id: id }, input, { new: true })
      .exec();

    if (!result) {
      throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
    }

    return result;
  }
}

export default ProductService;
