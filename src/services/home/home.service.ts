import { getHomeBannerListService } from "../homeBanner/homeBanner.service";
import {
  DashboardSectionResponse,
  getDashboardItemsService,
} from "../dashboard/dashboard.service";

import { HomeBannerPlain } from "../../types/homeBanner.types";

// --------------------
type AppType = "USER" | "TECHNICIAN";

// --------------------
interface HomeScreenResponse {
  banners: HomeBannerPlain[];
  dashboard: DashboardSectionResponse[];
}

// --------------------
export const getHomeScreenService = async (
  type: AppType,
): Promise<HomeScreenResponse> => {
  const [banners, dashboard] = await Promise.all([
    getHomeBannerListService({ appType: type }),
    getDashboardItemsService({ appType: type }),
  ]);

  return {
    banners,
    dashboard,
  };
};