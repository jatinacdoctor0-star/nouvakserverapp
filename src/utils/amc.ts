import { Types } from "mongoose";
import { AMC, IAMC } from "../models/enquiry/amc.model";
import { IAMCPayload } from "../types/enquiry.types";

interface IHandleAMCParams {
  enquiryId: Types.ObjectId;
  userId: Types.ObjectId;
  amc: IAMCPayload;
}

interface IAMCResult {
  amcDoc: IAMC;
  totalUnits: number;
}

export const handleAMCEnquiry = async ({
  enquiryId,
  userId,
  amc,
}: IHandleAMCParams): Promise<IAMCResult> => {
  /* ---------- BASIC VALIDATION ---------- */
  if (!amc?.categoryDetails?.length) {
    throw new Error("AMC_DETAILS_REQUIRED");
  }

  let totalUnits = 0;

  /* ---------- DEEP VALIDATION ---------- */
  for (const category of amc.categoryDetails) {
    if (!category.category) {
      throw new Error("CATEGORY_REQUIRED");
    }

    if (!Array.isArray(category.items) || !category.items.length) {
      throw new Error(`ITEMS_REQUIRED_FOR_${category.category}`);
    }

    for (const item of category.items) {
      if (!item.type) {
        throw new Error("ITEM_TYPE_REQUIRED");
      }

      const quantity = Number(item.quantity);

      if (!quantity || quantity < 1) {
        throw new Error("INVALID_ITEM_QUANTITY");
      }

      totalUnits += quantity;
    }
  }

  /* ---------- CREATE AMC ---------- */
  const amcDoc = await AMC.create({
    enquiryId,
    user_id: userId,

    place: amc.place || "",
    comment: amc.comment || "",
    username: amc.username || "",
    phoneNumber: amc.phoneNumber || "",
    address: amc.address || "",

    categoryDetails: amc.categoryDetails,
  });

  /* ---------- RETURN ---------- */
  return {
    amcDoc, // ✅ return full mongoose doc (typed)
    totalUnits,
  };
};
