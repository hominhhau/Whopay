import createApi from "@/utils/apiFactory";
import type { FetchResponseType } from "@/types/baseResponse";

const api = createApi({ basePath: "/promotions" });

export interface GetPromotionsParams {
  storeId?: string;
  branchId?: string;
  isActive?: boolean | string;
  showToAppUsers?: boolean | string; // Filter khuyến mãi được hiển thị cho app user
  search?: string;
  type?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface Promotion {
  _id: string;
  name: string;
  description?: string;
  code?: string;
  config: {
    type: string;
    value?: number;
    value_unit?: string;
    [key: string]: any;
  };
  startTime: string;
  endTime: string;
  isActive: boolean;
  isAutomatic?: boolean;
  priority?: number;
  showToAppUsers?: boolean; // Khuyến mãi được hiển thị và thông báo cho app user
  storeId?: string;
  branchId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const promotionService = {
  getPromotions: (params?: GetPromotionsParams): Promise<FetchResponseType> =>
    api.get("/getPromotions", { params }),
  
  getPromotionById: (id: string): Promise<FetchResponseType> =>
    api.get(`/getPromotion/${id}`),
};

export default promotionService;

