export type KycStatus = "Verified" | "Pending" | "Suspended";
export type CollectionStatus =
  | "Draft"
  | "Pending verification"
  | "Confirmed"
  | "Disputed";
export type AdvanceStatus = "Disbursed" | "Repaid" | "Suspended";
export type CallbackStatus = "Received" | "Pending" | "Failed";
export type CollectionSource = "Field app" | "AI extraction";

export interface Farmer {
  id: string;
  memberNumber: string;
  name: string;
  phone: string;
  village: string;
  kycStatus: KycStatus;
  monthlyPayable: number;
  lastDeliveryDate: string;
}

export interface MilkCollection {
  id: string;
  farmerId: string;
  agentName: string;
  route: string;
  fieldLitres: number;
  confirmedLitres?: number;
  qualityGrade?: "A" | "B" | "Rejected";
  pricePerLitre?: number;
  status: CollectionStatus;
  collectedAt: string;
  verifiedAt?: string;
  adjustmentReason?: string;
  syncStatus: "Synced" | "Queued";
  source?: CollectionSource;
  importBatchId?: string;
}

export interface Advance {
  id: string;
  farmerId: string;
  payableReference: string;
  grossAmount: number;
  facilityFee: number;
  netDisbursed: number;
  status: AdvanceStatus;
  callbackStatus: CallbackStatus;
  requestedAt: string;
  disbursedAt: string;
}

export interface Activity {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  type: "collection" | "verification" | "advance" | "settlement";
}

export interface DemoState {
  farmers: Farmer[];
  collections: MilkCollection[];
  advances: Advance[];
  activities: Activity[];
  settledFarmerIds: string[];
}

export interface DraftCollectionInput {
  farmerId: string;
  litres: number;
  route: string;
  agentName: string;
  source?: CollectionSource;
  importBatchId?: string;
}

export interface VerificationInput {
  collectionId: string;
  confirmedLitres: number;
  qualityGrade: "A" | "B" | "Rejected";
  pricePerLitre: number;
  adjustmentReason: string;
}
