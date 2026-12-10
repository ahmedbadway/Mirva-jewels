import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useRoute } from "./router/HashRouter.jsx";
import { productsByCode } from "./data/Catalog.js";
import { localized } from "./utils/Format.js";
import { installPressGlint } from "./utils/Press.js";
import SiteBackdrop from "./components/SiteBackdrop.jsx";
import ChainDefs from "./components/ChainDefs.jsx";
import EdgeChain from "./components/EdgeChain.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import Toast from "./components/Toast.jsx";
import HomePage from "./pages/HomePage.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import ReviewsPage from "./pages/ReviewsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  const route = useRoute();
  const { t, i18n } = useTranslation();

  // One delegated listener: the gold light that spreads from where a button is pressed
  useEffect(() => installPressGlint(), []);

  // Inner pages open at the top; Home handles its own section scrolling
  useEffect(() => {
    if (route.name !== "home") window.scrollTo(0, 0);
  }, [route.name, route.path]);

  // Page title in the active language
  useEffect(() => {
    let title = t("meta.title");
    if (route.name === "shop") title = t("meta.shopTitle");
    if (route.name === "reviews") title = t("meta.reviewsTitle");
    if (route.name === "product") {
      const p = productsByCode.get(route.code);
      if (p) title = `${localized(p.name, i18n.language)} | ${t("brand.name")}`;
    }
    document.title = title;
  }, [route, t, i18n.language]);

  let page;
  if (route.name === "home") page = <HomePage />;
  else if (route.name === "shop") page = <ShopPage />;
  else if (route.name === "product") page = <ProductPage key={route.code} code={route.code} />;
  else if (route.name === "reviews") page = <ReviewsPage />;
  else page = <NotFoundPage />;

  const home = route.name === "home";
  return (
    <>
      <SiteBackdrop />
      <ChainDefs />
      <Navbar />
      {/* Home and Shop hang on the full side chain; the other pages get a fine one at the edge */}
      {!home && route.name !== "shop" && <EdgeChain />}
      {/* inner pages read on the veil over the video from the top; Home veils everything after its hero */}
      <main id="main" tabIndex={-1} className={home ? "outline-none" : "page-veil min-h-[100lvh] outline-none"}>
        {page}
      </main>
      <Footer />
      <CartDrawer />
      <Toast />
    </>
  );
}
