export interface Payee {
  id: string;
  name: string;
  bankName: string;
  accountNumber: string;
}

export interface TransferDraft {
  fromAccountId: string;
  payeeId: string;
  amount: number;
  note?: string;
}

export interface OtpChallenge {
  challengeId: string;
  maskedMobile: string;
  expiresAt: string;
}

export interface TransferReceipt {
  referenceNumber: string;
  amount: number;
  fee: number;
  fromAccountName: string;
  fromAccountNumber: string;
  payeeName: string;
  payeeBank: string;
  payeeAccountNumber: string;
  note?: string;
  createdAt: string;
}
