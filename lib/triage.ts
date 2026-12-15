export type IssueType =
  | "geyser_burst"
  | "db_board_fault"
  | "burst_pipe"
  | "geyser_not_heating"
  | "electrical_partial"
  | "routine";

export type PropertyType = "residential" | "commercial" | "body_corporate";
export type CustomerType = "insurer_panel" | "returning" | "new";
export type Routing =
  | "CASCADE_IMMEDIATE"
  | "ALERT_STANDARD"
  | "QUEUE_MORNING_CALLBACK";

export type TriageInput = {
  issueType: IssueType;
  propertyType: PropertyType;
  customerType: CustomerType;
  timestamp?: Date;
};

export type TriageResult = {
  score: number;
  routing: Routing;
  breakdown: {
    temporalRisk: number;
    issueSeverity: number;
    recoveryProb: number;
    propertyRisk: number;
    customerHist: number;
  };
};

const SEVERITY: Record<IssueType, number> = {
  geyser_burst: 10,
  db_board_fault: 9,
  burst_pipe: 7,
  geyser_not_heating: 5,
  electrical_partial: 4,
  routine: 1,
};

const PROPERTY_RISK: Record<PropertyType, number> = {
  commercial: 9,
  body_corporate: 7,
  residential: 5,
};

const CUSTOMER_HIST: Record<CustomerType, number> = {
  insurer_panel: 9,
  returning: 7,
  new: 5,
};

export function triage({
  issueType,
  propertyType,
  customerType,
  timestamp = new Date(),
}: TriageInput): TriageResult {
  const hour = timestamp.getHours();
  const temporalRisk = hour >= 22 || hour < 6 ? 10 : hour >= 18 ? 7 : 3;
  const issueSeverity = SEVERITY[issueType];
  const recoveryProb = issueSeverity >= 8 ? 9 : issueSeverity >= 5 ? 6 : 3;
  const propertyRisk = PROPERTY_RISK[propertyType];
  const customerHist = CUSTOMER_HIST[customerType];

  const raw =
    temporalRisk * 0.25 +
    issueSeverity * 0.3 +
    recoveryProb * 0.2 +
    propertyRisk * 0.15 +
    customerHist * 0.1;

  const score = Math.round(raw * 10);
  const routing: Routing =
    score >= 75
      ? "CASCADE_IMMEDIATE"
      : score >= 40
        ? "ALERT_STANDARD"
        : "QUEUE_MORNING_CALLBACK";

  return {
    score,
    routing,
    breakdown: { temporalRisk, issueSeverity, recoveryProb, propertyRisk, customerHist },
  };
}