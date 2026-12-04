import mongoose, { Schema } from "mongoose";

const followSchema = new Schema(
  {
    // kuzatilayotgan member
    followId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Member",
    },

    // kuzatayotgan member
    subscribeId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Member",
    },
  },
  { timestamps: true, collection: "follows" },
);

followSchema.index({ followId: 1, subscribeId: 1 }, { unique: true });

export default mongoose.model("Follow", followSchema);
