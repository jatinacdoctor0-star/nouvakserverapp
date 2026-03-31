import mongoose, { FilterQuery } from "mongoose";
import {
  DashboardItem,
  IDashboardItem,
} from "../../models/dashboard/dashboard.model";

// --------------------
// TYPES
// --------------------
type AppType = "USER" | "TECHNICIAN";

interface GetDashboardParams {
  appType?: AppType;
}

export interface DashboardSectionResponse {
  section: string;
  title: string;
  items: IDashboardItem[];
}

// --------------------
// GET DASHBOARD (GROUPED)
export const getDashboardItemsService = async ({
  appType,
}: GetDashboardParams): Promise<DashboardSectionResponse[]> => {
  const matchStage: any = { isActive: true };
  if (appType) matchStage.appType = appType;

  const aggregation = await DashboardItem.aggregate([
    { $match: matchStage },

    // Lookup service info
    {
      $lookup: {
        from: "services", // Mongo collection name
        localField: "serviceId", // your DashboardItem should have a reference field
        foreignField: "_id",
        as: "service",
      },
    },
    { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } },

    // Add unitPrice and other service info to the item
    {
      $addFields: {
        unitPrice: "$service.unitPrice",
        serviceName: "$service.name",
        serviceCategory: "$service.category",
      },
    },

    // Sort items by position
    { $sort: { position: 1 } },

    // Group by section
    {
      $group: {
        _id: "$section",
        title: { $first: { $ifNull: ["$sectionTitle", "$section"] } },
        items: { $push: "$$ROOT" },
      },
    },

    // Project final response
    {
      $project: {
        section: "$_id",
        title: 1,
        items: 1,
        // _id: 0,
        // service:0
      },
    },

    // Optional: sort sections alphabetically
    { $sort: { section: 1 } },
  ]);

  return aggregation as DashboardSectionResponse[];
};

// --------------------
// CREATE
// --------------------
export const createDashboardItemService = async (payload: {
  name: string;
  iconUrl: string;
  section: "QUICK_SERVICES" | "BOOKING" | "OTHER" | "REQUEST" | "UTILITIES";
  sectionTitle?: string;
  appType: AppType;
  position: number;
  actionType?: "NAVIGATE" | "API";
  actionValue?: string;
}): Promise<IDashboardItem> => {
  const item = new DashboardItem({
    name: payload.name,
    iconUrl: payload.iconUrl,
    section: payload.section,
    appType: payload.appType,
    position: payload.position,

    ...(payload.sectionTitle && { sectionTitle: payload.sectionTitle }),
    ...(payload.actionType && { actionType: payload.actionType }),
    ...(payload.actionValue && { actionValue: payload.actionValue }),
  });

  return item.save();
};

// --------------------
// UPDATE
// --------------------
export const updateDashboardItemService = async (
  id: string,
  payload: Partial<{
    name: string;
    iconUrl: string;
    section: "QUICK_SERVICES" | "BOOKING" | "OTHER";
    sectionTitle: string;
    appType: AppType;
    position: number;
    actionType: "NAVIGATE" | "API";
    actionValue: string;
    isActive: boolean;
  }>,
): Promise<IDashboardItem | null> => {
  // ✅ Prevent invalid ObjectId crash
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid dashboard item ID");
  }

  return DashboardItem.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true },
  );
};

// --------------------
// DELETE
// --------------------
export const deleteDashboardItemService = async (
  id: string,
): Promise<IDashboardItem | null> => {
  // ✅ Prevent crash
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid dashboard item ID");
  }

  return DashboardItem.findByIdAndDelete(id);
};
