// src/services/healthService.js
import { healthData } from '../data/businessHealthData';

export const getHealthData = async () => {
  // Simulate API delay (600ms)
  await new Promise((resolve) => setTimeout(resolve, 600));
  return healthData;
};