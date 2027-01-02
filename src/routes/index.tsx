import React, { useEffect, useRef } from "react";
import { BrowserRouter, Routes, useLocation, useNavigate } from "react-router-dom";
import { useApp, ViewTab } from "../context/AppContext";
import { VIEW_TO_PATH, resolveViewFromPath } from "./routeConfig";
import { publicRoutes } from "./publicRoutes";
import { customerRoutes } from "./customerRoutes";
import { adminRoutes } from "./adminRoutes";

export { VIEW_TO_PATH, resolveViewFromPath } from "./routeConfig";
export type { AppRouteView } from "./routeConfig";

const RouterBridge: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { setCurrentView, products, selectedProductId } = useApp();
  const productsRef = useRef(products);
  const selectedProductIdRef = useRef(selectedProductId);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  useEffect(() => {
    selectedProductIdRef.current = selectedProductId;
  }, [selectedProductId]);

  // Sync URL -> AppContext currentView & scroll top
  useEffect(() => {
    const resolved = resolveViewFromPath(location.pathname);
    if (resolved) {
      setCurrentView(resolved, true);
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname, setCurrentView]);

  // Listen to programmatic setCurrentView calls from legacy components
  useEffect(() => {
    const handleNavigate = (event: Event) => {
      const custom = event as CustomEvent<{ view: ViewTab }>;
      const view = custom.detail?.view;
      if (!view) return;

      if (view === "product-detail") {
        const prod = productsRef.current.find((p) => p.id === selectedProductIdRef.current);
        const target = prod ? `/menu/${prod.slug || prod.id}` : "/menu";
        navigate(target);
        return;
      }

      const targetPath = VIEW_TO_PATH[view] || "/";
      navigate(targetPath);
    };

    window.addEventListener("coffeeverse:navigate", handleNavigate);
    return () => window.removeEventListener("coffeeverse:navigate", handleNavigate);
  }, [navigate]);

  return null;
};

export const AppRouter: React.FC = () => (
  <BrowserRouter>
    <RouterBridge />
    <Routes>
      {customerRoutes}
      {adminRoutes}
      {publicRoutes}
    </Routes>
  </BrowserRouter>
);
