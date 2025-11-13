import createApi from "@/utils/apiFactory";
import type { FetchResponseType } from "@/types/baseResponse";

const api = createApi({ basePath: "/notifications" });

export interface Notification {
  _id: string;
  appUserId: string;
  type: "invoice" | "promotion"; // Loại thông báo: hóa đơn mới hoặc khuyến mãi
  title: string;
  content: string;
  orderId?: string | { _id: string; orderDate?: string; totalAmount?: number; status?: string }; // ID hóa đơn hoặc populated order object
  promotionId?: string | { _id: string; name?: string; description?: string; startTime?: string; endTime?: string }; // ID khuyến mãi hoặc populated promotion object
  createdAt: string;
  updatedAt?: string;
}

export interface GetNotificationsParams {
  type?: "invoice" | "promotion";
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface NotificationResponse {
  items: Notification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const notificationService = {
  // Lấy danh sách thông báo (appUserId được lấy từ JWT token)
  getNotifications: (params?: GetNotificationsParams): Promise<FetchResponseType> =>
    api.get("/getNotifications", { params }),
};

export default notificationService;

