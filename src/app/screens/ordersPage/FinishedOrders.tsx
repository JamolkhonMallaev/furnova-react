import React from "react";
import { Box, Button, Stack } from "@mui/material";
import TabPanel from "@mui/lab/TabPanel";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CheckIcon from "@mui/icons-material/Check";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import moment from "moment";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { useHistory } from "react-router-dom";
import { retrieveFinishedOrders } from "./selector";
import { serverApi } from "../../../lib/config";
import { Order, OrderItem } from "../../../lib/types/order";
import { Product } from "../../../lib/types/product";

const finishedOrdersRetriever = createSelector(
  retrieveFinishedOrders,
  (finishedOrders) => ({ finishedOrders }),
);

interface FinishedOrdersProps {
  loading?: boolean;
}

export default function FinishedOrders({ loading }: FinishedOrdersProps) {
  const history = useHistory();
  const { finishedOrders } = useSelector(finishedOrdersRetriever);

  return (
    <TabPanel value="3" sx={{ p: 0 }}>
      <Stack spacing={2.5}>
        {finishedOrders?.map((order: Order) => {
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

              {/* CENTER: COMPLETED PROGRESS INDICATOR */}
              <div className="order-card-status">
                <span className="status-badge badge-delivered">
                  <CheckCircleOutlineIcon sx={{ fontSize: 15 }} />
                  Delivered
                </span>
                <p className="status-description">
                  Completed on{" "}
                  {moment(order.updatedAt || order.createdAt).format(
                    "MMM D, YYYY",
                  )}
                  . Thank you for furnishing your space with Furnova.
                </p>

                <div
                  className="order-progress-stepper"
                  aria-label="Order completed"
                >
                  <div className="progress-step completed">
                    <span className="step-node">
                      <CheckIcon sx={{ fontSize: 13 }} />
                    </span>
                    <span className="step-label">Processing</span>
                  </div>
                  <div className="progress-connector completed" />
                  <div className="progress-step completed">
                    <span className="step-node">
                      <CheckIcon sx={{ fontSize: 13 }} />
                    </span>
                    <span className="step-label">Shipping</span>
                  </div>
                  <div className="progress-connector completed" />
                  <div className="progress-step completed">
                    <span className="step-node">
                      <CheckIcon sx={{ fontSize: 13 }} />
                    </span>
                    <span className="step-label">Delivered</span>
                  </div>
                </div>
              </div>

              {/* RIGHT: TOTAL SUMMARY (NO REVERSAL ACTIONS) */}
              <div className="order-card-actions">
                <div className="order-price-summary">
                  <div className="price-subrow">
                    <span>Items: ${subtotal}</span>
                    <span>•</span>
                    <span>Delivery: ${order.orderDelivery}</span>
                  </div>
                  <div className="price-total-row">
                    <span>Total Paid</span>
                    <strong>${order.orderTotal}</strong>
                  </div>
                </div>

                <span className="completed-seal">Fulfilled &amp; Closed</span>
              </div>
            </article>
          );
        })}

        {!loading && (!finishedOrders || finishedOrders.length === 0) && (
          <Box className="orders-empty-card">
            <div className="empty-icon-circle">
              <WorkspacePremiumOutlinedIcon sx={{ fontSize: 32 }} />
            </div>
            <h3>No Delivered Orders Yet</h3>
            <p>
              Your completed furniture deliveries will be archived here for
              future reference.
            </p>
            <Button
              variant="outlined"
              className="btn-outline-walnut"
              onClick={() => history.push("/products")}
            >
              Shop Collection
            </Button>
          </Box>
        )}
      </Stack>
    </TabPanel>
  );
}
