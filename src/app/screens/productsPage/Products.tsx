import React, { ChangeEvent, useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress, Container } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import NorthIcon from "@mui/icons-material/North";
import SouthIcon from "@mui/icons-material/South";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import { Dispatch } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { Product, ProductInquiry } from "../../../lib/types/product";
import { setProducts } from "./slice";
import { createSelector } from "reselect";
import { retrieveProducts } from "./selector";
import ProductService from "../../services/ProductService";
import { ProductCollection } from "../../../lib/enums/product.enum";
import { serverApi } from "../../../lib/config";
import { useHistory } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import { sweetTopSmallSuccessAlert } from "../../../lib/sweetAlert";

const actionDispatch = (dispatch: Dispatch) => ({
  setProducts: (data: Product[]) => dispatch(setProducts(data)),
});

const productsRetriever = createSelector(retrieveProducts, (products) => ({
  products,
}));

interface ProductsProps {
  onAdd: (item: CartItem) => void;
}

interface CategoryItem {
  label: string;
  value: ProductCollection;
}

const COLLECTION_RECORD = ProductCollection as Record<
  string,
  ProductCollection
>;

const CATEGORY_ITEMS: CategoryItem[] = [
  { label: "SOFAS", value: ProductCollection.SOFA },
  { label: "CHAIRS", value: ProductCollection.CHAIR },
  { label: "TABLES", value: ProductCollection.TABLE },
  { label: "LIGHTING", value: ProductCollection.LIGHTING },
  ...(COLLECTION_RECORD.WARDROBE
    ? [{ label: "WARDROBES", value: COLLECTION_RECORD.WARDROBE }]
    : []),
  { label: "OTHERS", value: ProductCollection.OTHER },
];

export default function Products({ onAdd }: ProductsProps) {
  const { setProducts } = actionDispatch(useDispatch());
  const { products } = useSelector(productsRetriever);
  const history = useHistory();

  const [productSearch, setProductSearch] = useState<ProductInquiry>({
    page: 1,
    limit: 9,
    order: "createdAt",
    productCollection: ProductCollection.SOFA,
    search: "",
  });
  const [searchText, setSearchText] = useState<string>("");
  const [priceAsc, setPriceAsc] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setErrorMsg(null);

    const productService = new ProductService();
    productService
      .getProducts(productSearch)
      .then((data) => {
        if (!isMounted) return;
        setProducts(data || []);
      })
      .catch((err) => {
        console.error(err);
        if (!isMounted) return;
        setErrorMsg("Unable to load collection pieces right now.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [productSearch]);

  // Reset search automatically when input is cleared
  useEffect(() => {
    if (searchText === "" && productSearch.search !== "") {
      setProductSearch((prev) => ({ ...prev, page: 1, search: "" }));
    }
  }, [searchText, productSearch.search]);

  const displayedProducts = useMemo(() => {
    const list = [...(products || [])];
    if (productSearch.order === "productPrice") {
      list.sort((a, b) =>
        priceAsc
          ? a.productPrice - b.productPrice
          : b.productPrice - a.productPrice,
      );
    }
    return list;
  }, [products, productSearch.order, priceAsc]);

  const searchCollectionHandler = (collection: ProductCollection) => {
    setProductSearch((prev) => ({
      ...prev,
      page: 1,
      productCollection: collection,
    }));
  };

  const searchOrderHandler = (order: string) => {
    if (order === "productPrice" && productSearch.order === "productPrice") {
      setPriceAsc((prev) => !prev);
      return;
    }
    if (order === "productPrice") {
      setPriceAsc(true);
    }
    setProductSearch((prev) => ({
      ...prev,
      page: 1,
      order,
    }));
  };

  const searchProductHandler = () => {
    setProductSearch((prev) => ({
      ...prev,
      page: 1,
      search: searchText.trim(),
    }));
  };

  const paginationHandler = (_e: ChangeEvent<unknown>, value: number) => {
    setProductSearch((prev) => ({ ...prev, page: value }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chooseFurnitureHandler = (id: string) => {
    history.push(`/products/${id}`);
  };

  const handleQuickAdd = (
    e: React.MouseEvent<HTMLButtonElement>,
    product: Product,
  ) => {
    e.stopPropagation();
    onAdd({
      _id: product._id,
      quantity: 1,
      name: product.productName,
      price: product.productPrice,
      image: product.productImages?.[0] || "",
    });
    sweetTopSmallSuccessAlert("Added to basket", 600).then();
  };

  const hasNextPage = (products?.length || 0) >= productSearch.limit;
  const totalPages = hasNextPage
    ? productSearch.page + 1
    : Math.max(1, productSearch.page);

  return (
    <div className="products">
      <Container maxWidth="lg">
        {/* A. PAGE HEADER */}
        <header className="furnova-products-header">
          <h1 className="furnova-collection-title">FURNOVA Collection</h1>

          <div className="furnova-search-bar">
            <input
              type="search"
              className="furnova-search-input"
              name="productSearch"
              placeholder="Search furniture..."
              aria-label="Search furniture"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") searchProductHandler();
              }}
            />
            <Button
              variant="contained"
              className="furnova-search-btn"
              endIcon={<SearchIcon sx={{ fontSize: 18 }} />}
              onClick={searchProductHandler}
            >
              SEARCH
            </Button>
          </div>
        </header>

        {/* B. SORTING CONTROLS */}
        <div className="furnova-products-toolbar">
          <div
            className="furnova-sort-group"
            role="group"
            aria-label="Sort products"
          >
            <button
              type="button"
              className={`furnova-sort-btn ${
                productSearch.order === "createdAt" ? "active" : ""
              }`}
              onClick={() => searchOrderHandler("createdAt")}
            >
              NEWEST
            </button>

            <button
              type="button"
              className={`furnova-sort-btn ${
                productSearch.order === "productPrice" ? "active" : ""
              }`}
              onClick={() => searchOrderHandler("productPrice")}
            >
              <span>PRICE</span>
              {productSearch.order === "productPrice" &&
                (priceAsc ? (
                  <NorthIcon sx={{ fontSize: 14 }} />
                ) : (
                  <SouthIcon sx={{ fontSize: 14 }} />
                ))}
            </button>

            <button
              type="button"
              className={`furnova-sort-btn ${
                productSearch.order === "productViews" ? "active" : ""
              }`}
              onClick={() => searchOrderHandler("productViews")}
            >
              POPULAR
            </button>
          </div>
        </div>

        {/* C & D. SIDEBAR + PRODUCTS GRID */}
        <div className="furnova-products-body">
          {/* C. PRODUCT CATEGORIES SIDEBAR */}
          <aside
            className="furnova-category-sidebar"
            aria-label="Furniture categories"
          >
            {CATEGORY_ITEMS.map((cat) => {
              const isSelected = productSearch.productCollection === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  className={`furnova-category-tab ${
                    isSelected ? "active" : ""
                  }`}
                  onClick={() => searchCollectionHandler(cat.value)}
                >
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </aside>

          {/* D. PRODUCTS GRID */}
          <section className="furnova-grid-area">
            {loading ? (
              <div className="furnova-state-box">
                <CircularProgress size={32} sx={{ color: "#CC7055" }} />
                <p>Curating pieces...</p>
              </div>
            ) : errorMsg ? (
              <div className="furnova-state-box">
                <p>{errorMsg}</p>
                <Button
                  variant="outlined"
                  className="furnova-reset-btn"
                  onClick={() => setProductSearch({ ...productSearch })}
                >
                  Retry
                </Button>
              </div>
            ) : displayedProducts.length > 0 ? (
              <div className="furnova-products-grid">
                {displayedProducts.map((product: Product) => {
                  const imagePath = product.productImages?.[0]
                    ? `${serverApi}/${product.productImages[0]}`
                    : "/img/default.jpeg";

                  return (
                    <article
                      key={product._id}
                      className="furnova-product-card"
                      onClick={() => chooseFurnitureHandler(product._id)}
                    >
                      <div className="furnova-card-media">
                        {product.productSize && (
                          <span className="furnova-size-badge">
                            {product.productSize}
                          </span>
                        )}

                        <button
                          type="button"
                          className="furnova-quick-cart-btn"
                          title="Add to basket"
                          aria-label={`Add ${product.productName} to basket`}
                          onClick={(e) => handleQuickAdd(e, product)}
                        >
                          <ShoppingBagOutlinedIcon sx={{ fontSize: 17 }} />
                        </button>

                        <img
                          src={imagePath}
                          alt={product.productName}
                          className="furnova-card-img"
                          loading="lazy"
                        />
                      </div>

                      <div className="furnova-card-info">
                        <h2 className="furnova-card-title">
                          {product.productName}
                        </h2>
                        <span className="furnova-card-price">
                          ${product.productPrice.toLocaleString()}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="furnova-state-box">
                <h3>No Pieces Found</h3>
                <p>
                  No furniture matched your current filter or search criteria.
                </p>
                {(productSearch.search ||
                  productSearch.productCollection !==
                    ProductCollection.SOFA) && (
                  <Button
                    variant="outlined"
                    className="furnova-reset-btn"
                    onClick={() => {
                      setSearchText("");
                      setProductSearch({
                        page: 1,
                        limit: 9,
                        order: "createdAt",
                        productCollection: ProductCollection.SOFA,
                        search: "",
                      });
                    }}
                  >
                    Reset Filters
                  </Button>
                )}
              </div>
            )}

            {/* E. PAGINATION */}
            {!loading && displayedProducts.length > 0 && (
              <div className="furnova-pagination-wrap">
                <Pagination
                  count={totalPages}
                  page={productSearch.page}
                  onChange={paginationHandler}
                  className="furnova-pagination"
                  renderItem={(item) => (
                    <PaginationItem
                      components={{
                        previous: ArrowBackIcon,
                        next: ArrowForwardIcon,
                      }}
                      {...item}
                    />
                  )}
                />
              </div>
            )}
          </section>
        </div>
      </Container>

      {/* PRESERVED PARTNER ATELIERS & SHOWROOM LOCATION */}
      <div className="brands-logo">
        <Container className="family-brands">
          <Box className="category-title">Partner Ateliers &amp; Studios</Box>
          <div className="brand-list">
            <Box className="review-box">
              <img
                src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80"
                alt="Nordic Form"
              />
            </Box>
            <Box className="review-box">
              <img
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80"
                alt="Atelier Kyoto"
              />
            </Box>
            <Box className="review-box">
              <img
                src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80"
                alt="Casa Milano"
              />
            </Box>
            <Box className="review-box">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=80"
                alt="Studio Oslo"
              />
            </Box>
          </div>
        </Container>
      </div>

      <div className="address">
        <Container>
          <div className="address-area">
            <Box className="title">Flagship Showroom Location</Box>
            <iframe
              title="FURNOVA Seoul Flagship"
              style={{ marginTop: "40px", border: 0, borderRadius: "16px" }}
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3163.896245324234!2d126.993645!3d37.534532!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x357ca24903152c3f%3A0x60260d1f3a6d5d62!2sItaewon-ro%2C%20Yongsan-gu%2C%20Seoul!5e0!3m2!1sen!2skr!4v1757106097524!5m2!1sen!2skr"
              width="100%"
              height="440"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Container>
      </div>
    </div>
  );
}
