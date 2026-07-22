import { ArrowRight, Bank, Phone } from "@phosphor-icons/react";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { useDemo } from "../store/DemoContext";
import { useLanguage } from "../i18n/LanguageContext";

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function AdvancesPage() {
  const { state } = useDemo();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const cooperativeId = state.cooperatives[0]?.id;
  const advances = state.advances.filter(
    (advance) => advance.cooperativeId === cooperativeId,
  );

  return (
    <div className="page">
      <PageHeader
        title={t("Track farmer advances without becoming the loan ledger", "跟踪奶农垫款，但不替代贷款台账")}
        description={t("KiliMax stores the operational reference and callback result. LOOP remains the source of truth for the loan.", "KiliMax 保存运营关联和回调结果；贷款的最终真相源仍然是 LOOP。")}
        actions={
          <Button
            appearance="primary"
            icon={<Phone size={17} />}
            onClick={() => navigate("/farmer/ussd")}
          >
            {t("Simulate request", "模拟申请")}
          </Button>
        }
      />

      {advances.length === 0 ? (
        <section className="surface empty-state">
          <Bank size={50} />
          <h2>{t("No advance callback yet", "尚未收到垫款回调")}</h2>
          <p>{t("Use the farmer USSD experience to create the first demo advance.", "请通过奶农 USSD 体验创建第一笔演示垫款。")}</p>
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/farmer/ussd")}
          >
            {t("Open farmer USSD", "打开奶农 USSD")}
          </Button>
        </section>
      ) : (
        <section className="surface table-surface">
          <div className="table-toolbar">
            <div>
              <h2>{t("Advance callbacks", "垫款回调")}</h2>
              <p>{t("Loan events received from LOOP and linked to a payable.", "从 LOOP 接收并与应付款关联的贷款事件。")}</p>
            </div>
          </div>
          <div className="responsive-table">
            <Table aria-label={t("Farmer advances table", "奶农垫款表")}>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>{t("Loan", "贷款")}</TableHeaderCell>
                  <TableHeaderCell>{t("Farmer", "奶农")}</TableHeaderCell>
                  <TableHeaderCell>{t("Payable reference", "应付款编号")}</TableHeaderCell>
                  <TableHeaderCell>{t("Gross", "垫款总额")}</TableHeaderCell>
                  <TableHeaderCell>{t("Fee", "费用")}</TableHeaderCell>
                  <TableHeaderCell>{t("Net sent", "净到账")}</TableHeaderCell>
                  <TableHeaderCell>{t("Status", "状态")}</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {advances.map((advance) => {
                  const farmer = state.farmers.find(
                    (item) => item.id === advance.farmerId,
                  );
                  return (
                    <TableRow key={advance.id}>
                      <TableCell>
                        <span className="mono-reference">{advance.id}</span>
                      </TableCell>
                      <TableCell>
                        <div className="table-person table-person--compact">
                          <div>
                            <strong>{farmer?.name}</strong>
                            <span>{farmer?.memberNumber}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="mono-reference">
                          {advance.payableReference}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="numeric-cell">
                          {formatKes(advance.grossAmount)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="numeric-cell numeric-cell--muted">
                          {formatKes(advance.facilityFee)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="numeric-cell numeric-cell--accent">
                          {formatKes(advance.netDisbursed)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={advance.status} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </section>
      )}
    </div>
  );
}
