// src/services/inventoryService.js
import { inventoryList } from '../data/inventoryData';

export const getInventoryData = async () => {
  // Simulate API delay (600ms)
  await new Promise((resolve) => setTimeout(resolve, 600));
  return inventoryList;
};