import { Types } from "mongoose";
import { OldBoilerEnquiryDetail } from "../models/enquiry/oldBoiler.model";
import { deleteMultipleFromS3 } from "./s3.utils";

export interface IOldBoilerDetail {
  brand?: string;
  model?: string;
  boilerType?: string;
  capacity?: string;
  age?: string;
  condition?: string;
  technology?: string;
  photos?: string[];
}

interface IHandleOldBoilerEnquiryParams {
  enquiryId: Types.ObjectId;
  oldBoilerDetails: IOldBoilerDetail[];
}

// ✅ USED properly now
interface IOldBoilerResult {
  oldBoilerDoc: {
    toObject: () => Record<string, unknown>;
  };
  noOfBoilers: number;
}

export const handleOldBoilerEnquiry = async ({
  enquiryId,
  oldBoilerDetails,
}: IHandleOldBoilerEnquiryParams): Promise<IOldBoilerResult> => {
  if (!Array.isArray(oldBoilerDetails) || !oldBoilerDetails.length) {
    throw new Error("Old boiler details are required for OLD_BOILER enquiry");
  }

  const oldBoilerDoc = await OldBoilerEnquiryDetail.create({
    enquiryId,
    oldBoilerDetails,
  });

  return {
    oldBoilerDoc,
    noOfBoilers: oldBoilerDetails.length,
  };
};

export const cleanupOldBoilerPhotos = async (
  oldBoilerDetails: IOldBoilerDetail[] = [],
): Promise<void> => {
  try {
    if (!Array.isArray(oldBoilerDetails) || oldBoilerDetails.length === 0)
      return;

    const allPhotos = oldBoilerDetails.flatMap((boiler) =>
      Array.isArray(boiler.photos) ? boiler.photos : [],
    );

    if (allPhotos.length > 0) {
      await deleteMultipleFromS3(allPhotos);
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("Old boiler photos cleanup failed:", error.message);
    } else {
      console.error("Old boiler photos cleanup failed:", error);
    }
  }
};

export const cleanupCopperPipingImages = async (
  images: string[] = [],
): Promise<void> => {
  try {
    if (!Array.isArray(images) || images.length === 0) return;

    await deleteMultipleFromS3(images);
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("Copper piping images cleanup failed:", error.message);
    } else {
      console.error("Copper piping images cleanup failed:", error);
    }
  }
};
