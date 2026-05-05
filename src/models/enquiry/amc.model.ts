import { Document, Schema, model, Types } from "mongoose";

export interface IItemType {
  type: string; // e.g. "Split", "Window"
  quantity: number;
}

export interface ICategoryDetail {
  category: string; // e.g. "AC", "Heat Pump"
  items: IItemType[];
}

export interface IAMC extends Document {
  amcId?: string;
  place?: string;
  comment?: string;
  username?: string;
  phoneNumber?: string;
  user_id: Types.ObjectId;
  address?: string;
  enquiryId?: Types.ObjectId;

  categoryDetails: ICategoryDetail[];

  createdAt?: Date;
  updatedAt?: Date;
}

const itemTypeSchema = new Schema<IItemType>(
  {
    type: {
      type: String,
      trim: true,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false },
);

const categorySchema = new Schema<ICategoryDetail>(
  {
    category: {
      type: String,
      trim: true,
      required: true,
    },
    items: {
      type: [itemTypeSchema],
      required: true,
      validate: [
        (val: IItemType[]) => val.length > 0,
        "At least one item required",
      ],
    },
  },
  { _id: false },
);

const amcSchema = new Schema<IAMC>(
  {
    amcId: { type: String, trim: true, default: "" },
    place: { type: String, trim: true, default: "" },
    comment: { type: String, trim: true },
    username: { type: String, trim: true },
    phoneNumber: { type: String, trim: true },
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    address: { type: String, trim: true, default: "" },
    enquiryId: { type: Schema.Types.ObjectId },

    categoryDetails: {
      type: [categorySchema],
      required: true,
    },
  },
  { timestamps: true },
);

export const AMC = model<IAMC>("AMC", amcSchema);
