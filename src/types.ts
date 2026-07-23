export type KycStatus = "Verified" | "Pending" | "Suspended";
export type CollectionStatus =
  | "Draft"
  | "Pending verification"
  | "Confirmed"
  | "Disputed";
export type AdvanceStatus = "Disbursed" | "Repaid" | "Suspended";
export type CallbackStatus = "Received" | "Pending" | "Failed";
export type CollectionSource = "Field app" | "AI extraction";
export type IntegrationMode =
  | "KiliMax Full Stack"
  | "Onboarding";
export type PartnerStatus = "Live" | "Attention" | "Onboarding" | "Suspended";
export type ReadinessStatus = "Ready" | "Review" | "Blocked";
export type FacilityStatus = "Approved" | "Drawn" | "Partially repaid" | "Repaid" | "Suspended";
export type FacilityPayoutMode = "Controlled account" | "Direct farmer payout";
export type RepaymentStatus = "Matched" | "Pending" | "Exception";
export type EventStatus = "Delivered" | "Pending" | "Failed" | "Retried";
export type CollectionRunStatus =
  | "Draft"
  | "Assigned"
  | "Accepted"
  | "Collecting"
  | "Collection completed"
  | "In transit"
  | "Arrived"
  | "Handed over";

export interface Cooperative {
  id: string;
  name: string;
  region: string;
  integrationMode: IntegrationMode;
  status: PartnerStatus;
  farmersCount: number;
  agentsCount: number;
  routesCount: number;
  dataQuality: number;
  currentPayables: number;
  outstandingAdvance: number;
  lastSyncAt: string;
  processorLabel: string;
}

export interface Farmer {
  id: string;
  cooperativeId: string;
  memberNumber: string;
  name: string;
  phone: string;
  village: string;
  kycStatus: KycStatus;
  monthlyPayable: number;
  lastDeliveryDate: string;
  loopCustomerId?: string;
  joinedAt: string;
  activeCows: number;
  paymentChannel: "M-PESA" | "Bank account";
}

export interface FieldAgent {
  id: string;
  cooperativeId: string;
  name: string;
  phone: string;
  assignedRouteIds: string[];
  collectionsToday: number;
  litresToday: number;
  syncStatus: "Synced" | "Queued";
  varianceRate: number;
}

export interface CollectionRoute {
  id: string;
  cooperativeId: string;
  name: string;
  region: string;
  agentId: string;
  assignedFarmers: number;
  visitedFarmers: number;
  plannedLitres: number;
  collectedLitres: number;
  status: "In progress" | "Completed" | "Not started";
}

export interface CollectionRun {
  id: string;
  cooperativeId: string;
  routeId: string;
  routeName: string;
  date: string;
  shift: "Morning" | "Evening";
  agentId: string;
  agentName: string;
  plannedFarmers: number;
  visitedFarmers: number;
  plannedLitres: number;
  collectedLitres: number;
  collectionIds: string[];
  containers: number;
  status: CollectionRunStatus;
  publishedAt?: string;
  acceptedAt?: string;
  startedAt?: string;
  departedAt?: string;
  arrivedAt?: string;
}

export interface MilkCollection {
  id: string;
  cooperativeId: string;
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
  receiptNumber?: string;
  runId?: string;
}

export interface ReadinessEvidence {
  label: string;
  value: string;
  result: "Positive" | "Neutral" | "Attention";
}

export interface CreditReadiness {
  farmerId: string;
  cooperativeId: string;
  status: ReadinessStatus;
  evidence: ReadinessEvidence[];
  reason: string;
  updatedAt: string;
}

export interface Advance {
  id: string;
  cooperativeId: string;
  farmerId: string;
  payableReference: string;
  offerId: string;
  grossAmount: number;
  facilityFee: number;
  netDisbursed: number;
  status: AdvanceStatus;
  callbackStatus: CallbackStatus;
  requestedAt: string;
  disbursedAt: string;
  channel: "USSD" | "Farmer app";
}

export interface CooperativeFacility {
  id: string;
  cooperativeId: string;
  approvedLimit: number;
  drawnAmount: number;
  repaidAmount: number;
  payoutMode: FacilityPayoutMode;
  status: FacilityStatus;
  purpose: string;
  farmerCount: number;
  approvedAt: string;
  settlementReference: string;
}

export interface Repayment {
  id: string;
  cooperativeId: string;
  product: "Farmer Advance" | "Cooperative Facility";
  referenceId: string;
  payableReference?: string;
  checkOffReference?: string;
  bankReference?: string;
  settlementBatch: string;
  expectedAmount?: number;
  amount: number;
  status: RepaymentStatus;
  initiatedAt: string;
  completedAt?: string;
  difference: number;
}

export interface IntegrationEvent {
  id: string;
  cooperativeId: string;
  type: string;
  referenceId: string;
  direction: "KiliMax → LOOP" | "LOOP → KiliMax";
  status: EventStatus;
  occurredAt: string;
  attempts: number;
}

export interface Activity {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  type: "task" | "collection" | "verification" | "advance" | "settlement" | "facility";
}

export interface DemoState {
  cooperatives: Cooperative[];
  farmers: Farmer[];
  agents: FieldAgent[];
  routes: CollectionRoute[];
  collectionRuns: CollectionRun[];
  collections: MilkCollection[];
  readiness: CreditReadiness[];
  advances: Advance[];
  facilities: CooperativeFacility[];
  repayments: Repayment[];
  integrationEvents: IntegrationEvent[];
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
  runId?: string;
}

export interface CreateCollectionRunInput {
  routeId: string;
  date: string;
  shift: "Morning" | "Evening";
  agentId: string;
  plannedFarmers: number;
  plannedLitres: number;
}

export interface VerificationInput {
  collectionId: string;
  confirmedLitres: number;
  qualityGrade: "A" | "B" | "Rejected";
  pricePerLitre: number;
  adjustmentReason: string;
}
