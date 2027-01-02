import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "../../../context/AppContext";
import { findProductBySlugOrId } from "../../../services/products/productService";
import { NotFoundPage } from "../../public/not-found/NotFoundPage";
import { ProductForm } from "./components/ProductForm";

export const ProductEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, updateProduct, addNotification } = useApp();
  const navigate = useNavigate();

  const existing = findProductBySlugOrId(products, id);

  if (!existing) {
    return (
      <NotFoundPage
        title="Produk Tidak Ditemukan"
        description={`Produk dengan ID "${id || ""}" tidak tersedia di katalog.`}
        backTo="/admin/products"
        backLabel="Kembali ke Katalog"
      />
    );
  }

  return (
    <ProductForm
      initialData={existing}
      heading={`Edit Produk: ${existing.name}`}
      submitLabel="Perbarui Produk"
      onSubmit={(updated) => {
        updateProduct(existing.id, updated);
        addNotification({
          title: "Produk Diperbarui",
          message: `Perubahan pada "${updated.name}" berhasil disimpan.`,
          type: "success",
        });
        navigate("/admin/products");
      }}
    />
  );
};
