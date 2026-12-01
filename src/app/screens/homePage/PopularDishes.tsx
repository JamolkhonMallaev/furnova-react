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
      <Container>
        <Stack className="popular-section">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">MOST ADMIRED</span>
              <Box className="category-title">Signature Pieces</Box>
            </div>
            <button
              type="button"
              className="section-view-all"
              onClick={() => history.push("/products")}
            >
              Explore Full Catalog <ArrowOutwardIcon sx={{ fontSize: 16 }} />
            </button>
          </div>

          <div className="signature-grid">
            {admiredFurnitures.length !== 0 ? (
              admiredFurnitures.map((product: Product) => {
                const imagePath = product.productImages?.[0]
                  ? `${serverApi}/${product.productImages[0]}`
                  : "/img/default.jpeg";

                return (
                  <article
                    key={product._id}
                    className="signature-card"
                    onClick={() => history.push(`/products/${product._id}`)}
                  >
                    <img
                      src={imagePath}
                      alt={product.productName}
                      className="signature-card-img"
                    />
                    <div className="signature-card-gradient" />

                    <div className="signature-card-top">
                      <span className="signature-tag">
                        {product.productCollection}
                      </span>
                      <span className="signature-views">
                        <VisibilityOutlinedIcon sx={{ fontSize: 15 }} />
                        {product.productViews}
                      </span>
                    </div>

                    <div className="signature-card-bottom">
                      <div className="signature-title-row">
                        <h3>{product.productName}</h3>
                        <span className="signature-price">
                          ${product.productPrice}
                        </span>
                      </div>
                      <p>
                        {product.productDesc ||
                          "Sculpted solid wood silhouette crafted for contemporary living."}
                      </p>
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
