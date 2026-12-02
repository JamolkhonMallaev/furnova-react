import { createSlice } from "@reduxjs/toolkit";
import { HomePageState } from "../../../lib/types/screen";

const initialState: HomePageState = {
  admiredFurnitures: [],
  newFurnitures: [],
  topCustomers: [],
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
    setTopCustomers: (state, action) => {
      state.topCustomers = action.payload;
    },
  },
});

export const { setAdmiredFurnitures, setNewFurnitures, setTopCustomers } =
  homePageSlice.actions;

const HomePageReducer = homePageSlice.reducer;
export default HomePageReducer;
