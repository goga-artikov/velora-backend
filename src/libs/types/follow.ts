import { ObjectId } from "mongoose";

export interface Follow {
  _id: ObjectId;
  followId: ObjectId; // kuzatilayotgan member
  subscribeId: ObjectId; // kuzatayotgan member
  createdAt: Date;
  updatedAt: Date;
}

export interface FollowInput {
  followId: ObjectId;
  subscribeId: ObjectId;
}
