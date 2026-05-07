import { Types } from "mongoose";
import { IOldBoilerDetail } from "../utils/oldBoiler";

export type EnquirySubType =
  | "OLD_BOILER"
  | "COPPER_PIPING"
  | "BOOKING"
  | "AMC"
  | "FREE_CONSULTATION";

export interface IServiceItem {
  service_id: Types.ObjectId | string;
  acType?: string;
  quantity?: number;
}

export interface ICopperPipingDetails {
  propertyType: string;
  acTypes: string[];
  outdoorUnitLocation: string;
  pipeLength: number;
  additionalNotes?: string;
  images: string[];
}

/* ---------- AMC TYPES ---------- */

export interface IAMCItem {
  type: string;
  quantity: number;
}

export interface IAMCCategory {
  category: string;
  items: IAMCItem[];
}

export interface IAMCPayload {
  place?: string;
  comment?: string;
  username?: string;
  phoneNumber?: string;
  address?: string;
  categoryDetails: IAMCCategory[];
}

// export interface IOldBoilerDetail {
//   brand?: string;
//   model?: string;
//   boilerType?: string;
//   capacity?: string;
//   age?: string;
//   condition?: string;
//   technology?: string;
//   photos?: string[];
// }
interface IServiceInput {
  service_id: Types.ObjectId | string;

  serviceType?: "Sterilization" | "Repair" | "Installation";

  quantity?: number;

  attributes?: {
    subType?: string;
    variant?: string;
  };
}
export interface ICreateEnquiryPayload {
  addressId: Types.ObjectId | string;
  slot: string;
  date: string;

  name?: string;
  subType: EnquirySubType;

  oldBoilerDetails?: IOldBoilerDetail[];
  copperPipingDetails?: ICopperPipingDetails;
  amcDetails?: IAMCPayload;

  serviceDetails: IServiceInput[];
  amount?: number;
  order_id?: string;
}

export interface IUserContext {
  _id: Types.ObjectId;
}

export interface IGetEnquiriesQuery {
  page?: string;
  limit?: string;
  search?: string;
  sortby?: string;
  orderby?: "asc" | "desc";
}

export interface IUserContext {
  _id: Types.ObjectId;
}

export interface IGetEnquiriesParams {
  userId?: string;
}

export interface IEnquiryResponse {
  enquiryId: string;
  type: string;
  subType: string;
  status: string;
  createdAt: Date;
}
