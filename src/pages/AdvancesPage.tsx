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

function formatKes(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

export function AdvancesPage() {
  const { state } = useDemo();
  const navigate = useNavigate();

  return (
    <div className="page">
      <PageHeader
        title="Track farmer advances without becoming the loan ledger"
        description="KiliMax stores the operational reference and callback result. LOOP remains the source of truth for the loan."
        actions={
          <Button
            appearance="primary"
            icon={<Phone size={17} />}
            onClick={() => navigate("/ussd")}
          >
            Simulate request
          </Button>
        }
      />

      {state.advances.length === 0 ? (
        <section className="surface empty-state">
          <Bank size={50} />
          <h2>No advance callback yet</h2>
          <p>Use the farmer USSD experience to create the first demo advance.</p>
          <Button
            appearance="primary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/ussd")}
          >
            Open farmer USSD
          </Button>
        </section>
      ) : (
        <section className="surface table-surface">
          <div className="table-toolbar">
            <div>
              <h2>Advance callbacks</h2>
              <p>Loan events received from LOOP and linked to a payable.</p>
            </div>
          </div>
          <div className="responsive-table">
            <Table aria-label="Farmer advances table">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Loan</TableHeaderCell>
                  <TableHeaderCell>Farmer</TableHeaderCell>
                  <TableHeaderCell>Payable reference</TableHeaderCell>
                  <TableHeaderCell>Gross</TableHeaderCell>
                  <TableHeaderCell>Fee</TableHeaderCell>
                  <TableHeaderCell>Net sent</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.advances.map((advance) => {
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
