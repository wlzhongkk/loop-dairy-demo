import {
  ArrowRight,
  Bank,
  CheckSquare,
  DeviceMobile,
  Info,
  ListChecks,
  Phone,
  Sparkle,
} from "@phosphor-icons/react";
import { Button } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";

const walkthrough = [
  {
    title: "Lead with the AI concept",
    description:
      "Turn a sample paper ledger into reviewable drafts, then show an explainable morning operations brief.",
    path: "/ai-workbench",
    action: "Open AI workbench",
    icon: Sparkle,
  },
  {
    title: "Capture a field draft",
    description:
      "Use the mobile experience to record the original quantity at the farmer location.",
    path: "/collections",
    action: "Open field app",
    icon: DeviceMobile,
  },
  {
    title: "Verify at the cooperative",
    description:
      "Review quantity, quality, price, and preserve the reason for any adjustment.",
    path: "/verification",
    action: "Open verification",
    icon: CheckSquare,
  },
  {
    title: "Let the farmer opt in",
    description:
      "Show the confirmed payable and let the farmer request an amount through USSD.",
    path: "/ussd",
    action: "Open USSD",
    icon: Phone,
  },
  {
    title: "Inspect the LOOP callback",
    description:
      "See how the loan is linked back to the farmer payable without duplicating the bank ledger.",
    path: "/loop-integration",
    action: "Open integration",
    icon: Bank,
  },
  {
    title: "Run settlement check-off",
    description:
      "Reconcile the principal, pay the farmer balance, and close the demo cycle.",
    path: "/settlement",
    action: "Open settlement",
    icon: ListChecks,
  },
];

export function DemoGuidePage() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <PageHeader
        title="Present one complete farmer story"
        description="The strongest demo follows one milk delivery from field evidence to a settled advance. Avoid jumping between disconnected features."
      />

      <section className="walkthrough">
        {walkthrough.map((item) => {
          const Icon = item.icon;
          return (
            <article className="walkthrough-item" key={item.path}>
              <div className="walkthrough-item__icon">
                <Icon size={22} />
              </div>
              <div>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </div>
              <Button
                appearance="subtle"
                icon={<ArrowRight size={17} />}
                iconPosition="after"
                onClick={() => navigate(item.path)}
              >
                {item.action}
              </Button>
            </article>
          );
        })}
      </section>

      <section className="guide-grid">
        <div className="surface guide-card">
          <h2>Confirmed in the current understanding</h2>
          <ul>
            <li>Field data needs cooperative verification.</li>
            <li>The advance is based on an already delivered product.</li>
            <li>The farmer actively opts in through an existing channel.</li>
            <li>LOOP owns the loan and disbursement.</li>
            <li>The cooperative performs check-off during settlement.</li>
          </ul>
        </div>
        <div className="surface guide-card guide-card--assumptions">
          <h2>Modeled as demo assumptions</h2>
          <ul>
            <li>Maximum advance is 50% of confirmed payable.</li>
            <li>Facility fee is 5% and withheld before disbursement.</li>
            <li>No fixed 20-day term is modeled.</li>
            <li>No guarantee or credit-shortfall rule is modeled.</li>
            <li>Callback fields are illustrative, not an API contract.</li>
          </ul>
        </div>
      </section>

      <div className="guide-callout">
        <Info size={22} weight="fill" />
        <div>
          <strong>Recommended presentation line</strong>
          <p>
            KiliMax turns cooperative milk operations into verified, finance-ready
            payables. LOOP uses those payables to offer an optional farmer advance
            and returns the loan result for settlement check-off.
          </p>
        </div>
      </div>
    </div>
  );
}
