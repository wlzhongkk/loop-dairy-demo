import {
  ArrowRight,
  CheckCircle,
  CloudCheck,
  Drop,
  MapPin,
  User,
} from "@phosphor-icons/react";
import { Button, Field, Input, Select } from "@fluentui/react-components";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { PhoneFrame } from "../components/PhoneFrame";
import { useDemo } from "../store/DemoContext";

export function CollectionsPage() {
  const { state, addDraftCollection } = useDemo();
  const navigate = useNavigate();
  const [farmerId, setFarmerId] = useState(state.farmers[1]?.id ?? "");
  const [litres, setLitres] = useState("88");
  const [route, setRoute] = useState("East route");
  const [submitted, setSubmitted] = useState(false);

  const farmer = state.farmers.find((item) => item.id === farmerId);

  function submitCollection(event: FormEvent) {
    event.preventDefault();
    const numericLitres = Number(litres);
    if (!farmerId || numericLitres <= 0) return;
    addDraftCollection({
      farmerId,
      litres: numericLitres,
      route,
      agentName: "Samuel Karanja",
    });
    setSubmitted(true);
  }

  return (
    <div className="page">
      <PageHeader
        title="Capture milk at the farmer location"
        description="The field agent records the original quantity. It remains a draft until the cooperative office verifies it."
      />

      <div className="experience-grid">
        <div className="phone-stage">
          <PhoneFrame label="Field agent mobile application">
            <div className="mobile-app">
              <header className="mobile-app__header">
                <div>
                  <span>North Kiambu</span>
                  <strong>Morning collection</strong>
                </div>
                <div className="online-indicator">
                  <CloudCheck size={16} weight="fill" /> Synced
                </div>
              </header>

              {submitted ? (
                <div className="mobile-success" role="status">
                  <CheckCircle size={54} weight="fill" />
                  <h2>Draft submitted</h2>
                  <p>
                    {litres} litres for {farmer?.name} are waiting for office
                    verification.
                  </p>
                  <div className="mobile-success__reference">
                    <span>Next status</span>
                    <strong>Pending verification</strong>
                  </div>
                  <Button
                    appearance="primary"
                    size="large"
                    onClick={() => setSubmitted(false)}
                  >
                    Capture another
                  </Button>
                </div>
              ) : (
                <form className="mobile-form" onSubmit={submitCollection}>
                  <div className="mobile-context">
                    <span className="mobile-context__icon">
                      <MapPin size={18} weight="fill" />
                    </span>
                    <div>
                      <strong>East route</strong>
                      <small>12 of 18 farmers visited</small>
                    </div>
                  </div>

                  <Field label="Farmer" required>
                    <Select
                      value={farmerId}
                      onChange={(event) => setFarmerId(event.target.value)}
                    >
                      {state.farmers.map((item) => (
                        <option value={item.id} key={item.id}>
                          {item.memberNumber}, {item.name}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <div className="farmer-mini-card">
                    <span>
                      <User size={20} />
                    </span>
                    <div>
                      <strong>{farmer?.name}</strong>
                      <small>{farmer?.village}</small>
                    </div>
                    <b>{farmer?.kycStatus}</b>
                  </div>

                  <Field
                    label="Milk collected"
                    hint="Enter the quantity shown at the farmer location."
                    required
                  >
                    <Input
                      value={litres}
                      onChange={(_, data) => setLitres(data.value)}
                      type="number"
                      min={1}
                      contentAfter="litres"
                      size="large"
                    />
                  </Field>

                  <Field label="Collection route" required>
                    <Select
                      value={route}
                      onChange={(event) => setRoute(event.target.value)}
                    >
                      <option>East route</option>
                      <option>North route</option>
                      <option>South route</option>
                    </Select>
                  </Field>

                  <div className="mobile-notice">
                    <Drop size={18} weight="fill" />
                    <p>
                      This is the original field record. The office will confirm
                      quantity and quality before finance eligibility.
                    </p>
                  </div>

                  <Button appearance="primary" size="large" type="submit">
                    Submit draft record
                  </Button>
                </form>
              )}
            </div>
          </PhoneFrame>
        </div>

        <aside className="experience-notes">
          <div className="experience-notes__lead">
            <span>Field agent experience</span>
            <h2>The first record is evidence, not approval.</h2>
            <p>
              The system preserves who collected the milk, where it happened,
              and what quantity was observed before office verification.
            </p>
          </div>

          <div className="evidence-list">
            <div>
              <span>01</span>
              <strong>Farmer identity</strong>
              <p>Member number and LOOP-linked farmer ID reduce mismatch risk.</p>
            </div>
            <div>
              <span>02</span>
              <strong>Original quantity</strong>
              <p>The draft value remains visible even after a later adjustment.</p>
            </div>
            <div>
              <span>03</span>
              <strong>Operator trail</strong>
              <p>Agent, route, time, and sync status create an audit record.</p>
            </div>
          </div>

          <Button
            appearance="secondary"
            icon={<ArrowRight size={17} />}
            iconPosition="after"
            onClick={() => navigate("/verification")}
          >
            Open verification queue
          </Button>
        </aside>
      </div>
    </div>
  );
}
