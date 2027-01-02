import type { Product } from "../../types";
import {
  saveProductToFirestore,
  deleteFirestoreDoc,
  fetchPublicCatalogSnapshot,
  subscribePublicCatalog,
} from "../firestoreService";

export {
  saveProductToFirestore,
  deleteFirestoreDoc,
  fetchPublicCatalogSnapshot,
  subscribePublicCatalog,
};

export function findProductBySlugOrId(
  products: Product[],
  slugOrId: string | undefined
): Product | undefined {
  if (!slugOrId) return undefined;
  const decoded = decodeURIComponent(slugOrId).trim().toLowerCase();
  return products.find(
    (p) =>
      p.slug?.toLowerCase() === decoded ||
      p.id.toLowerCase() === decoded
  );
}

export function slugifyProductName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  await deleteFirestoreDoc("products", productId);
}
