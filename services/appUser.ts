import createApi from "@/utils/apiFactory";
import type { FetchResponseType } from "@/types/baseResponse";

const api = createApi({ basePath: "/app-user" });

export interface SpendingStats {
  totalSpending: number;
  invoiceCount: number;
  recentInvoices: Array<{
    _id: string;
    orderDate: string;
    totalAmount: number;
    status: string;
    paymentStatus: string;
    storeName?: string;
    items: Array<{
      productName: string;
      quantity: number;
      unitPrice: number;
      totalAmount: number;
    }>;
  }>;
  recentEInvoices: Array<{
    _id: string;
    invoiceId: string;
    invoiceDate: string;
    totalAmount: number;
    status: string;
  }>;
  appUser: {
    _id: string;
    fullName: string;
    phone: string;
  };
  period: {
    startOfMonth: string;
    endOfMonth: string;
  };
}

export interface UpdateProfileData {
  fullName?: string;
  email?: string;
  address?: string;
  birthDate?: string;
  gender?: string;
  avatar?: string;
}

export interface MonthlySpendingData {
  year: number;
  month: number;
  monthName: string;
  totalSpending: number;
}

export const appUserService = {
  getUserSpendingStats: async (appUserId: string): Promise<FetchResponseType> => {
    return await api.get(`/spending-stats/${appUserId}`);
  },

  getMonthlySpendingStats: async (appUserId: string, months: number = 6): Promise<FetchResponseType> => {
    return await api.get(`/monthly-spending/${appUserId}?months=${months}`);
  },

  updateProfile: async (data: UpdateProfileData, avatarFile?: { uri: string; type?: string; name?: string }): Promise<FetchResponseType> => {
    // Nếu có file ảnh, tạo FormData
    if (avatarFile) {
      const formData = new FormData();
      
      // Thêm các field text
      if (data.fullName) formData.append('fullName', data.fullName);
      if (data.email) formData.append('email', data.email);
      if (data.address) formData.append('address', data.address);
      if (data.birthDate) formData.append('birthDate', data.birthDate);
      if (data.gender) formData.append('gender', data.gender);
      
      // Tạo file object cho React Native
      const file: any = {
        uri: avatarFile.uri,
        type: avatarFile.type || 'image/jpeg',
        name: avatarFile.name || 'avatar.jpg',
      };
      
      formData.append('avatar', file);
      
      return await api.put({
        path: '/update-profile',
        data: formData,
      });
    }
    
    // Nếu không có file, gửi JSON như cũ
    return await api.put({
      path: '/update-profile',
      data,
    });
  },

  /**
   * Cập nhật push notification token lên backend
   * Backend sẽ lưu token này để gửi push notifications cho user
   */
  updatePushToken: async (pushToken: string): Promise<FetchResponseType> => {
    try {
      // Gửi token lên backend qua endpoint update-profile
      // Backend sẽ lưu token vào user model
      return await api.put({
        path: '/update-profile',
        data: {
          pushToken: pushToken,
        },
      });
    } catch (error) {
      console.error('Error updating push token:', error);
      throw error;
    }
  },
};

export default appUserService;

