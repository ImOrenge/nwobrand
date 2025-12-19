// PortOne SDK Types
export interface PortOnePaymentRequest {
    storeId: string;
    channelKey: string;
    paymentId: string;
    orderName: string;
    totalAmount: number;
    currency: 'CURRENCY_KRW' | 'CURRENCY_USD' | 'CURRENCY_JPY';
    payMethod: 'CARD' | 'VIRTUAL_ACCOUNT' | 'TRANSFER' | 'MOBILE_PHONE' | 'GIFT_CERTIFICATE' | 'EASY_PAY';
    customer?: {
        customerId?: string;
        fullName?: string;
        phoneNumber?: string;
        email?: string;
    };
    customData?: Record<string, any>;
    redirectUrl?: string;
    noticeUrls?: string[];
}

export interface PortOnePaymentResponse {
    code?: string; // Error code if payment failed
    message?: string; // Error message if payment failed
    paymentId?: string;
    txId?: string;
    channelKey?: string;
}

export interface PortOnePayment {
    id: string;
    transactionId: string;
    merchantId: string;
    storeId: string;
    method: {
        type: string;
        card?: {
            publisher: string;
            issuer: string;
            brand: string;
            type: string;
            ownerType: string;
            number: string;
            installmentMonth: number;
            approvalNumber: string;
        };
        virtualAccount?: {
            bankCode: string;
            bankName: string;
            accountNumber: string;
            accountHolder: string;
            dueDate: string;
        };
    };
    channel: {
        type: string;
        id: string;
        key: string;
        name: string;
        pgProvider: string;
        pgMerchantId: string;
    };
    version: string;
    requestedAt: string;
    paidAt?: string;
    orderName: string;
    amount: {
        total: number;
        taxFree: number;
        vat: number;
        supply: number;
        discount: number;
        paid: number;
        cancelled: number;
        cancelledTaxFree: number;
    };
    currency: string;
    customer?: {
        id?: string;
        name?: string;
        phoneNumber?: string;
        email?: string;
    };
    status: 'READY' | 'VIRTUAL_ACCOUNT_ISSUED' | 'PAID' | 'FAILED' | 'PARTIAL_CANCELLED' | 'CANCELLED';
    promotionId?: string;
    customData?: Record<string, any>;
}

// Toss Payments Types
export interface TossPaymentConfirmRequest {
    paymentKey: string;
    orderId: string;
    amount: number;
}

export interface TossPaymentResponse {
    mId: string;
    lastTransactionKey: string;
    paymentKey: string;
    orderId: string;
    orderName: string;
    taxExemptionAmount: number;
    status: PaymentStatus;
    requestedAt: string;
    approvedAt: string;
    useEscrow: boolean;
    cultureExpense: boolean;
    card?: CardInfo;
    virtualAccount?: VirtualAccountInfo;
    transfer?: TransferInfo;
    mobilePhone?: MobilePhoneInfo;
    giftCertificate?: GiftCertificateInfo;
    cashReceipt?: CashReceiptInfo;
    discount?: DiscountInfo;
    cancels?: CancelInfo[];
    secret?: string;
    type: string;
    easyPay?: EasyPayInfo;
    country: string;
    failure?: FailureInfo;
    isPartialCancelable: boolean;
    receipt?: ReceiptInfo;
    checkout?: CheckoutInfo;
    currency: string;
    totalAmount: number;
    balanceAmount: number;
    suppliedAmount: number;
    vat: number;
    taxFreeAmount: number;
    method: PaymentMethod;
    version: string;
}

export type PaymentStatus =
    | 'READY'
    | 'IN_PROGRESS'
    | 'WAITING_FOR_DEPOSIT'
    | 'DONE'
    | 'CANCELED'
    | 'PARTIAL_CANCELED'
    | 'ABORTED'
    | 'EXPIRED';

export type PaymentMethod =
    | '카드'
    | '가상계좌'
    | '간편결제'
    | '휴대폰'
    | '계좌이체'
    | '문화상품권'
    | '도서문화상품권'
    | '게임문화상품권';

export interface CardInfo {
    issuerCode: string;
    acquirerCode?: string;
    number: string;
    installmentPlanMonths: number;
    isInterestFree: boolean;
    interestPayer?: string;
    approveNo: string;
    useCardPoint: boolean;
    cardType: string;
    ownerType: string;
    acquireStatus: string;
    amount: number;
}

export interface VirtualAccountInfo {
    accountType: string;
    accountNumber: string;
    bankCode: string;
    customerName: string;
    dueDate: string;
    refundStatus: string;
    expired: boolean;
    settlementStatus: string;
    refundReceiveAccount?: RefundReceiveAccount;
}

export interface RefundReceiveAccount {
    bankCode: string;
    accountNumber: string;
    holderName: string;
}

export interface TransferInfo {
    bankCode: string;
    settlementStatus: string;
}

export interface MobilePhoneInfo {
    customerMobilePhone: string;
    settlementStatus: string;
    receiptUrl: string;
}

export interface GiftCertificateInfo {
    approveNo: string;
    settlementStatus: string;
}

export interface CashReceiptInfo {
    type: string;
    receiptKey: string;
    issueNumber: string;
    receiptUrl: string;
    amount: number;
    taxFreeAmount: number;
}

export interface DiscountInfo {
    amount: number;
}

export interface CancelInfo {
    cancelAmount: number;
    cancelReason: string;
    taxExemptionAmount: number;
    taxFreeAmount: number;
    refundableAmount: number;
    easyPayDiscountAmount: number;
    canceledAt: string;
    transactionKey: string;
    receiptKey?: string;
}

export interface EasyPayInfo {
    provider: string;
    amount: number;
    discountAmount: number;
}

export interface FailureInfo {
    code: string;
    message: string;
}

export interface ReceiptInfo {
    url: string;
}

export interface CheckoutInfo {
    url: string;
}

// Database Types
export interface PaymentSession {
    id: string;
    order_id: string;
    log_id: string;
    customer_email: string;
    customer_name?: string;
    amount: number;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    created_at: string;
    updated_at: string;
}

export interface Payment {
    id: string;
    session_id?: string;
    log_id: string;
    payment_key: string;
    order_id: string;
    order_name: string;
    method?: PaymentMethod;
    total_amount: number;
    status: PaymentStatus;
    customer_email: string;
    customer_name?: string;
    access_granted_at?: string;
    access_expires_at?: string;
    toss_response?: TossPaymentResponse;
    requested_at?: string;
    approved_at?: string;
    created_at: string;
    updated_at: string;
}

// API Request/Response Types
export interface CreatePaymentSessionRequest {
    logId: string;
    customerEmail: string;
    customerName?: string;
}

export interface CreatePaymentSessionResponse {
    sessionId: string;
    orderId: string;
    amount: number;
    logTitle: string;
}

export interface ConfirmPaymentRequest {
    paymentKey: string;
    orderId: string;
    amount: number;
}

export interface ConfirmPaymentResponse {
    success: boolean;
    payment?: Payment;
    accessUrl?: string;
    error?: string;
}
