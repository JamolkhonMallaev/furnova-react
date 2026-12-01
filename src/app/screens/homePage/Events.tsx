import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react"; // @ts-ignore
import SwiperCore, { Autoplay, Navigation, Pagination } from "swiper";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { plans } from "../../../lib/data/plans";

SwiperCore.use([Autoplay, Navigation, Pagination]);

export default function Events() {
  return (
    <section className="events-frame">
      <Container>
        <Stack className="events-main">
          <div className="section-header-centered">
            <span className="section-eyebrow">EXHIBITIONS &amp; PREVIEWS</span>
            <Box className="category-title">Showroom Events</Box>
          </div>

          <Swiper
            className="events-info swiper-wrapper"
            slidesPerView={"auto"}
            centeredSlides={true}
            spaceBetween={28}
            navigation={{
              nextEl: ".swiper-button-next",
              prevEl: ".swiper-button-prev",
            }}
            pagination={{
              el: ".swiper-pagination",
              clickable: true,
            }}
            autoplay={{
              delay: 3500,
              disableOnInteraction: true,
            }}
          >
            {plans.map((value, index) => (
              <SwiperSlide key={index} className="events-info-frame">
                <img src={value.img} alt={value.title} className="events-img" />
                <Box className="events-desc">
                  <div className="event-header-line">
                    <strong>{value.title}</strong>
                    <span className="event-author">
                      <PersonOutlineIcon sx={{ fontSize: 15 }} />
                      {value.author}
                    </span>
                  </div>
                  <p className="text-desc">{value.desc}</p>
                  <div className="bott-info">
                    <span className="bott-info-main">
                      <EventOutlinedIcon sx={{ fontSize: 15 }} />
                      {value.date}
                    </span>
                    <span className="bott-info-main">
                      <PlaceOutlinedIcon sx={{ fontSize: 15 }} />
                      {value.location}
                    </span>
                  </div>
                </Box>
              </SwiperSlide>
            ))}
          </Swiper>

          <Box className="prev-next-frame">
            <img
              src="/icons/arrow-right.svg"
              alt="Previous"
              className="swiper-button-prev"
            />
            <div className="dot-frame-pagination swiper-pagination" />
            <img
              src="/icons/arrow-right.svg"
              alt="Next"
              className="swiper-button-next"
              style={{ transform: "rotate(-180deg)" }}
            />
          </Box>
        </Stack>
      </Container>
    </section>
  );
}
