import { PayloadAction, createSlice } from "@reduxjs/toolkit";

export type AuthState = {
  user: {};
};

const initialState: AuthState = {
  user: {},
};

const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state: AuthState, action: PayloadAction<any>) => {
      state.user = action.payload;
    },
    setLogout: () => ({ ...initialState }),
  },
});

export const { setLogout, setUser } = slice.actions;

export default slice.reducer;
