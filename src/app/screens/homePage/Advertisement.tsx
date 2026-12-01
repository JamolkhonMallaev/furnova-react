import React from "react";
import { Box, Container } from "@mui/material";

export default function Advertisement() {
  return (
    <div className="ads-restaurant-frame">
      <video
        className="ads-video"
        autoPlay
        loop
        muted
        playsInline
        poster="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85"
      >
        <source type="video/mp4" src="/video/furnova-ads.mp4" />
      </video>
      |
      <div className="ads-video-overlay">
        <Container>
          <Box className="ads-caption-box">
            <span className="ads-kicker">ATELIER FILM • 2026</span>
            <h3>Form, Materiality &amp; Quiet Permanence</h3>
            <p>
              Inside our woodworking and upholstery studio—where kiln-dried
              walnut meets hand-loomed Belgian bouclé.
            </p>
          </Box>
        </Container>
      </div>
    </div>
  );
}
