import { FileRef, Id } from "./common";

export interface UserModel {
  id: Id;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: FileRef;
}

export const mapUserDetailResponse = (data: any): UserModel => ({
  id: data?.id ?? "",
  firstName: data?.firstName ?? "",
  lastName: data?.lastName ?? "",
  email: data?.email ?? "",
  avatar: data?.avatar
    ? {
        id: data?.avatar?.id ?? "",
        fileName: data?.avatar?.fileName ?? "",
        uri: data?.avatar?.uri ?? "",
        mimeType: data?.avatar?.mimeType ?? "",
      }
    : undefined,
});
