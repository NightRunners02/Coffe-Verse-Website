import type { BlogPost } from "../../types";
import {
  saveBlogToFirestore,
  deleteFirestoreDoc,
} from "../firestoreService";

export { saveBlogToFirestore, deleteFirestoreDoc };

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function findBlogBySlugOrId(
  blogs: BlogPost[],
  slugOrId: string | undefined
): BlogPost | undefined {
  if (!slugOrId) return undefined;
  const decoded = decodeURIComponent(slugOrId).trim().toLowerCase();
  return blogs.find(
    (b) =>
      b.slug?.toLowerCase() === decoded ||
      b.id.toLowerCase() === decoded
  );
}

export async function deleteBlogFromFirestore(blogId: string): Promise<void> {
  await deleteFirestoreDoc("blogs", blogId);
}
