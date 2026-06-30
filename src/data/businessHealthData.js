// src/data/businessHealthData.js

export const healthData = {
  currentScore: 88,
  status: "Healthy",
  lastUpdated: "Today at 09:00 AM",
  trend: [
    { month: "Jan", score: 72 },
    { month: "Feb", score: 75 },
    { month: "Mar", score: 80 },
    { month: "Apr", score: 78 },
    { month: "May", score: 85 },
    { month: "Jun", score: 88 },
  ],
  metrics: [
    { name: "Cash Flow", score: 92, status: "Excellent" },
    { name: "Inventory Turnover", score: 76, status: "Needs Attention" },
    { name: "Customer Retention", score: 89, status: "Good" },
    { name: "Debt-to-Income", score: 95, status: "Excellent" }
  ],
  recommendations: [
    {
      id: 1,
      type: "warning",
      title: "Optimize Inventory Turnover",
      description: "Your 'Hardware' category has items sitting in stock for over 90 days. Consider a bundle discount to free up working capital."
    },
    {
      id: 2,
      type: "success",
      title: "Strong Payment Collections",
      description: "Outstanding invoices have decreased by 15% this month. Keep utilizing the automated WhatsApp reminders."
    },
    {
      id: 3,
      type: "info",
      title: "Nominee Readiness",
      description: "Your nominee's access portal hasn't been updated in 6 months. Review the emergency contacts to ensure continuity."
    }
  ]
};