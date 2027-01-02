import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "../../../context/AppContext";
import { findBlogBySlugOrId } from "../../../services/blog/blogService";
import { NotFoundPage } from "../../public/not-found/NotFoundPage";
import { BlogForm } from "./components/BlogForm";

export const AdminBlogEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, cmsBlogs, updateBlogPost, addNotification } = useApp();
  const navigate = useNavigate();

  const existing = findBlogBySlugOrId(cmsBlogs, id);

  if (!existing) {
    return (
      <NotFoundPage
        title="Artikel Tidak Ditemukan"
        description={`Artikel dengan ID "${id || ""}" tidak ditemukan di CMS.`}
        backTo="/admin/cms-blog"
        backLabel="Kembali ke CMS Blog"
      />
    );
  }

  return (
    <BlogForm
      initialData={existing}
      heading={`Edit Artikel: ${existing.title}`}
      submitLabel="Simpan Perubahan"
      authorDefault={user?.name || "Tim Coffee Verse"}
      onSubmit={(updated) => {
        updateBlogPost(existing.id, updated);
        addNotification({
          title: "Artikel Diperbarui",
          message: `Perubahan pada "${updated.title}" berhasil disimpan.`,
          type: "success",
        });
        navigate("/admin/cms-blog");
      }}
    />
  );
};
