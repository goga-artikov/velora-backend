import mongoose, { Schema } from "mongoose";
import { ArticleCategory, ArticleStatus } from "../libs/enums/article.enum";

const boardArticleSchema = new Schema(
  {
    articleCategory: {
      type: String,
      enum: ArticleCategory,
      required: true,
    },

    articleStatus: {
      type: String,
      enum: ArticleStatus,
      default: ArticleStatus.ACTIVE,
    },

    articleTitle: {
      type: String,
      required: true,
    },

    articleContent: {
      type: String,
      required: true,
    },

    articleImages: {
      type: [String],
      default: [],
    },

    articleViews: {
      type: Number,
      default: 0,
    },

    articleLikes: {
      type: Number,
      default: 0,
    },

    memberId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Member",
    },
  },
  { timestamps: true, collection: "boardArticles" },
);

export default mongoose.model("BoardArticle", boardArticleSchema);
