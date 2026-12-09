import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./i18n/I18n.js";
import "./styles/Index.css";
import { RouterProvider } from "./router/HashRouter.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider>
      <CartProvider>
        <App />
      </CartProvider>
    </RouterProvider>
  </StrictMode>,
);
