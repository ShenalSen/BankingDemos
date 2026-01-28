export type Account = {
  id?: string;
  userId: string;
  accountType: "savings" | "checking" | "credit";
  currency: "USD" | "EUR" | "GBP" | "LKR";
  accountNumber: string;
  balance: number;
  createdAt?: Date;
  updatedAt?: Date;
  status?: "active" | "inactive";
};

export type AccountPayload = {
  username: string;
  accountType: "savings" | "checking" | "credit";
  currency: "USD" | "EUR" | "GBP" | "LKR";
  initialDeposit: number;
};

export type MoneyTransfer = {
  fromAccountNumber: string;
  toAccountNumber: string;
  amount: number;
};

export type MoneyTransferExtended = MoneyTransfer & {
  bank: string;
  beneficiaryName: string;
  remarks?: string;
};

type CreditCard = {
  number: string;
  expirationDate: string;
  cvv: string;
};

export type BillPayment = {
  creditCard: CreditCard;
  amount: number;
  currency: "USD" | "EUR" | "GBP" | "LKR";
  merchantId: string;
  merchantName: string;
  timestamp: string;
  orderReference: string;
  accountType?: "savings" | "checking" | "credit";
  description?: string;
};

export type CreditCardStatus = {
  application_id?: string;
  cms_status?: "APPROVED" | "REJECTED" | "PENDING";
  workflow_status?: string;
  message?: string
}

export type BillPaymentResponse = {
  status: "success" | "failure";
  message?: string;
  error?: string;
  transactionId?: string;
  amount?: string;
  currency?: "USD" | "EUR" | "GBP" | "LKR";
};

export type CreditCardRequest = {
  first_name?: string;
  last_name?: string;
  email?: string;
  social_security_number: string;
  phone?: string;
  address?: string;
  credit_limit?: number;
  approved_credit_limit?: number;
  annual_income: number;
  employment_status: "Employed" | "Unemployed" | "Self-Employed";
  status?: "APPROVED" | "REJECTED" | "PENDING";
  userId?: string;
  application_id?: string;
  message?: string;
  name?: string;
  credit_score?: string;
  credit_rating?: string;
  workflow_status?: string;
};

export type CreditCardRequestResponse = {
  creditScore: number;
  creditRating: "Excellent" | "Good" | "Fair" | "Poor";
  requestedCreditLimit: number;
  approvedCreditLimit: number;
  message: string;
};

export type AccountEditPayload = {
  accountNumber: string;
  amount?: number;
  currency?: "USD" | "EUR" | "GBP" | "LKR";
  transactionType?: "withdraw" | "deposit";
  accountType?: "savings" | "checking" | "credit";
  status?: "active" | "inactive";
};


export type WorkflowCIBScorePayload = {
  customer_id: string;
  applicant_name: string;
  social_security_number: string;
  address: string;
  request_purpose: string;
  reference_number: string;
  workflow_status: string;
}

export type WorkflowCreditRatingPayload = {
  customer_id: string;
  application_id: string;
  workflow_status: string;
}

export type WorkflowCreditLimitPayload = {
  customer_id: string;
  application_id: string;
  credit_score: number;
  credit_rating: string;
  credit_limit: number;
  workflow_status: string;
}