// src/services/customersService.js
import { customersList } from '../data/customersData';

export const getCustomersData = async () => {
  // Simulate a realistic API network delay (600ms)
  await new Promise((resolve) => setTimeout(resolve, 600));
  return customersList;
};