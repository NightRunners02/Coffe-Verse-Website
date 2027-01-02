import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../../context/AppContext";
import { BlogForm } from "./components/BlogForm";

export const AdminBlogCreatePage: React.FC = () => {
  const { user, addBlogPost, addNotification } = useApp();
  const navigate = useNavigate();

  return (
    <BlogForm
      heading="Tulis Artikel Baru"
      submitLabel="Publikasikan Artikel"
      authorDefault={user?.name || "Tim Coffee Verse"}
      onSubmit={(post) => {
        addBlogPost(post);
        addNotification({
          title: "Artikel Tersimpan",
          message: `"${post.title}" berhasil dibuat.`,
          type: "success",
        });
        navigate("/admin/cms-blog");
      }}
    />
  );
};
