import mongoose, { Schema } from "mongoose";
import { LikeGroup } from "../libs/enums/like.enum";

const likeSchema = new Schema(
  {
    likeGroup: {
      type: String,
      enum: LikeGroup,
      required: true,
    },

    // likeGroup ga qarab: members / products / boardArticles
    likeRefId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    memberId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Member",
    },
  },
  { timestamps: true, collection: "likes" },
);

// Bitta member bitta narsani faqat bir marta like qila oladi
likeSchema.index({ likeRefId: 1, memberId: 1 }, { unique: true });

export default mongoose.model("Like", likeSchema);
