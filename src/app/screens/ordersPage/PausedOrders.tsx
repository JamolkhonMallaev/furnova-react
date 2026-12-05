import React, { useState } from "react";
import { Box, Button, CircularProgress, Stack } from "@mui/material";
import TabPanel from "@mui/lab/TabPanel";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import moment from "moment";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";
import { useHistory } from "react-router-dom";
import { retrievePausedOrders, retrieveProcessOrders } from "./selector";
import { setPausedOrders, setProcessOrders } from "./slice";
import { Messages, serverApi } from "../../../lib/config";
import { Order, OrderItem, OrderUpdateInput } from "../../../lib/types/order";
import { Product } from "../../../lib/types/product";
import {
  sweetErrorHandling,
  sweetTopSmallSuccessAlert,
} from "../../../lib/sweetAlert";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { useGlobals } from "../../hooks/useGlobals";
import OrderService from "../../services/OrderService";

const pausedOrdersRetriever = createSelector(
  retrievePausedOrders,
  retrieveProcessOrders,
  (pausedOrders, processOrders) => ({ pausedOrders, processOrders }),
);

interface PausedOrdersProps {
  setValue: (input: string) => void;
  loading?: boolean;
}

export default function PausedOrders({ setValue, loading }: PausedOrdersProps) {
  const history = useHistory();
  const dispatch = useDispatch();
  const { authMember, setOrderBuilder } = useGlobals();
  const { pausedOrders, processOrders } = useSelector(pausedOrdersRetriever);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const deleteOrderHandler = async (orderId: string) => {
    if (updatingOrderId) return;
    try {
      if (!authMember) throw new Error(Messages.error2);
      const confirmation = window.confirm("Do you want to delete this order?");
      if (!confirmation) return;

      setUpdatingOrderId(orderId);
      const input: OrderUpdateInput = {
        orderId,
        orderStatus: OrderStatus.DELETE,
      };
      const orderService = new OrderService();
      await orderService.updateOrder(input);

      dispatch(
        setPausedOrders(pausedOrders.filter((o: Order) => o._id !== orderId)),
      );
      setOrderBuilder(new Date());
      await sweetTopSmallSuccessAlert("Order cancelled successfully", 700);
    } catch (err) {
      console.error(err);
      sweetErrorHandling(err).then();
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const processOrderHandler = async (orderId: string) => {
    if (updatingOrderId) return;
    try {
      if (!authMember) throw new Error(Messages.error2);
      const confirmation = window.confirm(
        "Proceed with payment and move this order to processing?",
      );
      if (!confirmation) return;

      setUpdatingOrderId(orderId);
      const input: OrderUpdateInput = {
        orderId,
        orderStatus: OrderStatus.PROCESS,
      };
      const orderService = new OrderService();
      const updatedOrder = await orderService.updateOrder(input);

      const targetOrder = pausedOrders.find((o: Order) => o._id === orderId);
      dispatch(
        setPausedOrders(pausedOrders.filter((o: Order) => o._id !== orderId)),
      );
      if (targetOrder) {
        const mergedOrder: Order = {
          ...targetOrder,
          ...updatedOrder,
          orderStatus: OrderStatus.PROCESS,
          orderItems: updatedOrder?.orderItems ?? targetOrder.orderItems,
          productData: updatedOrder?.productData ?? targetOrder.productData,
        };
        dispatch(setProcessOrders([mergedOrder, ...(processOrders || [])]));
      }

      setValue("2");
      setOrderBuilder(new Date());
      await sweetTopSmallSuccessAlert("Order moved to Process!", 800);
    } catch (err) {
      console.error(err);
      sweetErrorHandling(err).then();
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <TabPanel value="1" sx={{ p: 0 }}>
      <Stack spacing={2.5}>
        {pausedOrders?.map((order: Order) => {
          const items = order?.orderItems || [];
          const firstItem = items[0];
          const primaryProduct: Product | undefined = order.productData?.find(
            (ele: Product) => ele._id === firstItem?.productId,
          );
          const mainImage = primaryProduct?.productImages?.[0]
            ? `${serverApi}/${primaryProduct.productImages[0]}`
            : "/img/default.jpeg";
          const extraItemsCount = Math.max(0, items.length - 1);
          const subtotal = order.orderTotal - order.orderDelivery;
          const isUpdating = updatingOrderId === order._id;

          return (
            <article key={order._id} className="furnova-order-card">
              {/* LEFT: MAIN PRODUCT IMAGE + THUMBNAILS + METADATA */}
              <div className="order-card-product">
                <img
                  src={mainImage}
                  alt={primaryProduct?.productName || "Furniture piece"}
                  className="order-main-image"
                />

                <div className="order-product-details">
                  <div className="order-meta-top">
                    <span className="order-id-chip">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </span>
                    <span className="order-date-text">
                      Placed {moment(order.createdAt).format("MMM D, YYYY")}
                    </span>
                  </div>

                  <h3 className="order-primary-title">
                    {primaryProduct?.productName || "Furnova Custom Order"}
                    {extraItemsCount > 0 && (
                      <span className="extra-products-pill">
                        +{extraItemsCount} more{" "}
                        {extraItemsCount === 1 ? "item" : "items"}
                      </span>
                    )}
                  </h3>

                  {/* Product thumbnails list */}
                  <div className="order-thumbnails-strip">
                    {items.map((item: OrderItem) => {
                      const prod = order.productData?.find(
                        (p: Product) => p._id === item.productId,
                      );
                      const thumbSrc = prod?.productImages?.[0]
                        ? `${serverApi}/${prod.productImages[0]}`
                        : "/img/default.jpeg";
                      return (
                        <div
                          key={item._id}
                          className="order-mini-item"
                          title={`${prod?.productName || "Item"} × ${item.itemQuantity}`}
                        >
                          <img src={thumbSrc} alt={prod?.productName || ""} />
                          <span>
                            {prod?.productName || "Piece"} ×{item.itemQuantity}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* CENTER: STATUS & PAUSED INDICATOR */}
              <div className="order-card-status">
                <span className="status-badge badge-paused">
                  <PauseCircleOutlineIcon sx={{ fontSize: 15 }} />
                  Paused — Awaiting Payment
                </span>
                <p className="status-description">
                  Your pieces are reserved. Resume processing to confirm payment
                  and begin workshop preparation.
                </p>

                <div className="paused-indicator-bar">
                  <span className="paused-dot" />
                  <span>Order on hold until payment confirmation</span>
                </div>
              </div>

              {/* RIGHT: PRICE BREAKDOWN & ACTIONS */}
              <div className="order-card-actions">
                <div className="order-price-summary">
                  <div className="price-subrow">
                    <span>Items: ${subtotal}</span>
                    <span>•</span>
                    <span>Delivery: ${order.orderDelivery}</span>
                  </div>
                  <div className="price-total-row">
                    <span>Total</span>
                    <strong>${order.orderTotal}</strong>
                  </div>
                </div>

                <div className="order-buttons-stack">
                  <Button
                    variant="contained"
                    disabled={isUpdating}
                    className="btn-move-process"
                    startIcon={
                      isUpdating ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <PlayArrowRoundedIcon />
                      )
                    }
                    onClick={() => processOrderHandler(order._id)}
                  >
                    {isUpdating ? "Updating..." : "Move to Process"}
                  </Button>

                  <Button
                    variant="outlined"
                    disabled={isUpdating}
                    className="btn-cancel-order"
                    startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
                    onClick={() => deleteOrderHandler(order._id)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </article>
          );
        })}

        {!loading && (!pausedOrders || pausedOrders.length === 0) && (
          <Box className="orders-empty-card">
            <div className="empty-icon-circle">
              <Inventory2OutlinedIcon sx={{ fontSize: 32 }} />
            </div>
            <h3>No Paused Orders</h3>
            <p>
              Orders awaiting payment confirmation will appear here ready to
              resume.
            </p>
            <Button
              variant="contained"
              className="btn-move-process"
              onClick={() => history.push("/products")}
            >
              Explore Furniture
            </Button>
          </Box>
        )}
      </Stack>
    </TabPanel>
  );
}
