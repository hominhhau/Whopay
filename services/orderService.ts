import createApi from "@/utils/apiFactory";
import type { FetchResponseType } from "@/types/baseResponse";

const api = createApi({ basePath: "/orders" });

export interface OrderItem {
  productId: string;
  productName: string;
  productDescription?: string;
  productImages?: string[];
  productCategory?: string;
  productPrice?: number;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
}

export interface Order {
  _id: string;
  orderDate: string;
  totalAmount: number;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  paymentMethod: 'cash' | 'bank_transfer' | 'qr';
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  items: OrderItem[];
  notes?: string;
  customer?: {
    _id: string;
    customerInfo: {
      phone: string;
      fullName: string;
    };
    appUserId?: {
      _id: string;
      phone: string;
      fullName: string;
      email?: string;
    };
  };
  staffId?: {
    _id: string;
    fullName: string;
    phone?: string;
    email?: string;
  };
  branchId?: {
    _id: string;
    branchName: string;
    branchAddress?: string;
    phone?: string;
  };
  storeId?: {
    _id: string;
    storeName: string;
    storeAddress?: string;
    phone?: string;
    email?: string;
  };
  promotionsApplied?: Array<{
    promotionId?: {
      _id: string;
      name: string;
      description?: string;
      discountType?: string;
      discountValue?: number;
      conditions?: any;
      startDate?: string;
      endDate?: string;
    };
    promotionName?: string;
    promotionDescription?: string;
    discountType?: string;
    discountValue?: number;
    conditions?: any;
    startDate?: string;
    endDate?: string;
    discountAmount: number;
  }>;
  eInvoice?: {
    _id: string;
    invoiceId: string;
    invoiceDate: string;
    status: string;
    pdfUrl?: string;
    pdfData?: {
      url?: string;
      [key: string]: any;
    };
    pdfDocument?: {
      ipfsHash?: string;
      url?: string;
      verificationUrl?: string;
      fileName?: string;
      fileSize?: number;
      uploadedAt?: string;
    };
    storeInfo?: {
      storeName: string;
      storeAddress?: string;
      phone?: string;
      email?: string;
      taxCode?: string;
    };
    branchInfo?: {
      branchName: string;
      branchAddress?: string;
      phone?: string;
    };
    customerInfo?: {
      fullName: string;
      phone?: string;
      email?: string;
    };
    blockchainData?: {
      transactionHash?: string;
      blockNumber?: number;
      ipfsHash?: string;
      digitalSignature?: {
        signature?: string;
        algorithm?: string;
        dataHash?: string;
        timestamp?: string;
        signerPublicKey?: string;
      };
      status?: string;
      verifiedAt?: string;
      gasUsed?: string;
    };
    eInvoiceData?: any;
  };
  createdAt: string;
  updatedAt: string;
}

export interface GetOrdersByCustomerParams {
  phone: string;
  storeId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface GetOrdersByCustomerResponse {
  items: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const orderService = {
  getOrdersByCustomer: async (params: GetOrdersByCustomerParams): Promise<FetchResponseType> => {
    const queryParams = new URLSearchParams();
    
    queryParams.append('phone', params.phone);
    if (params.storeId) queryParams.append('storeId', params.storeId);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    return await api.get(`/getOrdersByCustomer?${queryParams.toString()}`);
  },

  getOrderById: async (orderId: string): Promise<FetchResponseType> => {
    return await api.get(`/${orderId}`);
  }
};

export default orderService;
