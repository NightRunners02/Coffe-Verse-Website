import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../../context/AppContext";
import { ProductForm } from "./components/ProductForm";

export const ProductCreatePage: React.FC = () => {
  const { addProduct, addNotification } = useApp();
  const navigate = useNavigate();

  return (
    <ProductForm
      heading="Tambah Produk Baru"
      submitLabel="Simpan Produk"
      onSubmit={(product) => {
        addProduct(product);
        addNotification({
          title: "Produk Ditambahkan",
          message: `"${product.name}" berhasil disimpan ke katalog.`,
          type: "success",
        });
        navigate("/admin/products");
      }}
    />
  );
};
