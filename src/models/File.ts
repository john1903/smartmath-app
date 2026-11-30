import { FileRef } from "./common";

export type FileCategory = "user" | "answer" | "report" | "exercise";

export interface UploadFilePayload {
  data: FormData;
}

export type UploadFileResponse = FileRef;
