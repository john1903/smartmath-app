import { FileRef, Id, Page } from "./common";

export type ReportStatus = "success" | "failed" | "inProgress";

export interface Report {
  id: Id;
  status: ReportStatus;
  file?: FileRef;
  createdAt: string;
}

export type ReportResponse = Page<Report>;

export interface GenerateReportPayload {
  from: string;
  to: string;
}

// 202 Accepted, no body — poll GET /me/reports for completion
export type GenerateReportResponse = void;
