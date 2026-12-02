import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveTopCustomers } from "./selector";
import { serverApi } from "../../../lib/config";
import { Member } from "../../../lib/types/member";

const topCustomersRetriever = createSelector(
  retrieveTopCustomers,
  (topCustomers) => ({
    topCustomers,
  }),
);

export default function ActiveUsers() {
  const { topCustomers } = useSelector(topCustomersRetriever);

  return (
    <section className="active-users-frame">
      <Container>
        <Stack className="main">
          <div className="section-header-centered">
            <span className="section-eyebrow">SHOWROOM COMMUNITY</span>
            <Box className="category-title">Featured Collectors</Box>
          </div>

          <div className="collectors-grid">
            {topCustomers.length !== 0 ? (
              topCustomers.map((member: Member) => {
                const imagePath = member.memberImage
                  ? `${serverApi}/${member.memberImage}`
                  : "/icons/default-user.svg";

                return (
                  <div key={member._id} className="collector-card">
                    <div className="collector-avatar-wrap">
                      <img src={imagePath} alt={member.memberNick} />
                    </div>
                    <div className="collector-info">
                      <h4>{member.memberNick}</h4>
                      <span>Verified Member</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <Box className="no-data">No Active Collectors Yet</Box>
            )}
          </div>
        </Stack>
      </Container>
    </section>
  );
}
