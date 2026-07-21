import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "zh";

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (english: string, chinese: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (english, chinese) => (language === "zh" ? chinese : english),
    }),
    [language],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}

const statusTranslations: Record<string, string> = {
  Verified: "已认证",
  Confirmed: "已确认",
  Disbursed: "已放款",
  Repaid: "已还款",
  Received: "已接收",
  Synced: "已同步",
  Pending: "待处理",
  "Pending verification": "待复核",
  Queued: "排队中",
  Draft: "草稿",
  Disputed: "有争议",
  Rejected: "已拒绝",
  Suspended: "已暂停",
  Failed: "失败",
};

const routeTranslations: Record<string, string> = {
  "North route": "北线",
  "East route": "东线",
  "South route": "南线",
};

export function localizeStatus(status: string, language: Language) {
  return language === "zh" ? (statusTranslations[status] ?? status) : status;
}

export function localizeRoute(route: string, language: Language) {
  return language === "zh" ? (routeTranslations[route] ?? route) : route;
}

const activityTitleTranslations: Record<string, string> = {
  "Delivery confirmed": "交奶已确认",
  "Field record synced": "现场记录已同步",
  "Batch received": "批次已接收",
  "Field collection submitted": "现场收奶已提交",
  "Delivery held for dispute": "交奶记录进入争议处理",
  "LOOP advance disbursed": "LOOP 垫款已发放",
  "Check-off reconciled": "代扣已对账",
};

const activityDetailTranslations: Record<string, string> = {
  "COL-2471 was confirmed at 118 litres for Mary Wanjiku.":
    "Mary Wanjiku 的 COL-2471 已按 118 升确认。",
  "COL-2473 arrived from the North route and awaits review.":
    "来自北线的 COL-2473 已送达，等待复核。",
  "The East route delivered 229 litres to the cooperative office.":
    "东线已向合作社办公室送达 229 升牛奶。",
};

export function localizeActivityTitle(title: string, language: Language) {
  return language === "zh" ? (activityTitleTranslations[title] ?? title) : title;
}

export function localizeActivityDetail(detail: string, language: Language) {
  if (language === "en") return detail;
  if (activityDetailTranslations[detail]) return activityDetailTranslations[detail];

  return detail
    .replace(/ recorded ([\d.]+) litres for (.+)\.$/, " 为 $2 记录了 $1 升牛奶。")
    .replace(/ was reviewed for (.+)\.$/, " 已完成 $1 的复核。")
    .replace(/ sent KES ([\d,]+) net to (.+)\.$/, " 已向 $2 净发放 KES $1。")
    .replace(/^KES ([\d,]+) was cleared for (.+)\.$/, "已为 $2 结清 KES $1。")
    .replace("North route", "北线")
    .replace("East route", "东线")
    .replace("South route", "南线");
}
