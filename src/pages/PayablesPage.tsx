import { ArrowRight, Bank, CheckCircle, MagnifyingGlass } from "@phosphor-icons/react";
import {
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@fluentui/react-components";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";
import { useLanguage } from "../i18n/LanguageContext";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function PayablesPage() {
  const { state, getOutstandingAdvance, getEligibleAdvance } = useDemo();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const farmers = useMemo(
    () =>
      state.farmers.filter(
        (farmer) =>
          farmer.cooperativeId === state.cooperatives[0]?.id &&
          `${farmer.name} ${farmer.memberNumber}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [search, state.cooperatives, state.farmers],
  );

  return (
    <div className="page">
      <PageHeader
        title={t("Convert confirmed deliveries into farmer payables", "将已确认交奶转为奶农应付款")}
        description={t("The cooperative owns the delivery and payable records. LOOP owns eligibility, the loan, disbursement, and repayment status.", "合作社负责交奶和应付款记录；LOOP 负责资格、贷款、放款和还款状态。")}
        actions={
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/farmer/ussd")}
          >
            {t("Open USSD demo", "打开 USSD 演示")}
          </Button>
        }
      />

      <section className="surface table-surface">
        <div className="table-toolbar">
          <div>
            <h2>{t("July farmer payables", "7 月奶农应付款")}</h2>
            <p>{t("Confirmed balances that may support a farmer advance.", "可用于支持奶农垫款的已确认余额。")}</p>
          </div>
          <Input
            aria-label={t("Search farmers", "搜索奶农")}
            value={search}
            onChange={(_, data) => setSearch(data.value)}
            contentBefore={<MagnifyingGlass size={18} />}
            placeholder={t("Search farmer or member number", "搜索奶农或会员编号")}
          />
        </div>

        <div className="responsive-table">
          <Table aria-label={t("Farmer payables table", "奶农应付款表")}>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>{t("Farmer", "奶农")}</TableHeaderCell>
                <TableHeaderCell>KYC</TableHeaderCell>
                <TableHeaderCell>{t("Confirmed payable", "确认应付款")}</TableHeaderCell>
                <TableHeaderCell>{t("Outstanding", "未结清")}</TableHeaderCell>
                <TableHeaderCell>{t("Available advance", "可用垫款")}</TableHeaderCell>
                <TableHeaderCell>{t("Action", "操作")}</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {farmers.map((farmer) => {
                const outstanding = getOutstandingAdvance(farmer.id);
                const eligible = getEligibleAdvance(farmer.id);
                return (
                  <TableRow key={farmer.id}>
                    <TableCell>
                      <div className="table-person">
                        <div className="table-person__avatar">
                          {farmer.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </div>
                        <div>
                          <strong>{farmer.name}</strong>
                          <span>
                            {farmer.memberNumber}, {farmer.village}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={farmer.kycStatus} />
                    </TableCell>
                    <TableCell>
                      <span className="numeric-cell">
                        {formatKes(farmer.monthlyPayable)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="numeric-cell numeric-cell--muted">
                        {formatKes(outstanding)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="numeric-cell numeric-cell--accent">
                        {formatKes(eligible)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        appearance="subtle"
                        size="small"
                        icon={
                          eligible > 0 ? (
                            <Bank size={17} />
                          ) : (
                            <CheckCircle size={17} />
                          )
                        }
                        onClick={() =>
                          navigate(`/ussd?farmer=${encodeURIComponent(farmer.id)}`)
                        }
                        disabled={eligible <= 0}
                      >
                        {eligible > 0 ? t("Simulate offer", "模拟垫款方案") : t("Unavailable", "不可用")}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="ownership-strip" aria-label={t("System ownership", "系统责任边界")}>
        <div>
          <span>{t("Cooperative source of truth", "合作社数据真相源")}</span>
          <strong>{t("Delivery, quality, price, farmer payable", "交奶、质量、价格、奶农应付款")}</strong>
        </div>
        <ArrowRight size={20} />
        <div>
          <span>{t("LOOP source of truth", "LOOP 数据真相源")}</span>
          <strong>{t("Eligibility, opt-in, loan, disbursement, repayment", "资格、主动申请、贷款、放款、还款")}</strong>
        </div>
      </section>
    </div>
  );
}
