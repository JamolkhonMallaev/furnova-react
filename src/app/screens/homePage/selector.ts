import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectHomePage = (state: AppRootState) => state.homePage;
export const retrieveAdmiredFurnitures = createSelector(
  selectHomePage,
  (HomePage) => HomePage.admiredFurnitures,
);

export const retrieveNewFurnitures = createSelector(
  selectHomePage,
  (HomePage) => HomePage.newFurnitures,
);

export const retrieveTopCustomers = createSelector(
  selectHomePage,
  (HomePage) => HomePage.topCustomers,
);
