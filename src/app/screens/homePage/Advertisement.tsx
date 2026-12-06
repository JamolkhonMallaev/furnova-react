import React, { useRef, useState } from "react";
import { Box, Button, Container } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import VolumeUpOutlinedIcon from "@mui/icons-material/VolumeUpOutlined";
import VolumeOffOutlinedIcon from "@mui/icons-material/VolumeOffOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useHistory } from "react-router-dom";

export default function Advertisement() {
  const history = useHistory();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  return (
    <section className="ads-restaurant-frame" aria-label="FURNOVA Atelier Film">
      <video
        ref={videoRef}
        className="ads-video"
        autoPlay
        loop
        muted
        playsInline
        poster="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85"
      >
        <source type="video/mp4" src="/video/furnova-ads.mp4" />
      </video>

      <div className="ads-video-overlay">
        <Container maxWidth="lg" className="ads-overlay-container">
          <div className="ads-main-row">
            {/* LEFT EDITORIAL COPY & ACTIONS */}
            <Box className="ads-caption-box">
              <div className="ads-kicker-row">
                <span className="ads-live-dot" />
                <span className="ads-kicker">ATELIER FILM • 2026</span>
              </div>

              <h2 style={{ marginTop: "70px" }}>
                Form, Materiality &amp; Quiet Permanence
              </h2>

              <p>
                Inside our woodworking and upholstery studio—where kiln-dried
                walnut meets hand-loomed Belgian bouclé.
              </p>

              <div className="ads-actions-row">
                <Button
                  variant="contained"
                  className="ads-primary-btn"
                  endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                  onClick={() => history.push("/products")}
                >
                  Explore Collection
                </Button>

                <button
                  type="button"
                  className="ads-secondary-link"
                  onClick={() => history.push("/help?tab=contact")}
                >
                  Request Material Swatches
                </button>
              </div>
            </Box>

            {/* RIGHT MINIMAL FILM CONTROLS */}
            <div
              className="ads-media-controls"
              role="group"
              aria-label="Atelier film playback controls"
            >
              <button
                type="button"
                className="ads-control-btn"
                onClick={togglePlayback}
                aria-label={isPlaying ? "Pause film" : "Play film"}
                title={isPlaying ? "Pause film" : "Play film"}
              >
                {isPlaying ? (
                  <PauseIcon sx={{ fontSize: 18 }} />
                ) : (
                  <PlayArrowIcon sx={{ fontSize: 18 }} />
                )}
              </button>

              <button
                type="button"
                className="ads-control-btn"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute film" : "Mute film"}
                title={isMuted ? "Unmute film" : "Mute film"}
              >
                {isMuted ? (
                  <VolumeOffOutlinedIcon sx={{ fontSize: 18 }} />
                ) : (
                  <VolumeUpOutlinedIcon sx={{ fontSize: 18 }} />
                )}
              </button>
            </div>
          </div>

          {/* BOTTOM CRAFT HIGHLIGHTS STRIP */}
          <div className="ads-craft-strip">
            <div className="ads-craft-item">
              <span>01</span>
              <strong>Kiln-Dried American &amp; European Walnut</strong>
            </div>
            <div className="ads-craft-item">
              <span>02</span>
              <strong>Hand-Loomed Belgian Bouclé &amp; Linen</strong>
            </div>
            <div className="ads-craft-item">
              <span>03</span>
              <strong>10-Year Architectural Joinery Warranty</strong>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
