import { ObjectId } from "mongoose";
import {
  ProductCollection,
  ProductStatus,
  ProductVolume,
} from "../enums/product.enum";

export interface Product {
  _id: ObjectId;
  productStatus?: ProductStatus;
  productCollection: ProductCollection;
  productBrand: string;
  productName: string;
  productPrice: number;
  productLeftCount: number;
  productVolume: ProductVolume;
  productDesc?: string;
  productImages: string[];
  productViews: number;
  soldCount?: number; // faqat best-sellers javobida
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductInquiry {
  order: string;
  page: number;
  limit: number;
  productCollection?: ProductCollection;
  search?: string;
}

export interface ProductInput {
  productStatus?: ProductStatus;
  productCollection: ProductCollection;
  productBrand: string;
  productName: string;
  productPrice: number;
  productLeftCount: number;
  productVolume: ProductVolume;
  productDesc?: string;
  productImages?: string[];
  productViews?: number;
}

export interface ProductUpdateInput {
  _id: ObjectId;
  productStatus?: ProductStatus;
  productCollection?: ProductCollection;
  productBrand?: string;
  productName?: string;
  productPrice?: number;
  productLeftCount?: number;
  productVolume?: ProductVolume;
  productDesc?: string;
  productImages?: string[];
  productViews?: number;
}
