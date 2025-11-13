import createApi from "@/utils/apiFactory";
import type { FetchResponseType } from "@/types/baseResponse";

const api = createApi({ basePath: "/stores" });

export interface Store {
  _id: string;
  storeName: string;
  storePhone?: string;
  storeEmail?: string;
  storeLogo?: string;
  address?: string;
}

export interface GetStoresByCustomerPhoneParams {
  phone: string;
}

export interface GetStoresByCustomerPhoneResponse {
  items: Store[];
  total: number;
}

export const storeService = {
  getStoresByCustomerPhone: async (params: GetStoresByCustomerPhoneParams): Promise<FetchResponseType> => {
    const queryParams = new URLSearchParams();
    queryParams.append('phone', params.phone);
    
    return await api.get(`/getStoresByCustomerPhone?${queryParams.toString()}`);
  }
};

export default storeService;
