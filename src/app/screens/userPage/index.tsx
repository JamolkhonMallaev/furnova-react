import React, { useEffect, useRef, useState } from "react";
import { Button, Container } from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LocalMallOutlinedIcon from "@mui/icons-material/LocalMallOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import moment from "moment";
import { useHistory } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import { useGlobals } from "../../hooks/useGlobals";
import { Messages, serverApi } from "../../../lib/config";
import { CustomerType } from "../../../lib/enums/member.enum";
import { CustomerUpdateInput } from "../../../lib/types/member";
import { Order } from "../../../lib/types/order";
import { OrderStatus } from "../../../lib/enums/order.enum";
import MemberService from "../../services/MemberService";
import OrderService from "../../services/OrderService";
import {
  setFinishedOrders,
  setPausedOrders,
  setProcessOrders,
} from "../ordersPage/slice";
import {
  retrieveFinishedOrders,
  retrievePausedOrders,
  retrieveProcessOrders,
} from "../ordersPage/selector";
import {
  sweetErrorHandling,
  sweetTopSmallSuccessAlert,
  sweetTopSuccessAlert,
} from "../../../lib/sweetAlert";
import { T } from "../../../lib/types/common"; // @ts-ignore
import "../../../css/userPage.css";

const actionDispatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});

const ordersRetriever = createSelector(
  retrievePausedOrders,
  retrieveProcessOrders,
  retrieveFinishedOrders,
  (pausedOrders, processOrders, finishedOrders) => ({
    pausedOrders,
    processOrders,
    finishedOrders,
  }),
);

type AccountSection = "profile" | "settings";

export default function UserPage() {
  const history = useHistory();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { authMember, setAuthMember, orderBuilder } = useGlobals();
  const { setPausedOrders, setProcessOrders, setFinishedOrders } =
    actionDispatch(useDispatch());
  const { pausedOrders, processOrders, finishedOrders } =
    useSelector(ordersRetriever);

  const [activeNav, setActiveNav] = useState<AccountSection>("profile");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [ordersLoading, setOrdersLoading] = useState<boolean>(false);

  const [profileImage, setProfileImage] = useState<string>(
    authMember?.image
      ? `${serverApi}/${authMember.image}`
      : "/icons/default-user.svg",
  );

  const [memberUpdateInput, setMemberUpdateInput] =
    useState<CustomerUpdateInput>({
      name: authMember?.name ?? "",
      phone: authMember?.phone ?? "",
      address: authMember?.address ?? "",
      description: authMember?.description ?? "",
      image: authMember?.image,
    });

  useEffect(() => {
    if (!authMember) {
      history.push("/");
      return;
    }

    setProfileImage(
      authMember.image
        ? `${serverApi}/${authMember.image}`
        : "/icons/default-user.svg",
    );
    setMemberUpdateInput({
      name: authMember.name ?? "",
      phone: authMember.phone ?? "",
      address: authMember.address ?? "",
      description: authMember.description ?? "",
      image: authMember.image,
    });
  }, [authMember, history]);

  // Fetch customer's orders via existing OrderService & ordersPage Redux slice
  useEffect(() => {
    if (!authMember) return;
    let isMounted = true;
    setOrdersLoading(true);
    const orderService = new OrderService();

    Promise.all([
      orderService.getMyOrders({
        page: 1,
        limit: 5,
        orderStatus: OrderStatus.PAUSE,
      }),
      orderService.getMyOrders({
        page: 1,
        limit: 5,
        orderStatus: OrderStatus.PROCESS,
      }),
      orderService.getMyOrders({
        page: 1,
        limit: 5,
        orderStatus: OrderStatus.FINISH,
      }),
    ])
      .then(([paused, process, finished]) => {
        if (!isMounted) return;
        setPausedOrders(paused || []);
        setProcessOrders(process || []);
        setFinishedOrders(finished || []);
      })
      .catch((err) => console.error("Failed to fetch customer orders:", err))
      .finally(() => {
        if (isMounted) setOrdersLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [authMember, orderBuilder]);

  if (!authMember) return null;

  const allOrders: Order[] = [
    ...(pausedOrders || []),
    ...(processOrders || []),
    ...(finishedOrders || []),
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const recentOrders = allOrders.slice(0, 4);

  const savedCartCount = (() => {
    try {
      const raw = localStorage.getItem("cartData");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  })();

  const handleImageViewer = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] as File | undefined;
    if (!file) return;

    const validateImageTypes = ["image/jpg", "image/jpeg", "image/png"];
    if (!validateImageTypes.includes(file.type)) {
      sweetErrorHandling(Messages.error5).then();
      return;
    }

    setMemberUpdateInput((prev) => ({ ...prev, image: file }));
    setProfileImage(URL.createObjectURL(file));
    setIsEditing(true);
  };

  const handleSubmitButton = async () => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      if (!memberUpdateInput.name?.trim() || !memberUpdateInput.phone?.trim()) {
        throw new Error(Messages.error3);
      }

      setIsSaving(true);
      const member = new MemberService();
      const result = await member.updateMember(memberUpdateInput);
      setAuthMember(result);
      setIsEditing(false);
      setActiveNav("profile");

      await sweetTopSmallSuccessAlert("Modified successfully!", 700);
    } catch (err) {
      console.error(err);
      sweetErrorHandling(err).then();
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setMemberUpdateInput({
      name: authMember.name ?? "",
      phone: authMember.phone ?? "",
      address: authMember.address ?? "",
      description: authMember.description ?? "",
      image: authMember.image,
    });
    setProfileImage(
      authMember.image
        ? `${serverApi}/${authMember.image}`
        : "/icons/default-user.svg",
    );
    setIsEditing(false);
    setActiveNav("profile");
  };

  const handleLogout = async () => {
    try {
      const memberService = new MemberService();
      await memberService.logout();
      await sweetTopSuccessAlert("Logged out successfully", 700);
      setAuthMember(null);
      history.push("/");
    } catch (err) {
      console.error(err);
      sweetErrorHandling(Messages.error1).then();
    }
  };

  const formatOrderStatus = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PAUSE:
        return { label: "Awaiting Payment", className: "status-pause" };
      case OrderStatus.PROCESS:
        return { label: "In Craft & Transit", className: "status-process" };
      case OrderStatus.FINISH:
        return { label: "Delivered", className: "status-finish" };
      default:
        return { label: status, className: "status-pause" };
    }
  };

  const memberSince = authMember.createdAt
    ? moment(authMember.createdAt).format("MMMM D, YYYY")
    : "Showroom Member";

  return (
    <div className="user-page">
      <Container maxWidth="lg">
        <div className="account-layout">
          {/* SIDEBAR */}
          <aside className="account-sidebar" aria-label="Account navigation">
            <div className="sidebar-menu-card">
              <div className="sidebar-heading">MY ACCOUNT</div>
              <nav className="sidebar-nav">
                <button
                  type="button"
                  className={`sidebar-nav-item ${
                    activeNav === "profile" ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveNav("profile");
                    setIsEditing(false);
                  }}
                >
                  <PersonOutlineIcon sx={{ fontSize: 20 }} />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  className="sidebar-nav-item"
                  onClick={() => history.push("/orders")}
                >
                  <LocalMallOutlinedIcon sx={{ fontSize: 20 }} />
                  <span>My Orders</span>
                  {allOrders.length > 0 && (
                    <span className="sidebar-pill">{allOrders.length}</span>
                  )}
                </button>

                <button
                  type="button"
                  className={`sidebar-nav-item ${
                    activeNav === "settings" ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveNav("settings");
                    setIsEditing(true);
                  }}
                >
                  <TuneOutlinedIcon sx={{ fontSize: 20 }} />
                  <span>Settings</span>
                </button>

                <div className="sidebar-divider" />

                <button
                  type="button"
                  className="sidebar-nav-item logout-item"
                  onClick={handleLogout}
                >
                  <LogoutOutlinedIcon sx={{ fontSize: 20 }} />
                  <span>Logout</span>
                </button>
              </nav>
            </div>

            {/* Promotional Furniture Banner */}
            <div className="sidebar-promo-card">
              <img
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=700&q=85"
                alt="Autumn Walnut Lounge Collection"
                className="sidebar-promo-img"
              />
              <div className="sidebar-promo-overlay">
                <span className="promo-kicker">PRIVATE ACCESS</span>
                <h4>Autumn Walnut &amp; Bouclé</h4>
                <p>Complimentary white-glove placement for showroom members.</p>
                <button
                  type="button"
                  className="promo-cta-btn"
                  onClick={() => history.push("/products")}
                >
                  Explore Pieces <ArrowForwardIcon sx={{ fontSize: 15 }} />
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN ACCOUNT CONTENT */}
          <main className="account-main">
            {/* PROFILE BANNER */}
            <section className="profile-banner-card">
              <div className="profile-banner-backdrop" />
              <div className="profile-banner-body">
                <div className="profile-avatar-group">
                  <div className="profile-avatar-ring">
                    <img
                      src={profileImage}
                      alt={authMember.name}
                      className="profile-avatar-img"
                    />
                    <button
                      type="button"
                      className="avatar-edit-trigger"
                      title="Change profile photo (JPG, JPEG, PNG)"
                      aria-label="Upload new profile image"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <CameraAltOutlinedIcon sx={{ fontSize: 16 }} />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpg,image/jpeg,image/png"
                      hidden
                      onChange={handleImageViewer}
                    />
                  </div>

                  <div className="profile-identity">
                    <div className="profile-name-row">
                      <h1>{authMember.name}</h1>
                      <span className="membership-status-badge">
                        <CheckCircleOutlineIcon sx={{ fontSize: 14 }} />
                        {authMember.status || "ACTIVE"}
                      </span>
                    </div>
                    <p className="profile-meta-line">
                      <CalendarTodayOutlinedIcon sx={{ fontSize: 14 }} />
                      <span>Member since {memberSince}</span>
                      {authMember.customerType && (
                        <>
                          <span className="meta-separator">•</span>
                          <span>
                            {authMember.customerType === CustomerType.RESTAURANT
                              ? "Showroom Partner"
                              : `${authMember.customerType} Account`}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="profile-banner-actions">
                  {!isEditing ? (
                    <Button
                      variant="outlined"
                      className="edit-profile-btn"
                      startIcon={<EditOutlinedIcon />}
                      onClick={() => {
                        setActiveNav("settings");
                        setIsEditing(true);
                      }}
                    >
                      Edit Profile
                    </Button>
                  ) : (
                    <div className="edit-action-pair">
                      <Button
                        variant="text"
                        className="cancel-edit-btn"
                        onClick={handleCancelEdit}
                        disabled={isSaving}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="contained"
                        className="save-changes-btn"
                        onClick={handleSubmitButton}
                        disabled={isSaving}
                      >
                        {isSaving ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* PERSONAL INFORMATION + MY ACTIVITY */}
            <div className="account-middle-grid">
              {/* PERSONAL INFORMATION */}
              <section className="account-card personal-info-card">
                <div className="card-header-row">
                  <div>
                    <span className="card-eyebrow">CLIENT RECORD</span>
                    <h2>Personal Information</h2>
                  </div>
                  {!isEditing && (
                    <button
                      type="button"
                      className="inline-edit-link"
                      onClick={() => {
                        setActiveNav("settings");
                        setIsEditing(true);
                      }}
                    >
                      Edit Details
                    </button>
                  )}
                </div>

                <div className="info-fields-grid">
                  <div className="info-field">
                    <label htmlFor="customerName">Full Name / Username</label>
                    {isEditing ? (
                      <input
                        id="customerName"
                        type="text"
                        className="account-input"
                        value={memberUpdateInput.name || ""}
                        onChange={(e: T) =>
                          setMemberUpdateInput((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Enter your name"
                      />
                    ) : (
                      <p className="info-value">{authMember.name}</p>
                    )}
                  </div>

                  <div className="info-field">
                    <label htmlFor="customerPhone">Phone Number</label>
                    {isEditing ? (
                      <input
                        id="customerPhone"
                        type="text"
                        className="account-input"
                        value={memberUpdateInput.phone || ""}
                        onChange={(e: T) =>
                          setMemberUpdateInput((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        placeholder="Enter phone number"
                      />
                    ) : (
                      <p className="info-value">
                        {authMember.phone || "Not provided"}
                      </p>
                    )}
                  </div>

                  <div className="info-field">
                    <label htmlFor="customerAddress">Delivery Address</label>
                    {isEditing ? (
                      <input
                        id="customerAddress"
                        type="text"
                        className="account-input"
                        value={memberUpdateInput.address || ""}
                        onChange={(e: T) =>
                          setMemberUpdateInput((prev) => ({
                            ...prev,
                            address: e.target.value,
                          }))
                        }
                        placeholder="Street, apartment, city"
                      />
                    ) : (
                      <p className="info-value">
                        {authMember.address || "No delivery address saved"}
                      </p>
                    )}
                  </div>

                  <div className="info-field">
                    <label>Membership Date</label>
                    <p className="info-value">{memberSince}</p>
                  </div>

                  <div className="info-field info-field-full">
                    <label htmlFor="customerDesc">
                      Interior Notes &amp; Bio
                    </label>
                    {isEditing ? (
                      <textarea
                        id="customerDesc"
                        className="account-textarea"
                        value={memberUpdateInput.description || ""}
                        onChange={(e: T) =>
                          setMemberUpdateInput((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Share preferred wood finishes, room dimensions, or delivery notes..."
                      />
                    ) : (
                      <p className="info-value">
                        {authMember.description ||
                          "No interior preferences added yet."}
                      </p>
                    )}
                  </div>
                </div>

                {/* SAVE CHANGES FOOTER */}
                {isEditing && (
                  <div className="card-save-footer">
                    <span className="image-format-hint">
                      Avatar accepts JPG, JPEG, or PNG images.
                    </span>
                    <div className="edit-action-pair">
                      <Button
                        variant="outlined"
                        className="cancel-outline-btn"
                        onClick={handleCancelEdit}
                        disabled={isSaving}
                      >
                        Discard
                      </Button>
                      <Button
                        variant="contained"
                        className="save-changes-btn"
                        onClick={handleSubmitButton}
                        disabled={isSaving}
                      >
                        {isSaving ? "Saving Changes..." : "Save Changes"}
                      </Button>
                    </div>
                  </div>
                )}
              </section>

              {/* MY ACTIVITY + CUSTOMER SUPPORT */}
              <div className="account-side-stack">
                <section className="account-card activity-card">
                  <span className="card-eyebrow">OVERVIEW</span>
                  <h2>My Activity</h2>

                  <div className="activity-stats-list">
                    <div
                      className="activity-stat-box"
                      onClick={() => history.push("/orders")}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") history.push("/orders");
                      }}
                    >
                      <div className="stat-icon-wrap">
                        <LocalMallOutlinedIcon sx={{ fontSize: 20 }} />
                      </div>
                      <div className="stat-copy">
                        <strong>{allOrders.length}</strong>
                        <span>Total Orders</span>
                      </div>
                    </div>

                    <div
                      className="activity-stat-box"
                      onClick={() => history.push("/products")}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") history.push("/products");
                      }}
                    >
                      <div className="stat-icon-wrap">
                        <FavoriteBorderIcon sx={{ fontSize: 20 }} />
                      </div>
                      <div className="stat-copy">
                        <strong>{savedCartCount}</strong>
                        <span>Items in Bag</span>
                      </div>
                    </div>

                    {typeof authMember.points === "number" && (
                      <div className="activity-stat-box">
                        <div className="stat-icon-wrap">
                          <WorkspacePremiumOutlinedIcon sx={{ fontSize: 20 }} />
                        </div>
                        <div className="stat-copy">
                          <strong>{authMember.points}</strong>
                          <span>Showroom Points</span>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>

            {/* RECENT ORDERS */}
            <section className="account-card recent-orders-card">
              <div className="card-header-row">
                <div>
                  <span className="card-eyebrow">ORDER HISTORY</span>
                  <h2>Recent Orders</h2>
                </div>
                <button
                  type="button"
                  className="inline-edit-link"
                  onClick={() => history.push("/orders")}
                >
                  View All Orders
                </button>
              </div>

              {ordersLoading ? (
                <div className="orders-empty-state">
                  Loading your recent furniture orders...
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="orders-empty-state">
                  <p>You have not placed any furniture orders yet.</p>
                  <Button
                    variant="outlined"
                    className="edit-profile-btn"
                    onClick={() => history.push("/products")}
                  >
                    Browse Collection
                  </Button>
                </div>
              ) : (
                <div className="recent-orders-list">
                  {recentOrders.map((order: Order) => {
                    const firstItem = order.orderItems?.[0];
                    const firstProduct = order.productData?.find(
                      (p) => p._id === firstItem?.productId,
                    );
                    const extraCount = (order.orderItems?.length || 1) - 1;
                    const productImage = firstProduct?.productImages?.[0]
                      ? `${serverApi}/${firstProduct.productImages[0]}`
                      : "/img/default.jpeg";
                    const productName = firstProduct?.productName
                      ? extraCount > 0
                        ? `${firstProduct.productName} + ${extraCount} more`
                        : firstProduct.productName
                      : `Order #${order._id.slice(-6).toUpperCase()}`;
                    const statusMeta = formatOrderStatus(order.orderStatus);

                    return (
                      <div key={order._id} className="recent-order-row">
                        <div className="order-product-cell">
                          <img
                            src={productImage}
                            alt={productName}
                            className="order-thumb"
                          />
                          <div>
                            <h4>{productName}</h4>
                            <span className="order-id-sub">
                              Order #{order._id.slice(-8).toUpperCase()} •{" "}
                              {moment(order.createdAt).format("MMM D, YYYY")}
                            </span>
                          </div>
                        </div>

                        <div className="order-status-cell">
                          <span
                            className={`order-status-pill ${statusMeta.className}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>

                        <div className="order-total-cell">
                          <span className="order-total-label">Total</span>
                          <strong>${order.orderTotal}</strong>
                        </div>

                        <div className="order-action-cell">
                          <Button
                            variant="outlined"
                            size="small"
                            className="view-details-btn"
                            onClick={() => history.push("/orders")}
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </main>
        </div>
      </Container>
    </div>
  );
}
