import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { useGlobals } from "../../hooks/useGlobals";

const Footers = styled.div`
  width: 100%;
  min-height: 460px;
  display: flex;
  background: #1e1e1e;
  background-size: cover;
`;

export default function Footer() {
  const { authMember } = useGlobals();

  return (
    <Footers>
      <Container>
        <Stack direction={"row"} justifyContent={"space-between"} sx={{ mt: "80px" }}>
          <Stack direction={"column"} style={{ width: "360px" }}>
            <Box display={"flex"} alignItems={"center"} gap={"12px"}>
              <img
                width={"34px"}
                height={"34px"}
                style={{ borderRadius: "8px" }}
                src={"/img/favicon.png"}
                alt="FURNOVA"
              />
              <span
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "26px",
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  color: "#FFFFFF",
                }}
              >
                FURNOVA<span style={{ color: "#C86D51" }}>.</span>
              </span>
            </Box>
            <Box className={"foot-desc-txt"}>
              Crafting architectural living spaces with sustainably sourced
              hardwoods, tactile upholstery, and enduring Scandinavian restraint.
            </Box>
            <Box className="sns-context">
              <img src={"/icons/facebook.svg"} alt="Facebook" />
              <img src={"/icons/twitter.svg"} alt="Twitter" />
              <img src={"/icons/instagram.svg"} alt="Instagram" />
              <img src={"/icons/youtube.svg"} alt="YouTube" />
            </Box>
          </Stack>

          <Stack direction={"row"} spacing={12}>
            <Stack>
              <Box className={"foot-category-title"}>Showroom</Box>
              <Box className={"foot-category-link"}>
                <Link to="/">Home</Link>
                <Link to="/products">Collection</Link>
                {authMember && <Link to="/orders">Orders</Link>}
                <Link to="/help">Concierge</Link>
              </Box>
            </Stack>

            <Stack>
              <Box className={"foot-category-title"}>Visit Us</Box>
              <Box
                sx={{ mt: "20px", flexDirection: "column" }}
                className={"foot-category-link"}
              >
                <Box className={"find-us"}>
                  <span>L.</span>
                  <div>42 Itaewon-ro, Yongsan-gu, Seoul</div>
                </Box>
                <Box className={"find-us"}>
                  <span>P.</span>
                  <div>+82 2-794-8820</div>
                </Box>
                <Box className={"find-us"}>
                  <span>E.</span>
                  <div>concierge@furnova.design</div>
                </Box>
                <Box className={"find-us"}>
                  <span>H.</span>
                  <div>Tue – Sun, 10:00 – 20:00</div>
                </Box>
              </Box>
            </Stack>
          </Stack>
        </Stack>

        <Stack
          style={{ border: "1px solid rgba(255,255,255,0.12)", width: "100%" }}
          sx={{ mt: "64px" }}
        />
        <Stack className={"copyright-txt"}>
          © 2026 FURNOVA Architectural Living. All rights reserved.
        </Stack>
      </Container>
    </Footers>
  );
}