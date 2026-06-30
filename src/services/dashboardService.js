// src/services/dashboardService.js
import {
  dashboardStats,
  chartData,
  aiSummaryData,
  alertsData,
  recentOrdersData
} from '../data/dashboardData';

export const getDashboardData = async () => {
  // Simulate network delay to mimic a real API call (800ms)
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Package the static data into the structure expected by the Dashboard component
  return {
    kpis: dashboardStats,
    chartData: chartData,
    aiSummary: aiSummaryData,
    alerts: alertsData,
    recentOrders: recentOrdersData
  };
};