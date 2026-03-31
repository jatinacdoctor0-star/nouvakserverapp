import { Schema, model, Document, Types } from "mongoose";

export interface IDashboardItem extends Document {
  name: string;
  iconUrl: string;

  section: "QUICK_SERVICES" | "BOOKING" | "OTHER" | "REQUEST" | "UTILITIES";
  sectionTitle?: string;

  appType: "USER" | "TECHNICIAN";
  position: number;

  isActive: boolean;

  serviceId?: Types.ObjectId;

  actionType?: "SERVICE" | "NAVIGATE" | "API";
  actionValue?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

const DashboardItemSchema = new Schema<IDashboardItem>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    iconUrl: {
      type: String,
      required: true,
    },

    section: {
      type: String,
      enum: ["QUICK_SERVICES", "BOOKING", "OTHER", "REQUEST","UTILITIES"],
      required: true,
      index: true, 
    },

    sectionTitle: {
      type: String,
      trim: true,
    },

    appType: {
      type: String,
      enum: ["USER", "TECHNICIAN"],
      required: true,
      index: true,
    },

    position: {
      type: Number,
      required: true,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    serviceId: {
      type: Schema.Types.ObjectId,
      ref: "Service",
    },

    actionType: {
      type: String,
      enum: ["SERVICE", "NAVIGATE", "API"],
    },

    actionValue: {
      type: String,
    },
  },
  { timestamps: true },
);

export const DashboardItem = model<IDashboardItem>(
  "DashboardItem",
  DashboardItemSchema,
);