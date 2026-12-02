import React, { useEffect } from "react";
import ActiveUsers from "./ActiveUsers";
import Advertisement from "./Advertisement";
import Events from "./Events";
import NewDishes from "./NewDishes";
import PopularDishes from "./PopularDishes";
import Statistics from "./Statistics";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import {
  setNewFurnitures,
  setAdmiredFurnitures,
  setTopCustomers,
} from "./slice";
import { Product } from "../../../lib/types/product";
import ProductService from "../../services/ProductService";
import { ProductCollection } from "../../../lib/enums/product.enum";
import MemberService from "../../services/MemberService";
import { Member } from "../../../lib/types/member"; // @ts-ignore
import "../../../css/home.css";

const actionDispatch = (dispatch: Dispatch) => ({
  setAdmiredFurnitures: (data: Product[]) =>
    dispatch(setAdmiredFurnitures(data)),
  setNewFurnitures: (data: Product[]) => dispatch(setNewFurnitures(data)),
  setTopCustomers: (data: Member[]) => dispatch(setTopCustomers(data)),
});

export default function HomePage() {
  const { setAdmiredFurnitures, setNewFurnitures, setTopCustomers } =
    actionDispatch(useDispatch());

  useEffect(() => {
    const product = new ProductService();
    product
      .getProducts({
        page: 1,
        limit: 4,
        order: "productViews",
      })
      .then((data) => {
        setAdmiredFurnitures(data);
      })
      .catch((err) => console.log(err));

    product
      .getProducts({
        page: 1,
        limit: 4,
        order: "createdAt",
      })
      .then((data) => {
        setNewFurnitures(data);
      })
      .catch((err) => console.log(err));

    // 3. Featured Collectors
    const member = new MemberService();
    member
      .getTopCustomers()
      .then((data) => {
        setTopCustomers(data);
      })
      .catch((err) => console.log("Top Users error:", err));
  }, []);

  return (
    <div className="homepage">
      <Statistics />
      <PopularDishes />
      <NewDishes />
      <Advertisement />
      <ActiveUsers />
      <Events />
    </div>
  );
}
