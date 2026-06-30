// src/services/ordersService.js
import { ordersList } from '../data/ordersData';

export const getOrdersData = async () => {
  // Simulate a realistic API network delay (600ms)
  await new Promise((resolve) => setTimeout(resolve, 600));
  return ordersList;
};