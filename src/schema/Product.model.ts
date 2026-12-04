import mongoose, { Schema } from "mongoose";
import {
  ProductCollection,
  ProductStatus,
  ProductVolume,
} from "../libs/enums/product.enum";

const productSchema = new Schema(
  {
    productStatus: {
      type: String,
      enum: ProductStatus,
      default: ProductStatus.PAUSE,
    },

    productCollection: {
      type: String,
      enum: ProductCollection,
      required: true,
    },

    productBrand: {
      type: String,
      required: true,
    },

    productName: {
      type: String,
      required: true,
    },

    productPrice: {
      type: Number,
      required: true,
    },

    productLeftCount: {
      type: Number,
      required: true,
    },

    productVolume: {
      type: Number,
      enum: ProductVolume,
      default: ProductVolume.ML_50,
    },

    productDesc: {
      type: String,
    },

    productImages: {
      type: [String],
      default: [],
    },

    productViews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }, // updatedAt, createdAt
);

// Bir xil brend + nom + hajm ikki marta kiritilmasin
productSchema.index(
  { productBrand: 1, productName: 1, productVolume: 1 },
  { unique: true },
);

export default mongoose.model("Product", productSchema);
