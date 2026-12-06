import {
  Box,
  Button,
  Container,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
} from "@mui/material";
import { NavLink } from "react-router-dom";
import Basket from "./Basket";
import React from "react";
import { CartItem } from "../../../lib/types/search";
import { useGlobals } from "../../hooks/useGlobals";
import { serverApi } from "../../../lib/config";
import { Logout } from "@mui/icons-material";

interface HomeNavbarProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
  setSignupOpen: (isOpen: boolean) => void;
  setLoginOpen: (isOpen: boolean) => void;
  anchorEl: HTMLElement | null;
  handleLogoutClick: (e: React.MouseEvent<HTMLElement>) => void;
  handleCloseLogout: () => void;
  handleLogoutRequest: () => void;
}

export default function HomeNavbar(props: HomeNavbarProps) {
  const {
    cartItems,
    onAdd,
    onDelete,
    onDeleteAll,
    onRemove,
    setSignupOpen,
    setLoginOpen,
    anchorEl,
    handleLogoutClick,
    handleCloseLogout,
    handleLogoutRequest,
  } = props;
  const { authMember } = useGlobals();

  return (
    <div className="home-navbar">
      <Container className="navbar-container">
        <Stack className="menu">
          <Box>
            <NavLink to="/" className="furnova-brand-link">
              <svg
                className="brand-icon"
                width="28"
                height="28"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect
                  x="1.5"
                  y="1.5"
                  width="29"
                  height="29"
                  rx="8"
                  stroke="#CC7055"
                  strokeWidth="1.5"
                />
                {/* Architectural lounge chair silhouette */}
                <path
                  d="M9.5 14.5V11.5C9.5 9.84315 10.8431 8.5 12.5 8.5H19.5C21.1569 8.5 22.5 9.84315 22.5 11.5V14.5"
                  stroke="#F8F7FC"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M7.5 15.5C7.5 14.6716 8.17157 14 9 14H23C23.8284 14 24.5 14.6716 24.5 15.5V18.5C24.5 19.6046 23.6046 20.5 22.5 20.5H9.5C8.39543 20.5 7.5 19.6046 7.5 18.5V15.5Z"
                  fill="#CC7055"
                  fillOpacity="0.25"
                  stroke="#F8F7FC"
                  strokeWidth="1.6"
                />
                <path
                  d="M11 20.5V24M21 20.5V24"
                  stroke="#CC7055"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <span className="brand-wordmark">
                FURNOVA<span className="brand-dot">.</span>
              </span>
            </NavLink>
          </Box>
          <Stack className="links">
            <Box className={"hover-line"}>
              <NavLink to="/" exact activeClassName={"underline"}>
                Home
              </NavLink>
            </Box>
            <Box className={"hover-line"}>
              <NavLink to="/products" activeClassName={"underline"}>
                Collection
              </NavLink>
            </Box>
            {authMember ? (
              <Box className={"hover-line"}>
                <NavLink to="/orders" activeClassName={"underline"}>
                  Orders
                </NavLink>
              </Box>
            ) : null}
            {authMember ? (
              <Box className={"hover-line"}>
                <NavLink to="/member-page" activeClassName={"underline"}>
                  MyPage
                </NavLink>
              </Box>
            ) : null}
            <Box className={"hover-line"}>
              <NavLink to="/help" activeClassName={"underline"}>
                Help
              </NavLink>
            </Box>

            <Basket
              cartItems={cartItems}
              onAdd={onAdd}
              onRemove={onRemove}
              onDelete={onDelete}
              onDeleteAll={onDeleteAll}
            />

            {!authMember ? (
              <Box>
                <Button
                  variant="contained"
                  className="login-button"
                  onClick={() => setLoginOpen(true)}
                >
                  Login
                </Button>
              </Box>
            ) : (
              <img
                className="user-avatar"
                src={
                  authMember?.image
                    ? `${serverApi}/${authMember.image}`
                    : "/icons/default-user.svg"
                }
                alt="User"
                aria-haspopup={"true"}
                onClick={handleLogoutClick}
              />
            )}

            <Menu
              anchorEl={anchorEl}
              id="account-menu"
              open={Boolean(anchorEl)}
              onClose={handleCloseLogout}
              onClick={handleCloseLogout}
              PaperProps={{
                elevation: 0,
                sx: {
                  overflow: "visible",
                  filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.18))",
                  mt: 1.5,
                  "&:before": {
                    content: '""',
                    display: "block",
                    position: "absolute",
                    top: 0,
                    right: 14,
                    width: 10,
                    height: 10,
                    bgcolor: "background.paper",
                    transform: "translateY(-50%) rotate(45deg)",
                    zIndex: 0,
                  },
                },
              }}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            >
              <MenuItem onClick={handleLogoutRequest}>
                <ListItemIcon>
                  <Logout fontSize="small" style={{ color: "#C86D51" }} />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Stack>
        </Stack>

        <Stack className={"header-frame"}>
          <Stack className={"detail"}>
            <span className="hero-kicker">ARCHITECTURAL LIVING</span>
            <Box className={"head-main-txt"}>
              Sculpted Forms for Modern Spaces
            </Box>
            <Box className={"wel-txt"}>
              Timeless solid walnut, natural bouclé, and minimalist silhouettes
            </Box>
            <Box className={"service-txt"}>
              White-glove delivery & custom finishes
            </Box>
            <Box className={"signup"}>
              {!authMember ? (
                <Button
                  variant="contained"
                  className="signup-button"
                  onClick={() => setSignupOpen(true)}
                >
                  JOIN SHOWROOM
                </Button>
              ) : (
                <NavLink to="/products" style={{ textDecoration: "none" }}>
                  <Button variant="contained" className="signup-button">
                    EXPLORE COLLECTION
                  </Button>
                </NavLink>
              )}
            </Box>
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
