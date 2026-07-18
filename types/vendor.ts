export type KycStatus = "PENDING" | "APPROVED" | "REJECTED" | "RESUBMIT_REQUIRED";

export type DocumentType =
  | "AADHAAR"
  | "PAN"
  | "GST"
  | "BUSINESS_LICENSE"
  | "VEHICLE_RC"
  | "DRIVING_LICENSE"
  | "BANK_PASSBOOK"
  | "OTHER";

export interface VendorRegistrationInput {
  name: string;
  phone: string;
  email?: string;
  businessName: string;
  ownerName: string;
  altPhone?: string;
  gstNumber?: string;
  panNumber?: string;
  categoryIds: string[]; // which Category(ies) this vendor serves
  locationIds: string[]; // which cities/localities this vendor serves
}

export interface VendorDocumentUploadInput {
  vendorId: string;
  type: DocumentType;
  filename: string;
  contentType: string;
}

// Minimum documents required before KYC can move from PENDING to APPROVED
export const REQUIRED_DOCUMENT_TYPES: DocumentType[] = ["AADHAAR", "PAN"];
