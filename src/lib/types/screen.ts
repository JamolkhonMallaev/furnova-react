import { Customer } from "./member";
import { Order } from "./order";
import { Product } from "./product";

// REACT APP STATE
export interface AppRootState {
  homePage: HomePageState;
  productsPage: ProductsPageState;
  ordersPage: OrdersPageState;
}

// HOMEPAGE
export interface HomePageState {
  admiredFurnitures: Product[];
  newFurnitures: Product[];
  topCustomers: Customer[];
}

// PRODUCTS PAGE
export interface ProductsPageState {
  restaurant: Customer | null;
  chosenProduct: Product | null;
  products: Product[];
}

// ORDERS PAGE
export interface OrdersPageState {
  pausedOrders: Order[];
  processOrders: Order[];
  finishedOrders: Order[];
}
