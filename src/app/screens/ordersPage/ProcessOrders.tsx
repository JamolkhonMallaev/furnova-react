import React, { useState } from "react";
import { Box, Button, CircularProgress, Stack } from "@mui/material";
import TabPanel from "@mui/lab/TabPanel";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import moment from "moment";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";
import { useHistory } from "react-router-dom";
import { retrieveFinishedOrders, retrieveProcessOrders } from "./selector";
import { setFinishedOrders, setProcessOrders } from "./slice";
import { Messages, serverApi } from "../../../lib/config";
import { Order, OrderItem, OrderUpdateInput } from "../../../lib/types/order";
import { Product } from "../../../lib/types/product";
import { useGlobals } from "../../hooks/useGlobals";
import { OrderStatus } from "../../../lib/enums/order.enum";
import OrderService from "../../services/OrderService";
import {
  sweetErrorHandling,
  sweetTopSmallSuccessAlert,
} from "../../../lib/sweetAlert";

const processOrdersRetriever = createSelector(
  retrieveProcessOrders,
  retrieveFinishedOrders,
  (processOrders, finishedOrders) => ({ processOrders, finishedOrders }),
);

interface ProcessOrdersProps {
  setValue: (input: string) => void;
  loading?: boolean;
}

export default function ProcessOrders({
  setValue,
  loading,
}: ProcessOrdersProps) {
  const history = useHistory();
  const dispatch = useDispatch();
  const { authMember, setOrderBuilder } = useGlobals();
  const { processOrders, finishedOrders } = useSelector(processOrdersRetriever);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const finishOrderHandler = async (orderId: string) => {
    if (updatingOrderId) return;
    try {
      if (!authMember) throw new Error(Messages.error2);
      const confirmation = window.confirm(
        "Have you received your order and want to mark it as delivered?",
      );
      if (!confirmation) return;

      setUpdatingOrderId(orderId);
      const input: OrderUpdateInput = {
        orderId,
        orderStatus: OrderStatus.FINISH,
      };
      const orderService = new OrderService();
      const updatedOrder = await orderService.updateOrder(input);

      const targetOrder = processOrders.find((o: Order) => o._id === orderId);
      dispatch(
        setProcessOrders(processOrders.filter((o: Order) => o._id !== orderId)),
      );
      if (targetOrder) {
        const mergedOrder: Order = {
          ...targetOrder,
          ...updatedOrder,
          orderStatus: OrderStatus.FINISH,
          orderItems: updatedOrder?.orderItems ?? targetOrder.orderItems,
          productData: updatedOrder?.productData ?? targetOrder.productData,
        };
        dispatch(setFinishedOrders([mergedOrder, ...(finishedOrders || [])]));
      }

      setValue("3");
      setOrderBuilder(new Date());
      await sweetTopSmallSuccessAlert("Order marked as Delivered!", 800);
    } catch (err) {
      console.error(err);
      sweetErrorHandling(err).then();
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <TabPanel value="2" sx={{ p: 0 }}>
      <Stack spacing={2.5}>
        {processOrders?.map((order: Order) => {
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
              {/* LEFT: PRODUCT INFO */}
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

              {/* CENTER: 3-STEP PROGRESS INDICATOR (Processing active; Shipping & Delivered pending) */}
              <div className="order-card-status">
                <span className="status-badge badge-process">
                  <AutorenewIcon sx={{ fontSize: 15 }} />
                  In Processing
                </span>
                <p className="status-description">
                  Payment confirmed. Our workshop is preparing and inspecting
                  your furniture pieces.
                </p>

                <div
                  className="order-progress-stepper"
                  aria-label="Order progress"
                >
                  <div className="progress-step active">
                    <span className="step-node">1</span>
                    <span className="step-label">Processing</span>
                  </div>
                  <div className="progress-connector" />
                  <div className="progress-step">
                    <span className="step-node">2</span>
                    <span className="step-label">Shipping</span>
                  </div>
                  <div className="progress-connector" />
                  <div className="progress-step">
                    <span className="step-node">3</span>
                    <span className="step-label">Delivered</span>
                  </div>
                </div>
              </div>

              {/* RIGHT: TOTAL & MARK AS DELIVERED */}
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

                <Button
                  variant="contained"
                  disabled={isUpdating}
                  className="btn-mark-delivered"
                  startIcon={
                    isUpdating ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <CheckCircleOutlineIcon />
                    )
                  }
                  onClick={() => finishOrderHandler(order._id)}
                >
                  {isUpdating ? "Updating..." : "Mark as Delivered"}
                </Button>
              </div>
            </article>
          );
        })}

        {!loading && (!processOrders || processOrders.length === 0) && (
          <Box className="orders-empty-card">
            <div className="empty-icon-circle">
              <LocalShippingOutlinedIcon sx={{ fontSize: 32 }} />
            </div>
            <h3>No Orders in Process</h3>
            <p>
              Once you confirm payment on a paused order, you can track its
              progress here.
            </p>
            <Button
              variant="outlined"
              className="btn-outline-walnut"
              onClick={() => history.push("/products")}
            >
              Browse Showroom
            </Button>
          </Box>
        )}
      </Stack>
    </TabPanel>
  );
}
