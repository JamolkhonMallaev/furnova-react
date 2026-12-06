import React from "react";
import { Box, Button, Container, Stack } from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useHistory } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveNewFurnitures } from "./selector";
import { Product } from "../../../lib/types/product";
import { serverApi } from "../../../lib/config";

const newFurnituresRetriever = createSelector(
  retrieveNewFurnitures,
  (newFurnitures) => ({
    newFurnitures,
  }),
);

export default function NewDishes() {
  const { newFurnitures } = useSelector(newFurnituresRetriever);
  const history = useHistory();

  return (
    <section className="new-products-frame">
      <Container maxWidth="lg">
        <Stack className="main">
          <div className="section-header-centered">
            <span className="section-eyebrow">SEASONAL RELEASE</span>
            <Box className="category-title">New Arrivals</Box>
            <p className="section-subtitle">
              Freshly crafted silhouettes in solid walnut, oak, and natural
              textured finishes.
            </p>
          </div>

          <div className="arrivals-grid">
            {newFurnitures.length !== 0 ? (
              newFurnitures.map((product: Product) => {
                const imagePath = product.productImages?.[0]
                  ? `${serverApi}/${product.productImages[0]}`
                  : "/img/default.jpeg";
                const formattedSize = product.productSize
                  ? product.productSize.replace(/_/g, " ")
                  : "";

                return (
                  <article
                    key={product._id}
                    className="arrival-card"
                    onClick={() => history.push(`/products/${product._id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        history.push(`/products/${product._id}`);
                      }
                    }}
                  >
                    {/* IMAGE STAGE */}
                    <div className="arrival-media">
                      {formattedSize && (
                        <span className="arrival-badge">{formattedSize}</span>
                      )}

                      <span className="arrival-hover-pill" aria-hidden="true">
                        Inspect <ArrowOutwardIcon sx={{ fontSize: 13 }} />
                      </span>

                      <img
                        src={imagePath}
                        alt={product.productName}
                        loading="lazy"
                      />
                    </div>

                    {/* CONTENT BODY */}
                    <div className="arrival-body">
                      <div className="arrival-meta">
                        <span className="arrival-collection">
                          {product.productCollection}
                        </span>
                        <span className="arrival-views" title="Showroom views">
                          <VisibilityOutlinedIcon sx={{ fontSize: 14 }} />
                          {product.productViews ?? 0}
                        </span>
                      </div>

                      <h4 className="arrival-title">{product.productName}</h4>

                      <div className="arrival-footer">
                        <span className="arrival-price">
                          ${product.productPrice.toLocaleString()}
                        </span>
                        <span className="arrival-action-text">View Piece</span>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <Box className="no-data">New arrivals are not available yet.</Box>
            )}
          </div>

          {newFurnitures.length > 0 && (
            <div className="arrivals-bottom-cta">
              <Button
                variant="outlined"
                className="arrivals-view-all-btn"
                endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                onClick={() => history.push("/products")}
              >
                Explore Full Collection
              </Button>
            </div>
          )}
        </Stack>
      </Container>
    </section>
  );
}
