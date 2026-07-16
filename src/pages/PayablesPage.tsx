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

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function PayablesPage() {
  const { state, getOutstandingAdvance, getEligibleAdvance } = useDemo();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const farmers = useMemo(
    () =>
      state.farmers.filter((farmer) =>
        `${farmer.name} ${farmer.memberNumber}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [search, state.farmers],
  );

  return (
    <div className="page">
      <PageHeader
        title="Convert confirmed deliveries into farmer payables"
        description="The cooperative owns the delivery and payable records. LOOP owns eligibility, the loan, disbursement, and repayment status."
        actions={
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/ussd")}
          >
            Open USSD demo
          </Button>
        }
      />

      <section className="surface table-surface">
        <div className="table-toolbar">
          <div>
            <h2>July farmer payables</h2>
            <p>Confirmed balances that may support a farmer advance.</p>
          </div>
          <Input
            aria-label="Search farmers"
            value={search}
            onChange={(_, data) => setSearch(data.value)}
            contentBefore={<MagnifyingGlass size={18} />}
            placeholder="Search farmer or member number"
          />
        </div>

        <div className="responsive-table">
          <Table aria-label="Farmer payables table">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Farmer</TableHeaderCell>
                <TableHeaderCell>KYC</TableHeaderCell>
                <TableHeaderCell>Confirmed payable</TableHeaderCell>
                <TableHeaderCell>Outstanding</TableHeaderCell>
                <TableHeaderCell>Available advance</TableHeaderCell>
                <TableHeaderCell>Action</TableHeaderCell>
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
                        {eligible > 0 ? "Simulate offer" : "Unavailable"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="ownership-strip" aria-label="System ownership">
        <div>
          <span>Cooperative source of truth</span>
          <strong>Delivery, quality, price, farmer payable</strong>
        </div>
        <ArrowRight size={20} />
        <div>
          <span>LOOP source of truth</span>
          <strong>Eligibility, opt-in, loan, disbursement, repayment</strong>
        </div>
      </section>
    </div>
  );
}
