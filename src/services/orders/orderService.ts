import type { Order } from "../../types";
import {
  saveOrderToFirestore,
  updateOrderStatusInFirestore,
  subscribeOrders,
} from "../firestoreService";

export {
  saveOrderToFirestore,
  updateOrderStatusInFirestore,
  subscribeOrders,
};

export function findOrderById(
  orders: Order[],
  orderIdOrNumber: string | undefined
): Order | undefined {
  if (!orderIdOrNumber) return undefined;
  const decoded = decodeURIComponent(orderIdOrNumber).trim().toLowerCase();
  return orders.find(
    (o) =>
      o.id.toLowerCase() === decoded ||
      o.orderNumber.toLowerCase() === decoded
  );
}
