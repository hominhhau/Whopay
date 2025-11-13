import createApi from "@/utils/apiFactory";
import type { FetchResponseType } from "@/types/baseResponse";

const api = createApi({ basePath: "/store-customers" });

export interface StoreCustomer {
  _id: string;
  storeId: {
    _id: string;
    storeName: string;
    storeAddress?: string;
  };
  appUserId?: {
    _id: string;
    fullName: string;
    phone: string;
    email?: string;
    userCode?: string;
  };
  customerInfo: {
    phone: string;
    fullName: string;
  };
  loyaltyInfo: {
    currentPoints: number;
    totalEarnedPoints: number;
    totalUsedPoints: number;
    currentTier: string;
  };
  spendingInfo: {
    totalSpent: number;
    totalOrders: number;
    averageOrderValue: number;
    lastOrderDate: string;
  };
  promotionInfo: {
    totalPromotionsUsed: number;
    totalDiscountReceived: number;
  };
  contactPreferences: {
    sms: boolean;
    email: boolean;
    phone: boolean;
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface GetAllStoreCustomersByPhoneParams {
  phone: string;
}

export interface GetAllStoreCustomersByPhoneResponse extends FetchResponseType {
  data?: StoreCustomer[];
}

export const storeCustomerService = {
  getAllStoreCustomersByPhone: async (params: GetAllStoreCustomersByPhoneParams): Promise<GetAllStoreCustomersByPhoneResponse> => {
    return await api.get(`/getAllStoreCustomersByPhone/${params.phone}`);
  }
};

export default storeCustomerService;
