import { ObjectId } from "mongoose";
import { ArticleCategory, ArticleStatus } from "../enums/article.enum";

export interface BoardArticle {
  _id: ObjectId;
  articleCategory: ArticleCategory;
  articleStatus: ArticleStatus;
  articleTitle: string;
  articleContent: string;
  articleImages?: string[];
  articleViews: number;
  articleLikes: number;
  memberId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface BoardArticleInput {
  articleCategory: ArticleCategory;
  articleStatus?: ArticleStatus;
  articleTitle: string;
  articleContent: string;
  articleImages?: string[];
  memberId: ObjectId;
}
