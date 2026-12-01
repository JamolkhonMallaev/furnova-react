import React from "react";
import { Box, Container, Stack } from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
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
      <Container>
        <Stack className="main">
          <div className="section-header-centered">
            <span className="section-eyebrow">SEASONAL RELEASE</span>
            <Box className="category-title">New Arrivals</Box>
          </div>

          <div className="arrivals-grid">
            {newFurnitures.length !== 0 ? (
              newFurnitures.map((product: Product) => {
                const imagePath = product.productImages?.[0]
                  ? `${serverApi}/${product.productImages[0]}`
                  : "/img/default.jpeg";

                return (
                  <article
                    key={product._id}
                    className="arrival-card"
                    onClick={() => history.push(`/products/${product._id}`)}
                  >
                    <div className="arrival-media">
                      <span className="arrival-badge">
                        {product.productSize}
                      </span>
                      <img src={imagePath} alt={product.productName} />
                    </div>

                    <div className="arrival-body">
                      <div className="arrival-meta">
                        <span className="arrival-collection">
                          {product.productCollection}
                        </span>
                        <span className="arrival-views">
                          <VisibilityOutlinedIcon sx={{ fontSize: 15 }} />
                          {product.productViews}
                        </span>
                      </div>
                      <div className="arrival-footer">
                        <h4>{product.productName}</h4>
                        <span className="arrival-price">
                          ${product.productPrice}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <Box className="no-data">New arrivals are not available yet.</Box>
            )}
          </div>
        </Stack>
      </Container>
    </section>
  );
}
