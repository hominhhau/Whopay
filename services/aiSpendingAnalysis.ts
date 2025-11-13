// Interface cho AI Spending Analysis Response từ Backend

export interface CategorySpending {
  name: string; // Tên ngành hàng
  value: number; // Số tiền chi tiêu (VND)
  color?: string; // Màu sắc cho biểu đồ (optional, FE có thể tự generate)
  percentage?: number; // Tỷ lệ phần trăm so với tổng (optional, FE có thể tự tính)
}

export interface AISuggestion {
  categoryName: string; // Tên ngành hàng
  type: 'suggestion' | 'warning' | 'tip'; // Loại gợi ý
  icon: 'bulb' | 'alert-circle' | 'leaf' | 'trending-up' | 'trending-down' | 'heart' | 'water'; // Icon name (Ionicons)
  iconColor: string; // Màu icon (hex code)
  percentageChange?: number; // Phần trăm thay đổi (optional, không so sánh với tháng trước)
  message: string; // Nội dung gợi ý đầy đủ
  highlights?: number[]; // Các số cần highlight trong message (optional)
  cardColor?: 'blue' | 'red' | 'green'; // Màu card (optional, FE có thể map từ type)
}

export interface AISpendingAnalysisResponse {
  success: boolean;
  message?: string;
  data: {
    // Thông tin tổng quan
    summary: {
      totalSpending: number; // Tổng chi tiêu tháng này (VND)
    };
    
    // Dữ liệu chi tiêu theo ngành hàng
    categories: CategorySpending[];
    
    // Gợi ý từ AI
    suggestions: AISuggestion[];
    
    // Metadata
    metadata: {
      analysisDate: string; // ISO date string
      period: {
        currentMonth: string; // Format: "YYYY-MM"
      };
      userId: string;
    };
  };
}

// Màu sắc mặc định cho các ngành hàng (nếu BE không trả về)
export const DEFAULT_CATEGORY_COLORS: Record<string, string> = {
  'Tạp hóa & Nhu yếu phẩm': '#FF6B6B',
  'Thực phẩm tươi sống': '#4ECDC4',
  'Đồ uống & Đồ ăn nhanh (F&B)': '#45B7D1',
  'Chăm sóc cá nhân & Mỹ phẩm': '#FDCB6E',
  'Mẹ & Bé': '#FD79A8',
  'Điện tử & Phụ kiện': '#0984E3',
  'Đồ dùng văn phòng & học sinh': '#A29BFE',
  'Dịch vụ & Giải trí': '#E17055',
  'Hàng xây dựng & Dụng cụ': '#2D3436',
};

// Map type sang card color
export const SUGGESTION_TYPE_COLORS: Record<AISuggestion['type'], 'blue' | 'red' | 'green'> = {
  suggestion: 'blue',
  warning: 'red',
  tip: 'green',
};

import createApi from "@/utils/apiFactory";
import type { FetchResponseType } from "@/types/baseResponse";

const api = createApi({ basePath: "/ai" });

// Service để fetch data từ API
export const aiSpendingAnalysisService = {
  /**
   * Lấy phân tích chi tiêu với AI
   * @param month - Tháng cần phân tích (format: "YYYY-MM"), nếu không có thì lấy tháng hiện tại
   * @returns Promise<FetchResponseType> với data là AISpendingAnalysisResponse['data']
   */
  async getAnalysis(month?: string): Promise<FetchResponseType> {
    const params = month ? { month } : undefined;
    return await api.get({
      path: '/spending-analysis',
      params,
    });
  },
};

