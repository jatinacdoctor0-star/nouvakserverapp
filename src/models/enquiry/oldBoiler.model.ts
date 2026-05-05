import { Schema, model, Document, Types } from "mongoose";

export interface IOldBoilerDetail {
  brand?: string;
  model?: string;
  boilerType?: string;
  capacity?: string;
  age?: string;
  condition?: string;
  technology?: string;
  photos: string[];
}

export interface IOldBoilerEnquiryDetail extends Document {
  enquiryId: Types.ObjectId;
  oldBoilerDetails: IOldBoilerDetail[];
  createdAt: Date;
  updatedAt: Date;
}

const oldBoilerDetailSchema = new Schema<IOldBoilerDetail>(
  {
    brand: { type: String },
    model: { type: String },
    boilerType: { type: String },
    capacity: { type: String },
    age: { type: String },
    condition: { type: String },
    technology: { type: String },
    photos: {
      type: [String],
      default: [],
    },
  },
  { _id: false },
);

const oldBoilerSchema = new Schema<IOldBoilerEnquiryDetail>(
  {
    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
    },
    oldBoilerDetails: {
      type: [oldBoilerDetailSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export const OldBoilerEnquiryDetail = model<IOldBoilerEnquiryDetail>(
  "OldBoilerEnquiryDetail",
  oldBoilerSchema,
);
