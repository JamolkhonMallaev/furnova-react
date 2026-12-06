import React from "react";
import { Box, Container, Stack } from "@mui/material";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import moment from "moment";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveTopCustomers } from "./selector";
import { serverApi } from "../../../lib/config";
import { Customer } from "../../../lib/types/member";
import { CustomerType } from "../../../lib/enums/member.enum";

const topCustomersRetriever = createSelector(
  retrieveTopCustomers,
  (topCustomers) => ({
    topCustomers,
  }),
);

export default function ActiveUsers() {
  const { topCustomers } = useSelector(topCustomersRetriever);

  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  return (
    <section className="active-users-frame">
      <Container maxWidth="lg">
        <Stack className="main">
          <div className="section-header-centered">
            <span className="section-eyebrow">SHOWROOM COMMUNITY</span>
            <Box className="category-title">Featured Collectors</Box>
            <p className="section-subtitle">
              Design enthusiasts, architects, and homeowners curating living
              spaces with FURNOVA pieces.
            </p>
          </div>

          <div className="collectors-grid">
            {topCustomers.length !== 0 ? (
              topCustomers.map((member: Customer, index: number) => {
                const name = member.name || "Showroom Member";
                const hasCustomImage = Boolean(member.image);
                const imagePath = hasCustomImage
                  ? `${serverApi}/${member.image}`
                  : "";
                const tierLabel =
                  index === 0
                    ? "Lead Collector"
                    : member.customerType === CustomerType.RESTAURANT
                      ? "Studio Partner"
                      : "Verified Collector";
                const memberBio =
                  member.description?.trim() ||
                  "Curating warm minimalist interiors with natural walnut and tactile textiles.";
                const memberLocation = member.address?.trim();
                const joinedYear = member.createdAt
                  ? moment(member.createdAt).format("MMM YYYY")
                  : null;

                return (
                  <article key={member._id} className="collector-card">
                    {/* Top Rank / Tier Pill */}
                    <div className="collector-card-top">
                      <span className="collector-rank-badge">#{index + 1}</span>
                      <span className="collector-tier-pill">
                        <VerifiedOutlinedIcon sx={{ fontSize: 13 }} />
                        {tierLabel}
                      </span>
                    </div>

                    {/* Portrait or Warm Editorial Monogram */}
                    <div className="collector-avatar-stage">
                      {hasCustomImage ? (
                        <img
                          src={imagePath}
                          alt={name}
                          className="collector-avatar-img"
                        />
                      ) : (
                        <div
                          className="collector-monogram-avatar"
                          aria-label={name}
                        >
                          <span>{getInitials(name)}</span>
                        </div>
                      )}
                    </div>

                    {/* Member Identity & Bio */}
                    <div className="collector-info">
                      <h4 className="collector-name">{name}</h4>

                      {memberLocation && (
                        <div className="collector-location">
                          <LocationOnOutlinedIcon sx={{ fontSize: 14 }} />
                          <span>{memberLocation}</span>
                        </div>
                      )}

                      <p className="collector-bio">{memberBio}</p>
                    </div>

                    {/* Footer Metadata */}
                    <div className="collector-meta-footer">
                      {typeof member.points === "number" && (
                        <span className="collector-meta-chip">
                          <WorkspacePremiumOutlinedIcon sx={{ fontSize: 14 }} />
                          {member.points} pts
                        </span>
                      )}
                      {joinedYear && (
                        <span className="collector-meta-chip">
                          <CalendarTodayOutlinedIcon sx={{ fontSize: 13 }} />
                          Since {joinedYear}
                        </span>
                      )}
                    </div>
                  </article>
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
