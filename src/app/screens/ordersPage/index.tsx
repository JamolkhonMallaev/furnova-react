import React, { useState, SyntheticEvent, useEffect } from "react";
import { Container, Box } from "@mui/material";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PausedOrders from "./PausedOrders";
import ProcessOrders from "./ProcessOrders";
import FinishedOrders from "./FinishedOrders";
import { Dispatch } from "@reduxjs/toolkit";
import { Order, OrderInquiry } from "../../../lib/types/order";
import { setFinishedOrders, setPausedOrders, setProcessOrders } from "./slice";
import {
  retrieveFinishedOrders,
  retrievePausedOrders,
  retrieveProcessOrders,
} from "./selector";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";
import { OrderStatus } from "../../../lib/enums/order.enum";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../../hooks/useGlobals";
import { useHistory } from "react-router-dom"; // @ts-ignore
import "../../../css/order.css";

const actionDispatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});

const ordersCountRetriever = createSelector(
  retrievePausedOrders,
  retrieveProcessOrders,
  retrieveFinishedOrders,
  (pausedOrders, processOrders, finishedOrders) => ({
    pausedCount: pausedOrders?.length ?? 0,
    processCount: processOrders?.length ?? 0,
    finishedCount: finishedOrders?.length ?? 0,
  }),
);

export default function OrdersPage() {
  const { setPausedOrders, setProcessOrders, setFinishedOrders } =
    actionDispatch(useDispatch());
  const { pausedCount, processCount, finishedCount } =
    useSelector(ordersCountRetriever);
  const { orderBuilder, authMember } = useGlobals();
  const history = useHistory();

  const [value, setValue] = useState("1");
  const [loading, setLoading] = useState<boolean>(false);
  const [orderInquiry] = useState<OrderInquiry>({
    page: 1,
    limit: 10,
    orderStatus: OrderStatus.PAUSE,
  });

  useEffect(() => {
    if (!authMember) {
      history.push("/");
      return;
    }

    let isMounted = true;
    setLoading(true);
    const order = new OrderService();

    Promise.all([
      order.getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PAUSE }),
      order.getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PROCESS }),
      order.getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.FINISH }),
    ])
      .then(([paused, process, finished]) => {
        if (!isMounted) return;
        setPausedOrders(paused);
        setProcessOrders(process);
        setFinishedOrders(finished);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [orderInquiry, orderBuilder, authMember, history]);

  const handleChange = (_e: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  if (!authMember) return null;

  return (
    <div className="order-page">
      {/* B. PROMOTIONAL PAGE HEADER */}
      <section className="orders-hero-banner">
        <Container maxWidth="lg" className="orders-hero-inner">
          <span className="orders-hero-eyebrow">FURNOVA CLIENT PORTAL</span>
          <h1>My Orders</h1>
          <p>Track and manage your orders easily.</p>
        </Container>
      </section>

      <Container maxWidth="lg" className="order-container">
        <TabContext value={value}>
          {/* C. ORDER STATUS TABS */}
          <Box className="order-tabs-shell">
            <Tabs
              value={value}
              onChange={handleChange}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="Order status categories"
              className="furnova-order-tabs"
            >
              <Tab
                value="1"
                label={
                  <span className="order-tab-label">
                    <PauseCircleOutlineIcon sx={{ fontSize: 18 }} />
                    <span>Paused Orders</span>
                    <span className="order-tab-count">{pausedCount}</span>
                  </span>
                }
              />
              <Tab
                value="2"
                label={
                  <span className="order-tab-label">
                    <AutorenewIcon sx={{ fontSize: 18 }} />
                    <span>Process Orders</span>
                    <span className="order-tab-count">{processCount}</span>
                  </span>
                }
              />
              <Tab
                value="3"
                label={
                  <span className="order-tab-label">
                    <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
                    <span>Delivered Orders</span>
                    <span className="order-tab-count">{finishedCount}</span>
                  </span>
                }
              />
            </Tabs>
          </Box>

          {/* TAB PANELS */}
          <Box className="order-panels-wrap">
            <PausedOrders setValue={setValue} loading={loading} />
            <ProcessOrders setValue={setValue} loading={loading} />
            <FinishedOrders loading={loading} />
          </Box>
        </TabContext>
      </Container>
    </div>
  );
}
