import React from "react";
import { Box, Container, Stack } from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { useHistory } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveAdmiredFurnitures } from "./selector";
import { Product } from "../../../lib/types/product";
import { serverApi } from "../../../lib/config";

const admiredFurnituresRetriever = createSelector(
  retrieveAdmiredFurnitures,
  (admiredFurnitures) => ({ admiredFurnitures }),
);

export default function PopularDishes() {
  const { admiredFurnitures } = useSelector(admiredFurnituresRetriever);
  const history = useHistory();

  return (
    <section className="popular-dishes-frame">
      <Container maxWidth="lg">
        <Stack className="popular-section">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">MOST ADMIRED</span>
              <Box className="category-title">Signature Pieces</Box>
              <p className="section-subtitle">
                Our most viewed architectural designs, chosen for enduring form
                and tactile materiality.
              </p>
            </div>

            <button
              type="button"
              className="section-view-all"
              onClick={() => history.push("/products")}
            >
              <span>Explore Full Catalog</span>
              <ArrowOutwardIcon sx={{ fontSize: 16 }} />
            </button>
          </div>

          <div className="signature-grid">
            {admiredFurnitures.length !== 0 ? (
              admiredFurnitures.map((product: Product) => {
                const imagePath = product.productImages?.[0]
                  ? `${serverApi}/${product.productImages[0]}`
                  : "/img/default.jpeg";
                const formattedSize = product.productSize
                  ? product.productSize.replace(/_/g, " ")
                  : "";

                return (
                  <article
                    key={product._id}
                    className="signature-card"
                    onClick={() => history.push(`/products/${product._id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        history.push(`/products/${product._id}`);
                      }
                    }}
                  >
                    {/* UPPER GALLERY STAGE (FULL FURNITURE PROPORTIONS) */}
                    <div className="signature-media-stage">
                      <div className="signature-card-top">
                        <span className="signature-tag">
                          {product.productCollection}
                        </span>
                        <span
                          className="signature-views"
                          title="Showroom views"
                        >
                          <VisibilityOutlinedIcon sx={{ fontSize: 14 }} />
                          {product.productViews ?? 0}
                        </span>
                      </div>

                      <img
                        src={imagePath}
                        alt={product.productName}
                        className="signature-card-img"
                        loading="lazy"
                      />
                    </div>

                    {/* LOWER EDITORIAL PLINTH */}
                    <div className="signature-card-bottom">
                      <div className="signature-meta-line">
                        {formattedSize && (
                          <span className="signature-size-chip">
                            {formattedSize}
                          </span>
                        )}
                        <span className="signature-price">
                          ${product.productPrice.toLocaleString()}
                        </span>
                      </div>

                      <h3 className="signature-title">{product.productName}</h3>

                      <p className="signature-desc">
                        {product.productDesc ||
                          "Sculpted solid wood silhouette crafted for contemporary living."}
                      </p>

                      <div className="signature-card-cta">
                        <span>Inspect Specification</span>
                        <ArrowOutwardIcon sx={{ fontSize: 14 }} />
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <Box className="no-data">
                Signature pieces are loading from showroom...
              </Box>
            )}
          </div>
        </Stack>
      </Container>
    </section>
  );
}
