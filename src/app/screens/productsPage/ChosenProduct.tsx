import React, { useEffect, useState } from "react";
import { Container, Box, Button, CircularProgress } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import RemoveRedEyeOutlinedIcon from "@mui/icons-material/RemoveRedEyeOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import Rating from "@mui/material/Rating";
import { useHistory, useParams } from "react-router-dom";
// @ts-ignore
import { FreeMode, Navigation, Thumbs } from "swiper"; // @ts-ignore
import "swiper/css"; // @ts-ignore
import "swiper/css/free-mode"; // @ts-ignore
import "swiper/css/navigation"; // @ts-ignore
import "swiper/css/thumbs";

import { Dispatch } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { Product } from "../../../lib/types/product";
import { setChosenProduct, setRestaurant } from "./slice";
import { createSelector } from "reselect";
import { retrieveChosenProduct, retrieveRestaurant } from "./selector";
import ProductService from "../../services/ProductService";
import MemberService from "../../services/MemberService";
import { Customer } from "../../../lib/types/member";
import { serverApi } from "../../../lib/config";
import { CartItem } from "../../../lib/types/search";
import { sweetTopSmallSuccessAlert } from "../../../lib/sweetAlert";

const actionDispatch = (dispatch: Dispatch) => ({
  setRestaurant: (data: Customer) => dispatch(setRestaurant(data)),
  setChosenProduct: (data: Product) => dispatch(setChosenProduct(data)),
});

const chosenProductRetriever = createSelector(
  retrieveChosenProduct,
  (chosenProduct) => ({
    chosenProduct,
  }),
);

const restaurantRetriever = createSelector(
  retrieveRestaurant,
  (restaurant) => ({
    restaurant,
  }),
);

interface ChosenProductProps {
  onAdd: (item: CartItem) => void;
}

export default function ChosenProduct({ onAdd }: ChosenProductProps) {
  const { productId } = useParams<{ productId: string }>();
  const history = useHistory();
  const { setRestaurant, setChosenProduct } = actionDispatch(useDispatch());
  const { chosenProduct } = useSelector(chosenProductRetriever);
  const { restaurant } = useSelector(restaurantRetriever);

  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setErrorMsg(null);
    setQuantity(1);

    const productService = new ProductService();
    const memberService = new MemberService();

    Promise.all([
      productService.getProduct(productId),
      memberService.getRestaurant().catch(() => null),
    ])
      .then(([productData, restaurantData]) => {
        if (!isMounted) return;
        setChosenProduct(productData);
        if (restaurantData) setRestaurant(restaurantData);
      })
      .catch((err) => {
        console.error(err);
        if (!isMounted) return;
        setErrorMsg("Unable to load this furniture specification.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [productId]);

  const handleAddToBasket = () => {
    if (!chosenProduct) return;
    for (let i = 0; i < quantity; i++) {
      onAdd({
        _id: chosenProduct._id,
        quantity: 1,
        name: chosenProduct.productName,
        price: chosenProduct.productPrice,
        image: chosenProduct.productImages?.[0] || "",
      });
    }
    sweetTopSmallSuccessAlert(
      `Added ${quantity} ${quantity === 1 ? "piece" : "pieces"} to basket`,
      700,
    ).then();
  };

  if (loading) {
    return (
      <div className="chosen-product">
        <Container maxWidth="lg">
          <div className="furnova-state-box">
            <CircularProgress size={34} sx={{ color: "#CC7055" }} />
            <p>Loading architectural piece specification...</p>
          </div>
        </Container>
      </div>
    );
  }

  if (errorMsg || !chosenProduct) {
    return (
      <div className="chosen-product">
        <Container maxWidth="lg">
          <div className="furnova-state-box">
            <h3>Piece Unavailable</h3>
            <p>{errorMsg || "The requested item could not be found."}</p>
            <Button
              variant="outlined"
              className="furnova-reset-btn"
              onClick={() => history.push("/products")}
            >
              Back to Collection
            </Button>
          </div>
        </Container>
      </div>
    );
  }

  const images = chosenProduct.productImages?.length
    ? chosenProduct.productImages
    : [];
  const maxStock =
    typeof chosenProduct.productLeftCount === "number" &&
    chosenProduct.productLeftCount > 0
      ? chosenProduct.productLeftCount
      : 99;
  const isOutOfStock = chosenProduct.productLeftCount === 0;

  return (
    <div className="chosen-product">
      <Container maxWidth="lg">
        {/* TOP BREADCRUMB / BACK ACTION */}
        <div className="chosen-topbar">
          <button
            type="button"
            className="chosen-back-btn"
            onClick={() => history.push("/products")}
          >
            <ArrowBackIcon sx={{ fontSize: 17 }} />
            <span>Back to FURNOVA Collection</span>
          </button>

          <span className="chosen-breadcrumb-trail">
            Collection / {chosenProduct.productCollection} /{" "}
            <strong>{chosenProduct.productName}</strong>
          </span>
        </div>

        {/* MAIN 2-COLUMN SPECIFICATION LAYOUT */}
        <div className="chosen-product-grid">
          {/* LEFT: GALLERY */}
          <div className="chosen-gallery-panel">
            <div className="chosen-main-stage">
              {chosenProduct.productSize && (
                <span className="furnova-size-badge">
                  {chosenProduct.productSize}
                </span>
              )}

              <Swiper
                loop={images.length > 1}
                spaceBetween={12}
                navigation={images.length > 1}
                thumbs={{
                  swiper:
                    thumbsSwiper && !thumbsSwiper.destroyed
                      ? thumbsSwiper
                      : null,
                }}
                modules={[FreeMode, Navigation, Thumbs]}
                className="chosen-main-swiper"
              >
                {images.length > 0 ? (
                  images.map((img: string, index: number) => (
                    <SwiperSlide key={index}>
                      <img
                        className="chosen-stage-img"
                        src={`${serverApi}/${img}`}
                        alt={`${chosenProduct.productName} view ${index + 1}`}
                      />
                    </SwiperSlide>
                  ))
                ) : (
                  <SwiperSlide>
                    <img
                      className="chosen-stage-img"
                      src="/img/default.jpeg"
                      alt={chosenProduct.productName}
                    />
                  </SwiperSlide>
                )}
              </Swiper>
            </div>

            {images.length > 1 && (
              <Swiper
                onSwiper={setThumbsSwiper}
                spaceBetween={12}
                slidesPerView={Math.min(4, images.length)}
                freeMode={true}
                watchSlidesProgress={true}
                modules={[FreeMode, Navigation, Thumbs]}
                className="chosen-thumbs-swiper"
              >
                {images.map((img: string, index: number) => (
                  <SwiperSlide key={index} className="chosen-thumb-slide">
                    <img
                      src={`${serverApi}/${img}`}
                      alt={`Thumbnail ${index + 1}`}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            )}
          </div>

          {/* RIGHT: SPECIFICATION & PURCHASE PANEL */}
          <div className="chosen-spec-panel">
            <div className="chosen-spec-header">
              <div className="chosen-collection-pill">
                {chosenProduct.productCollection} COLLECTION
              </div>
              <div className="chosen-views-pill" title="Showroom views">
                <RemoveRedEyeOutlinedIcon sx={{ fontSize: 16 }} />
                <span>{chosenProduct.productViews ?? 0} views</span>
              </div>
            </div>

            <h1 className="chosen-product-title">
              {chosenProduct.productName}
            </h1>

            <div className="chosen-rating-row">
              <Rating
                name="piece-rating"
                value={4.5}
                precision={0.5}
                readOnly
                size="small"
              />
              <span className="chosen-atelier-label">
                Curated by {restaurant?.name || "FURNOVA Flagship Atelier"}
              </span>
            </div>

            <div className="chosen-price-band">
              <span className="chosen-price-value">
                ${chosenProduct.productPrice.toLocaleString()}
              </span>
              <span
                className={`chosen-stock-badge ${
                  isOutOfStock ? "out-of-stock" : "in-stock"
                }`}
              >
                <CheckCircleOutlineIcon sx={{ fontSize: 15 }} />
                {isOutOfStock
                  ? "Currently Out of Stock"
                  : typeof chosenProduct.productLeftCount === "number"
                    ? `In Stock (${chosenProduct.productLeftCount} available)`
                    : "Ready to Order"}
              </span>
            </div>

            <p className="chosen-description">
              {chosenProduct.productDesc
                ? chosenProduct.productDesc
                : "Handcrafted solid hardwood frame finished with natural matte oil and stain-resistant woven upholstery, proportioned for contemporary residential living."}
            </p>

            {/* SPECIFICATION METADATA GRID */}
            <div className="chosen-meta-grid">
              <div className="chosen-meta-item">
                <span>CATEGORY</span>
                <strong>{chosenProduct.productCollection}</strong>
              </div>
              <div className="chosen-meta-item">
                <span>SCALE / SIZE</span>
                <strong>{chosenProduct.productSize}</strong>
              </div>
              {typeof chosenProduct.productVolume === "number" &&
                chosenProduct.productVolume > 0 && (
                  <div className="chosen-meta-item">
                    <span>VOLUME / SPEC</span>
                    <strong>{chosenProduct.productVolume}</strong>
                  </div>
                )}
              <div className="chosen-meta-item">
                <span>SHOWROOM</span>
                <strong>{restaurant?.name || "FURNOVA Flagship"}</strong>
              </div>
            </div>

            {/* QUANTITY + ADD TO BASKET */}
            <div className="chosen-purchase-row">
              <div
                className="chosen-qty-stepper"
                role="group"
                aria-label="Select quantity"
              >
                <button
                  type="button"
                  disabled={quantity <= 1 || isOutOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <RemoveIcon sx={{ fontSize: 16 }} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  disabled={quantity >= maxStock || isOutOfStock}
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  aria-label="Increase quantity"
                >
                  <AddIcon sx={{ fontSize: 16 }} />
                </button>
              </div>

              <Button
                variant="contained"
                disabled={isOutOfStock}
                className="chosen-add-btn"
                startIcon={<ShoppingBagOutlinedIcon />}
                onClick={handleAddToBasket}
              >
                {isOutOfStock ? "Sold Out" : "Add to Basket"}
              </Button>
            </div>

            {/* CONCIERGE GUARANTEES */}
            <Box className="chosen-assurances">
              <div className="assurance-item">
                <LocalShippingOutlinedIcon sx={{ fontSize: 18 }} />
                <span>White-glove room-of-choice delivery available</span>
              </div>
              <div className="assurance-item">
                <VerifiedUserOutlinedIcon sx={{ fontSize: 18 }} />
                <span>5-year structural hardwood &amp; joinery warranty</span>
              </div>
            </Box>
          </div>
        </div>
      </Container>
    </div>
  );
}
