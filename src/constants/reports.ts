import { type ReportReason } from "@/models/reports/ReportReason";

export const REPORTS_PATH = "/api/reports";

export const REPORT_NOTE_LIMIT = 300;

export const REPORT_REASONS = [
  "inappropriate",
  "personal_info",
  "spam",
  "copyright",
  "other"
] as const satisfies ReportReason[];

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  inappropriate: "Inappropriate or offensive",
  personal_info: "Shows personal details, such as a face or a number plate",
  spam: "Spam or advertising",
  copyright: "Someone else's photograph",
  other: "Something else"
};

export const REPORT_REASON_OPTIONS = REPORT_REASONS.map((value) => ({
  value,
  label: REPORT_REASON_LABELS[value]
}));
