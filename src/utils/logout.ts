// src/utils/logout.ts
import { signOut } from "aws-amplify/auth";

import { setLogout } from "../store/auth";
import { setLoading } from "../store/loading";

export const logoutUser = async (dispatch: any) => {
  dispatch(setLoading(true));

  try {
    await signOut();
  } catch (err) {
    console.log("Cognito sign out error:", err);
  }

  dispatch(setLogout());

  dispatch(setLoading(false));
};
