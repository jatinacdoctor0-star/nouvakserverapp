import { Schema, model, Document, Types } from "mongoose";

/**
 * SERVICE DETAIL
 */
export interface IServiceDetail {
  service_id: Types.ObjectId;
  serviceType?: string;
  quantity?: string;
  acType?: string;
  place?: string;
  otherService?: string;
  comment?: string;
  services?: Record<string, unknown>[]; // ✅ fixed
}

/**
 * ORDER ITEM
 */
export interface IOrderItem {
  item?: string;
  quantity?: string;
  price?: Types.Decimal128;
}

/**
 * TAX
 */
export interface ITax {
  gst?: number;
  cgst?: number;
  sgst?: number;

  taxableAmount?: Types.Decimal128;
  cgstAmount?: Types.Decimal128;
  sgstAmount?: Types.Decimal128;
  totalTax?: Types.Decimal128;
}

/**
 * BOOKING DOCUMENT
 */
export interface IBooking extends Document {
  user_id: Types.ObjectId;
  bookingId?: string;
  invoiceId?: string;

  serviceDetails: IServiceDetail[];

  addressDetails: Record<string, unknown>[]; // ✅ fixed
  couponDetails?: Record<string, unknown>; // ✅ fixed

  slot: "FIRST_HALF" | "SECOND_HALF";

  enquiryId?: Types.ObjectId;

  date: Date;

  status:
    | "BOOKED"
    | "ASSIGNMENT_PENDING"
    | "TECHNICIAN_ASSIGNED"
    | "PAYMENT_PENDING"
    | "PAID"
    | "IN_PROGRESS"
    | "JOB_PENDING"
    | "COMPLETE"
    | "CANCELLED";

  amount: Types.Decimal128;

  order_id?: string;

  assigned_to?: Types.ObjectId;

  orderItems?: IOrderItem[];

  tax?: ITax;

  grandTotal?: Types.Decimal128;

  originalTotal?: string;
  isCouponApply?: string;
  discountAmount?: string;
  discountedTotal?: string;
  discount?: string;

  invoiceUrl?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

const serviceDetailSchema = new Schema<IServiceDetail>(
  {
    service_id: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    serviceType: { type: String },
    quantity: { type: String },
    acType: { type: String, default: "" },
    place: { type: String, default: "" },
    otherService: { type: String, default: "" },
    comment: { type: String, default: "" },

    services: {
      type: [Schema.Types.Mixed],
      default: [],
    },
  },
  { _id: false },
);

/**
 * SCHEMA
 */
const bookingSchema = new Schema<IBooking>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    bookingId: { type: String },
    invoiceId: { type: String },

    serviceDetails: {
      type: [serviceDetailSchema],
      default: [],
    },

    //  FIXED
    addressDetails: {
      type: [Schema.Types.Mixed] as unknown as Record<string, unknown>[],
      default: [],
    },

    //  FIXED
    couponDetails: {
      type: Schema.Types.Mixed,
      default: {},
    },

    slot: {
      type: String,
      enum: ["FIRST_HALF", "SECOND_HALF"],
      required: true,
    },

    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: "Enquiry",
    },

    date: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "BOOKED",
        "ASSIGNMENT_PENDING",
        "TECHNICIAN_ASSIGNED",
        "PAYMENT_PENDING",
        "PAID",
        "IN_PROGRESS",
        "JOB_PENDING",
        "COMPLETE",
        "CANCELLED",
      ],
      default: "BOOKED",
      required: true,
    },

    amount: {
      type: Schema.Types.Decimal128,
      required: true,
    },

    order_id: { type: String, default: "" },

    assigned_to: {
      type: Schema.Types.ObjectId,
      ref: "Technician",
    },

    orderItems: [
      {
        item: { type: String },
        quantity: { type: String },
        price: { type: Schema.Types.Decimal128 },
      },
    ],

    tax: {
      gst: { type: Number },
      cgst: { type: Number },
      sgst: { type: Number },

      taxableAmount: { type: Schema.Types.Decimal128 },
      cgstAmount: { type: Schema.Types.Decimal128 },
      sgstAmount: { type: Schema.Types.Decimal128 },
      totalTax: { type: Schema.Types.Decimal128 },
    },

    grandTotal: {
      type: Schema.Types.Decimal128,
    },

    originalTotal: { type: String, default: "" },
    isCouponApply: { type: String, default: "2" },
    discountAmount: { type: String, default: "" },
    discountedTotal: { type: String, default: "" },
    discount: { type: String, default: "" },

    invoiceUrl: { type: String },
  },
  {
    timestamps: true,
  },
);

/**
 * MODEL
 */
const Booking = model<IBooking>("Booking", bookingSchema);

export default Booking;
