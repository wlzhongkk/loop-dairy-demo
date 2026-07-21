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
  DemoState,
  DraftCollectionInput,
  VerificationInput,
} from "../types";

const STORAGE_KEY = "loop-dairy-demo-state-v1";

type Action =
  | { type: "ADD_DRAFT"; payload: DraftCollectionInput }
  | { type: "CONFIRM_COLLECTION"; payload: VerificationInput }
  | {
      type: "REQUEST_ADVANCE";
      payload: { farmerId: string; amount: number; advance: Advance };
    }
  | { type: "SETTLE_FARMER"; payload: { farmerId: string } }
  | { type: "RESET" };

interface DemoContextValue {
  state: DemoState;
  addDraftCollection: (input: DraftCollectionInput) => void;
  confirmCollection: (input: VerificationInput) => void;
  requestAdvance: (farmerId: string, amount: number) => Advance;
  settleFarmer: (farmerId: string) => void;
  resetDemo: () => void;
  getOutstandingAdvance: (farmerId: string) => number;
  getEligibleAdvance: (farmerId: string) => number;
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

      return {
        ...state,
        collections: [
          {
            id: collectionId,
            farmerId: action.payload.farmerId,
            agentName: action.payload.agentName,
            route: action.payload.route,
            fieldLitres: action.payload.litres,
            status: "Pending verification",
            collectedAt: `16 Jul, ${nowLabel()}`,
            syncStatus: "Synced",
            source: action.payload.source ?? "Field app",
            importBatchId: action.payload.importBatchId,
          },
          ...state.collections,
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
                ? `${collectionId} was imported from ${action.payload.importBatchId ?? "an AI batch"} for ${farmer?.name ?? "a farmer"}.`
                : `${collectionId} recorded ${action.payload.litres} litres for ${farmer?.name ?? "a farmer"}.`,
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
        activities: [
          {
            id: `activity-${Date.now()}`,
            title:
              action.payload.qualityGrade === "Rejected"
                ? "Delivery held for dispute"
                : "Delivery confirmed",
            detail: `${action.payload.collectionId} was reviewed for ${farmer?.name ?? "the farmer"}.`,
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
      return {
        ...state,
        advances: [action.payload.advance, ...state.advances],
        activities: [
          {
            id: `activity-${Date.now()}`,
            title: "LOOP advance disbursed",
            detail: `${action.payload.advance.id} sent KES ${action.payload.advance.netDisbursed.toLocaleString("en-KE")} net to ${farmer?.name ?? "the farmer"}.`,
            timestamp: nowLabel(),
            type: "advance",
          },
          ...state.activities,
        ],
      };
    }

    case "SETTLE_FARMER": {
      const outstanding = state.advances
        .filter(
          (item) =>
            item.farmerId === action.payload.farmerId &&
            item.status === "Disbursed",
        )
        .reduce((sum, item) => sum + item.grossAmount, 0);
      const farmer = state.farmers.find(
        (item) => item.id === action.payload.farmerId,
      );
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
        settledFarmerIds: Array.from(
          new Set([...state.settledFarmerIds, action.payload.farmerId]),
        ),
        activities: [
          {
            id: `activity-${Date.now()}`,
            title: "Check-off reconciled",
            detail: `KES ${outstanding.toLocaleString("en-KE")} was cleared for ${farmer?.name ?? "the farmer"}.`,
            timestamp: nowLabel(),
            type: "settlement",
          },
          ...state.activities,
        ],
      };
    }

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
      if (!farmer || farmer.kycStatus !== "Verified") return 0;
      return Math.max(
        0,
        Math.floor(farmer.monthlyPayable * 0.5 - getOutstandingAdvance(farmerId)),
      );
    };

    return {
      state,
      addDraftCollection: (input) =>
        dispatch({ type: "ADD_DRAFT", payload: input }),
      confirmCollection: (input) =>
        dispatch({ type: "CONFIRM_COLLECTION", payload: input }),
      requestAdvance: (farmerId, amount) => {
        const eligible = getEligibleAdvance(farmerId);
        if (amount <= 0 || amount > eligible) {
          throw new Error("The requested amount exceeds the available demo limit.");
        }

        const fee = Math.round(amount * 0.05);
        const advance: Advance = {
          id: `ADV-${4200 + state.advances.length}`,
          farmerId,
          payableReference: `PAY-${farmerId.replace("farmer-", "")}-JUL26`,
          grossAmount: amount,
          facilityFee: fee,
          netDisbursed: amount - fee,
          status: "Disbursed",
          callbackStatus: "Received",
          requestedAt: `16 Jul, ${nowLabel()}`,
          disbursedAt: `16 Jul, ${nowLabel()}`,
        };
        dispatch({
          type: "REQUEST_ADVANCE",
          payload: { farmerId, amount, advance },
        });
        return advance;
      },
      settleFarmer: (farmerId) =>
        dispatch({ type: "SETTLE_FARMER", payload: { farmerId } }),
      resetDemo: () => {
        window.localStorage.removeItem(STORAGE_KEY);
        dispatch({ type: "RESET" });
      },
      getOutstandingAdvance,
      getEligibleAdvance,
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
