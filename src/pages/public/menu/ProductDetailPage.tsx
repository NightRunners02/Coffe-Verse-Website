import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useApp } from "../../../context/AppContext";
import { findProductBySlugOrId } from "../../../services/products/productService";
import { ProductDetailView } from "../../../features/menu/ProductDetailView";
import { NotFoundPage } from "../not-found/NotFoundPage";

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, setSelectedProductId } = useApp();

  const product = findProductBySlugOrId(products, slug);

  useEffect(() => {
    if (product?.id) {
      setSelectedProductId(product.id);
    }
  }, [product?.id, setSelectedProductId]);

  if (!product) {
    return (
      <NotFoundPage
        title="Produk Tidak Ditemukan"
        description={`Kami tidak menemukan produk kopi dengan alamat "${slug || ""}". Silakan jelajahi katalog menu kami.`}
        backTo="/menu"
        backLabel="Kembali ke Menu"
      />
    );
  }

  return <ProductDetailView productOverride={product} />;
};
