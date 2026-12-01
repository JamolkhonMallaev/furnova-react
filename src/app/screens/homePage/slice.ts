import { createSlice } from "@reduxjs/toolkit";
import { HomePageState } from "../../../lib/types/screen";

const initialState: HomePageState = {
  admiredFurnitures: [],
  newFurnitures: [],
  topUsers: [],
};

const homePageSlice = createSlice({
  name: "homePage",
  initialState,
  reducers: {
    setAdmiredFurnitures: (state, action) => {
      state.admiredFurnitures = action.payload;
    },
    setNewFurnitures: (state, action) => {
      state.newFurnitures = action.payload;
    },
    setTopUsers: (state, action) => {
      state.topUsers = action.payload;
    },
  },
});

export const { setAdmiredFurnitures, setNewFurnitures, setTopUsers } =
  homePageSlice.actions;

const HomePageReducer = homePageSlice.reducer;
export default HomePageReducer;
