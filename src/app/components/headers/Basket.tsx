import React, { useState } from "react";
import { Box, Button, CircularProgress } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import Menu from "@mui/material/Menu";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useHistory } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import { Messages, serverApi } from "../../../lib/config";
import {
  sweetErrorHandling,
  sweetTopSmallSuccessAlert,
} from "../../../lib/sweetAlert";
import { useGlobals } from "../../hooks/useGlobals";
import OrderService from "../../services/OrderService";

interface BasketProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
}

export default function Basket(props: BasketProps) {
  const { cartItems, onAdd, onRemove, onDelete, onDeleteAll } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const history = useHistory();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const open = Boolean(anchorEl);

  const itemsPrice: number = cartItems.reduce(
    (a: number, c: CartItem) => a + c.quantity * c.price,
    0,
  );
  const shippingCost: number = itemsPrice < 100 ? 5 : 0;
  const totalPrice = (itemsPrice + shippingCost).toFixed(1);
  const totalUnits = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  /** HANDLERS **/
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const proceedOrderHandler = async () => {
    if (submitting) return;
    try {
      handleClose();
      if (!authMember) throw new Error(Messages.error2);

      setSubmitting(true);
      const order = new OrderService();
      await order.createOrder(cartItems);

      onDeleteAll();
      setOrderBuilder(new Date());
      await sweetTopSmallSuccessAlert("Order created!", 700);
      history.push("/orders");
    } catch (err) {
      console.error(err);
      sweetErrorHandling(err).then();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box className="hover-line">
      <IconButton
        aria-label="Shopping bag"
        id="basket-trigger-button"
        aria-controls={open ? "furnova-basket-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleClick}
      >
        <Badge
          badgeContent={cartItems.length}
          sx={{
            "& .MuiBadge-badge": {
              backgroundColor: "#CC7055",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "11px",
            },
          }}
        >
          <img src="/icons/shopping-cart.svg" alt="Shopping bag" />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        id="furnova-basket-menu"
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: "visible",
            borderRadius: "18px",
            border: "1px solid #E8E5E0",
            backgroundColor: "#FFFFFF",
            filter: "drop-shadow(0px 16px 36px rgba(37, 37, 37, 0.14))",
            mt: 1.5,
            "&:before": {
              content: '""',
              display: "block",
              position: "absolute",
              top: 0,
              right: 16,
              width: 10,
              height: 10,
              bgcolor: "#FFFFFF",
              borderTop: "1px solid #E8E5E0",
              borderLeft: "1px solid #E8E5E0",
              transform: "translateY(-50%) rotate(45deg)",
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <div className="furnova-basket-popover">
          {/* HEADER */}
          <div className="basket-popover-header">
            <div>
              <h3 className="basket-popover-title">Your Shopping Bag</h3>
              {cartItems.length > 0 && (
                <span className="basket-popover-count">
                  {cartItems.length}{" "}
                  {cartItems.length === 1 ? "piece" : "pieces"} ({totalUnits}{" "}
                  {totalUnits === 1 ? "unit" : "units"})
                </span>
              )}
            </div>

            {cartItems.length > 0 && (
              <button
                type="button"
                className="basket-clear-all-btn"
                title="Clear bag"
                onClick={() => onDeleteAll()}
              >
                <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* BODY */}
          {cartItems.length === 0 ? (
            <div className="basket-empty-state">
              <div className="basket-empty-icon">
                <ShoppingBagOutlinedIcon sx={{ fontSize: 26 }} />
              </div>
              <p className="basket-empty-heading">
                Your shopping bag is empty.
              </p>
              <span className="basket-empty-subtext">
                Discover furniture pieces designed to make your space feel like
                home.
              </span>
              <Button
                variant="contained"
                className="basket-explore-btn"
                onClick={() => {
                  handleClose();
                  history.push("/products");
                }}
              >
                EXPLORE COLLECTION
              </Button>
            </div>
          ) : (
            <>
              <div className="basket-items-scroll">
                {cartItems.map((item: CartItem) => {
                  const imagePath = item.image
                    ? `${serverApi}/${item.image}`
                    : "/img/default.jpeg";
                  const lineTotal = (
                    item.price * item.quantity
                  ).toLocaleString();

                  return (
                    <div className="basket-item-row" key={item._id}>
                      <div
                        className="basket-item-thumb"
                        onClick={() => {
                          handleClose();
                          history.push(`/products/${item._id}`);
                        }}
                      >
                        <img src={imagePath} alt={item.name} />
                      </div>

                      <div className="basket-item-body">
                        <div className="basket-item-head">
                          <span
                            className="basket-item-title"
                            onClick={() => {
                              handleClose();
                              history.push(`/products/${item._id}`);
                            }}
                          >
                            {item.name}
                          </span>
                          <button
                            type="button"
                            className="basket-item-delete"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => onDelete(item)}
                          >
                            <CloseIcon sx={{ fontSize: 15 }} />
                          </button>
                        </div>

                        <div className="basket-item-unit">
                          ${item.price.toLocaleString()} each
                        </div>

                        <div className="basket-item-foot">
                          <div className="basket-qty-box">
                            <button
                              type="button"
                              onClick={() => onRemove(item)}
                              aria-label="Decrease quantity"
                            >
                              <RemoveIcon sx={{ fontSize: 14 }} />
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => onAdd(item)}
                              aria-label="Increase quantity"
                            >
                              <AddIcon sx={{ fontSize: 14 }} />
                            </button>
                          </div>

                          <span className="basket-item-total">
                            ${lineTotal}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* SUMMARY & CHECKOUT FOOTER */}
              <div className="basket-popover-footer">
                <div className="basket-summary-row">
                  <span>Subtotal</span>
                  <strong>${itemsPrice.toLocaleString()}</strong>
                </div>
                <div className="basket-summary-row">
                  <span>Shipping</span>
                  <strong>
                    {shippingCost === 0
                      ? "Complimentary ($0)"
                      : `$${shippingCost}`}
                  </strong>
                </div>
                <div className="basket-summary-divider" />
                <div className="basket-summary-total">
                  <span>Total</span>
                  <strong>${totalPrice}</strong>
                </div>

                <Button
                  fullWidth
                  variant="contained"
                  disabled={submitting}
                  className="basket-checkout-btn"
                  onClick={proceedOrderHandler}
                  endIcon={
                    submitting ? (
                      <CircularProgress size={15} color="inherit" />
                    ) : (
                      <ArrowForwardIcon sx={{ fontSize: 16 }} />
                    )
                  }
                >
                  {submitting ? "CREATING ORDER..." : "PROCEED TO CHECKOUT"}
                </Button>
              </div>
            </>
          )}
        </div>
      </Menu>
    </Box>
  );
}
