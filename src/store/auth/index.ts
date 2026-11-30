import { PayloadAction, createSlice } from "@reduxjs/toolkit";

export type AuthState = {
  user: {};
  // Mirrors Amplify's Hub "signedIn"/"signedOut" events. Persisted (auth is
  // whitelisted in redux-persist) so screens outside RootNavigator can tell
  // whether a user is signed in without re-deriving it from Amplify.
  isSignedIn: boolean;
};

const initialState: AuthState = {
  user: {},
  isSignedIn: false,
};

const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state: AuthState, action: PayloadAction<any>) => {
      state.user = action.payload;
    },
    setSignedIn: (state: AuthState, action: PayloadAction<boolean>) => {
      state.isSignedIn = action.payload;
    },
    setLogout: () => ({ ...initialState }),
  },
});

export const { setLogout, setUser, setSignedIn } = slice.actions;

export default slice.reducer;
