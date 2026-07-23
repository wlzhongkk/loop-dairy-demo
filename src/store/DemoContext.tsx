import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { initialDemoState } from "../data/demoData";
import type {
  Advance,
  CooperativeFacility,
  CreditReadiness,
  CreateCollectionRunInput,
  DemoState,
  DraftCollectionInput,
  FacilityPayoutMode,
  VerificationInput,
  CollectionRunStatus,
} from "../types";

const STORAGE_KEY = "loop-dairy-product-suite-state-v6";

type Action =
  | { type: "ADD_DRAFT"; payload: DraftCollectionInput }
  | { type: "CREATE_COLLECTION_RUN"; payload: CreateCollectionRunInput }
  | { type: "SET_COLLECTION_RUN_STATUS"; payload: { runId: string; status: CollectionRunStatus } }
  | { type: "CONFIRM_COLLECTION"; payload: VerificationInput }
  | {
      type: "REQUEST_ADVANCE";
      payload: { farmerId: string; amount: number; advance: Advance };
    }
  | { type: "SETTLE_FARMER"; payload: { farmerId: string } }
  | {
      type: "SET_FACILITY_PAYOUT_MODE";
      payload: { facilityId: string; payoutMode: FacilityPayoutMode };
    }
  | { type: "DRAW_FACILITY"; payload: { facility: CooperativeFacility } }
  | { type: "RESET" };

interface DemoContextValue {
  state: DemoState;
  addDraftCollection: (input: DraftCollectionInput) => void;
  createCollectionRun: (input: CreateCollectionRunInput) => string;
  setCollectionRunStatus: (runId: string, status: CollectionRunStatus) => void;
  confirmCollection: (input: VerificationInput) => void;
  requestAdvance: (farmerId: string, amount: number) => Advance;
  settleFarmer: (farmerId: string) => void;
  setFacilityPayoutMode: (
    facilityId: string,
    payoutMode: FacilityPayoutMode,
  ) => void;
  drawFacility: (
    cooperativeId: string,
    amount: number,
    payoutMode: FacilityPayoutMode,
  ) => CooperativeFacility;
  resetDemo: () => void;
  getOutstandingAdvance: (farmerId: string) => number;
  getEligibleAdvance: (farmerId: string) => number;
  getReadiness: (farmerId: string) => CreditReadiness | undefined;
}

function nowLabel() {
  return new Intl.DateTimeFormat("en-KE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case "CREATE_COLLECTION_RUN": {
      const route = state.routes.find((item) => item.id === action.payload.routeId);
      const agent = state.agents.find((item) => item.id === action.payload.agentId);
      if (!route || !agent) return state;
      const sequence = state.collectionRuns.length + 1;
      const routeCode = route.name.split(" ")[0].slice(0, 1).toUpperCase();
      const shiftCode = action.payload.shift === "Morning" ? "AM" : "PM";
      const runId = `RUN-${routeCode}-0722-${shiftCode}-${sequence}`;
      return {
        ...state,
        collectionRuns: [
          {
            id: runId,
            cooperativeId: route.cooperativeId,
            routeId: route.id,
            routeName: route.name,
            date: action.payload.date,
            shift: action.payload.shift,
            agentId: agent.id,
            agentName: agent.name,
            plannedFarmers: action.payload.plannedFarmers,
            visitedFarmers: 0,
            plannedLitres: action.payload.plannedLitres,
            collectedLitres: 0,
            collectionIds: [],
            containers: 0,
            status: "Assigned",
            publishedAt: `Today, ${nowLabel()}`,
          },
          ...state.collectionRuns,
        ],
        activities: [
          {
            id: `activity-run-${Date.now()}`,
            title: "Collection run published",
            detail: `${runId} assigned ${route.name} to ${agent.name}.`,
            timestamp: nowLabel(),
            type: "task",
          },
          ...state.activities,
        ],
      };
    }

    case "SET_COLLECTION_RUN_STATUS":
      return {
        ...state,
        collectionRuns: state.collectionRuns.map((run) =>
          run.id === action.payload.runId
            ? {
                ...run,
                status: action.payload.status,
                acceptedAt: action.payload.status === "Accepted" ? `Today, ${nowLabel()}` : run.acceptedAt,
                startedAt: action.payload.status === "Collecting" ? `Today, ${nowLabel()}` : run.startedAt,
                departedAt: action.payload.status === "In transit" ? nowLabel() : run.departedAt,
                arrivedAt: action.payload.status === "Arrived" ? nowLabel() : run.arrivedAt,
              }
            : run,
        ),
      };

    case "ADD_DRAFT": {
      if (
        action.payload.importBatchId &&
        state.collections.some(
          (item) =>
            item.importBatchId === action.payload.importBatchId &&
            item.farmerId === action.payload.farmerId,
        )
      ) {
        return state;
      }

      const sequence = 2500 + state.collections.length;
      const collectionId = `COL-${sequence}`;
      const farmer = state.farmers.find(
        (item) => item.id === action.payload.farmerId,
      );
      if (!farmer) return state;

      return {
        ...state,
        collections: [
          {
            id: collectionId,
            cooperativeId: farmer.cooperativeId,
            farmerId: action.payload.farmerId,
            agentName: action.payload.agentName,
            route: action.payload.route,
            fieldLitres: action.payload.litres,
            status: "Pending verification",
            collectedAt: `16 Jul, ${nowLabel()}`,
            syncStatus: "Synced",
            source: action.payload.source ?? "Field app",
            importBatchId: action.payload.importBatchId,
            receiptNumber: `RCT-${sequence}`,
            runId: action.payload.runId,
          },
          ...state.collections,
        ],
        collectionRuns: action.payload.runId
          ? state.collectionRuns.map((run) =>
              run.id === action.payload.runId
                ? {
                    ...run,
                    visitedFarmers: Math.min(run.plannedFarmers, run.visitedFarmers + 1),
                    collectedLitres: run.collectedLitres + action.payload.litres,
                    collectionIds: [collectionId, ...run.collectionIds],
                  }
                : run,
            )
          : state.collectionRuns,
        integrationEvents: [
          {
            id: `EVT-${Date.now()}`,
            cooperativeId: farmer.cooperativeId,
            type: "delivery.draft.created",
            referenceId: collectionId,
            direction: "KiliMax → LOOP",
            status: "Pending",
            occurredAt: `Today, ${nowLabel()}`,
            attempts: 0,
          },
          ...state.integrationEvents,
        ],
        activities: [
          {
            id: `activity-${collectionId}-${Date.now()}`,
            title:
              action.payload.source === "AI extraction"
                ? "AI draft imported"
                : "Field collection submitted",
            detail:
              action.payload.source === "AI extraction"
                ? `${collectionId} was imported from ${action.payload.importBatchId ?? "an AI batch"} for ${farmer.name}.`
                : `${collectionId} recorded ${action.payload.litres} litres for ${farmer.name}.`,
            timestamp: nowLabel(),
            type: "collection",
          },
          ...state.activities,
        ],
      };
    }

    case "CONFIRM_COLLECTION": {
      const target = state.collections.find(
        (item) => item.id === action.payload.collectionId,
      );
      if (!target) return state;

      const payableIncrease =
        action.payload.qualityGrade === "Rejected"
          ? 0
          : action.payload.confirmedLitres * action.payload.pricePerLitre;
      const farmer = state.farmers.find((item) => item.id === target.farmerId);
      if (!farmer) return state;

      const readinessStatus =
        farmer.kycStatus !== "Verified"
          ? "Blocked"
          : action.payload.qualityGrade === "Rejected"
            ? "Review"
            : "Ready";

      return {
        ...state,
        collections: state.collections.map((item) =>
          item.id === action.payload.collectionId
            ? {
                ...item,
                confirmedLitres: action.payload.confirmedLitres,
                qualityGrade: action.payload.qualityGrade,
                pricePerLitre: action.payload.pricePerLitre,
                adjustmentReason: action.payload.adjustmentReason,
                verifiedAt: `16 Jul, ${nowLabel()}`,
                status:
                  action.payload.qualityGrade === "Rejected"
                    ? "Disputed"
                    : "Confirmed",
              }
            : item,
        ),
        farmers: state.farmers.map((item) =>
          item.id === target.farmerId
            ? {
                ...item,
                monthlyPayable: item.monthlyPayable + payableIncrease,
                lastDeliveryDate: "16 Jul 2026",
              }
            : item,
        ),
        readiness: state.readiness.map((item) =>
          item.farmerId === target.farmerId
            ? {
                ...item,
                status: readinessStatus,
                reason:
                  readinessStatus === "Ready"
                    ? "Cooperative evidence is verified and ready for LOOP evaluation."
                    : readinessStatus === "Blocked"
                      ? "Identity status blocks financial evaluation."
                      : "The rejected delivery requires manual review.",
                updatedAt: `Today, ${nowLabel()}`,
              }
            : item,
        ),
        integrationEvents: [
          {
            id: `EVT-${Date.now()}`,
            cooperativeId: target.cooperativeId,
            type:
              action.payload.qualityGrade === "Rejected"
                ? "delivery.disputed"
                : "payable.confirmed",
            referenceId:
              action.payload.qualityGrade === "Rejected"
                ? target.id
                : `PAY-${farmer.memberNumber.replace(/\D/g, "")}-JUL26`,
            direction: "KiliMax → LOOP",
            status: "Delivered",
            occurredAt: `Today, ${nowLabel()}`,
            attempts: 1,
          },
          ...state.integrationEvents,
        ],
        activities: [
          {
            id: `activity-${Date.now()}`,
            title:
              action.payload.qualityGrade === "Rejected"
                ? "Delivery held for dispute"
                : "Delivery confirmed",
            detail: `${action.payload.collectionId} was reviewed for ${farmer.name}.`,
            timestamp: nowLabel(),
            type: "verification",
          },
          ...state.activities,
        ],
      };
    }

    case "REQUEST_ADVANCE": {
      const farmer = state.farmers.find(
        (item) => item.id === action.payload.farmerId,
      );
      if (!farmer) return state;
      return {
        ...state,
        advances: [action.payload.advance, ...state.advances],
        integrationEvents: [
          {
            id: `EVT-${Date.now()}`,
            cooperativeId: farmer.cooperativeId,
            type: "advance.disbursed",
            referenceId: action.payload.advance.id,
            direction: "LOOP → KiliMax",
            status: "Delivered",
            occurredAt: `Today, ${nowLabel()}`,
            attempts: 1,
          },
          ...state.integrationEvents,
        ],
        activities: [
          {
            id: `activity-${Date.now()}`,
            title: "LOOP advance disbursed",
            detail: `${action.payload.advance.id} sent KES ${action.payload.advance.netDisbursed.toLocaleString("en-KE")} net to ${farmer.name}.`,
            timestamp: nowLabel(),
            type: "advance",
          },
          ...state.activities,
        ],
      };
    }

    case "SETTLE_FARMER": {
      const outstandingAdvances = state.advances.filter(
        (item) =>
          item.farmerId === action.payload.farmerId &&
          item.status === "Disbursed",
      );
      const outstanding = outstandingAdvances.reduce(
        (sum, item) => sum + item.grossAmount,
        0,
      );
      const farmer = state.farmers.find(
        (item) => item.id === action.payload.farmerId,
      );
      if (!farmer) return state;
      const repaymentId = `REP-${6300 + state.repayments.length}`;
      return {
        ...state,
        advances: state.advances.map((item) =>
          item.farmerId === action.payload.farmerId &&
          item.status === "Disbursed"
            ? { ...item, status: "Repaid" }
            : item,
        ),
        farmers: state.farmers.map((item) =>
          item.id === action.payload.farmerId
            ? {
                ...item,
                monthlyPayable: Math.max(0, item.monthlyPayable - outstanding),
              }
            : item,
        ),
        repayments: outstanding
          ? [
              {
                id: repaymentId,
                cooperativeId: farmer.cooperativeId,
                product: "Farmer Advance",
                referenceId: outstandingAdvances.map((item) => item.id).join(", "),
                settlementBatch: `SET-${farmer.cooperativeId.toUpperCase()}-JUL-03`,
                amount: outstanding,
                status: "Matched",
                initiatedAt: `Today, ${nowLabel()}`,
                completedAt: `Today, ${nowLabel()}`,
                difference: 0,
              },
              ...state.repayments,
            ]
          : state.repayments,
        integrationEvents: outstanding
          ? [
              {
                id: `EVT-${Date.now()}`,
                cooperativeId: farmer.cooperativeId,
                type: "repayment.completed",
                referenceId: repaymentId,
                direction: "LOOP → KiliMax",
                status: "Delivered",
                occurredAt: `Today, ${nowLabel()}`,
                attempts: 1,
              },
              ...state.integrationEvents,
            ]
          : state.integrationEvents,
        settledFarmerIds: Array.from(
          new Set([...state.settledFarmerIds, action.payload.farmerId]),
        ),
        activities: [
          {
            id: `activity-${Date.now()}`,
            title: "Check-off reconciled",
            detail: `KES ${outstanding.toLocaleString("en-KE")} was cleared for ${farmer.name}.`,
            timestamp: nowLabel(),
            type: "settlement",
          },
          ...state.activities,
        ],
      };
    }

    case "SET_FACILITY_PAYOUT_MODE":
      return {
        ...state,
        facilities: state.facilities.map((facility) =>
          facility.id === action.payload.facilityId
            ? { ...facility, payoutMode: action.payload.payoutMode }
            : facility,
        ),
      };

    case "DRAW_FACILITY":
      return {
        ...state,
        facilities: [action.payload.facility, ...state.facilities],
        integrationEvents: [
          {
            id: `EVT-${Date.now()}`,
            cooperativeId: action.payload.facility.cooperativeId,
            type: "facility.drawdown.approved",
            referenceId: action.payload.facility.id,
            direction: "LOOP → KiliMax",
            status: "Delivered",
            occurredAt: `Today, ${nowLabel()}`,
            attempts: 1,
          },
          ...state.integrationEvents,
        ],
        activities: [
          {
            id: `activity-${Date.now()}`,
            title: "Cooperative facility drawn",
            detail: `${action.payload.facility.id} approved KES ${action.payload.facility.drawnAmount.toLocaleString("en-KE")} for farmer settlement.`,
            timestamp: nowLabel(),
            type: "facility",
          },
          ...state.activities,
        ],
      };

    case "RESET":
      return initialDemoState;

    default:
      return state;
  }
}

function loadInitialState(): DemoState {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as DemoState) : initialDemoState;
  } catch {
    return initialDemoState;
  }
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo<DemoContextValue>(() => {
    const getOutstandingAdvance = (farmerId: string) =>
      state.advances
        .filter(
          (item) => item.farmerId === farmerId && item.status === "Disbursed",
        )
        .reduce((sum, item) => sum + item.grossAmount, 0);

    const getEligibleAdvance = (farmerId: string) => {
      const farmer = state.farmers.find((item) => item.id === farmerId);
      const readiness = state.readiness.find((item) => item.farmerId === farmerId);
      if (
        !farmer ||
        farmer.kycStatus !== "Verified" ||
        readiness?.status !== "Ready"
      ) {
        return 0;
      }
      return Math.max(
        0,
        Math.floor(farmer.monthlyPayable * 0.5 - getOutstandingAdvance(farmerId)),
      );
    };

    return {
      state,
      createCollectionRun: (input) => {
        const route = state.routes.find((item) => item.id === input.routeId);
        const shiftCode = input.shift === "Morning" ? "AM" : "PM";
        const routeCode = route?.name.split(" ")[0].slice(0, 1).toUpperCase() ?? "X";
        const runId = `RUN-${routeCode}-0722-${shiftCode}-${state.collectionRuns.length + 1}`;
        dispatch({ type: "CREATE_COLLECTION_RUN", payload: input });
        return runId;
      },
      setCollectionRunStatus: (runId, status) =>
        dispatch({ type: "SET_COLLECTION_RUN_STATUS", payload: { runId, status } }),
      addDraftCollection: (input) =>
        dispatch({ type: "ADD_DRAFT", payload: input }),
      confirmCollection: (input) =>
        dispatch({ type: "CONFIRM_COLLECTION", payload: input }),
      requestAdvance: (farmerId, amount) => {
        const eligible = getEligibleAdvance(farmerId);
        if (amount <= 0 || amount > eligible) {
          throw new Error("The requested amount exceeds the available demo limit.");
        }
        const farmer = state.farmers.find((item) => item.id === farmerId)!;
        const fee = Math.round(amount * 0.05);
        const sequence = 5300 + state.advances.length;
        const advance: Advance = {
          id: `ADV-${sequence}`,
          cooperativeId: farmer.cooperativeId,
          farmerId,
          payableReference: `PAY-${farmer.memberNumber.replace(/\D/g, "")}-JUL26`,
          offerId: `OFR-${92000 + state.advances.length}`,
          grossAmount: amount,
          facilityFee: fee,
          netDisbursed: amount - fee,
          status: "Disbursed",
          callbackStatus: "Received",
          requestedAt: `16 Jul, ${nowLabel()}`,
          disbursedAt: `16 Jul, ${nowLabel()}`,
          channel: "USSD",
        };
        dispatch({
          type: "REQUEST_ADVANCE",
          payload: { farmerId, amount, advance },
        });
        return advance;
      },
      settleFarmer: (farmerId) =>
        dispatch({ type: "SETTLE_FARMER", payload: { farmerId } }),
      setFacilityPayoutMode: (facilityId, payoutMode) =>
        dispatch({
          type: "SET_FACILITY_PAYOUT_MODE",
          payload: { facilityId, payoutMode },
        }),
      drawFacility: (cooperativeId, amount, payoutMode) => {
        const facility: CooperativeFacility = {
          id: `FAC-${2300 + state.facilities.length}`,
          cooperativeId,
          approvedLimit: 1500000,
          drawnAmount: amount,
          repaidAmount: 0,
          payoutMode,
          status: "Drawn",
          purpose: "Farmer milk settlement batch",
          farmerCount: payoutMode === "Direct farmer payout" ? 64 : 92,
          approvedAt: "16 Jul 2026",
          settlementReference: `SET-${cooperativeId.toUpperCase()}-JUL-04`,
        };
        dispatch({ type: "DRAW_FACILITY", payload: { facility } });
        return facility;
      },
      resetDemo: () => {
        window.localStorage.removeItem(STORAGE_KEY);
        dispatch({ type: "RESET" });
      },
      getOutstandingAdvance,
      getEligibleAdvance,
      getReadiness: (farmerId) =>
        state.readiness.find((item) => item.farmerId === farmerId),
    };
  }, [state]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemo must be used within DemoProvider");
  }
  return context;
}
