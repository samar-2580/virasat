// src/data/dashboardData.js

export const dashboardStats = [
  { id: 1, title: "Total Revenue", value: "₹4,25,000", trend: "+12.5%", isPositive: true },
  { id: 2, title: "Monthly Orders", value: "142", trend: "+8.2%", isPositive: true },
  { id: 3, title: "Active Customers", value: "89", trend: "-2.4%", isPositive: false },
  { id: 4, title: "Business Health", value: "92/100", trend: "Optimal", isPositive: true },
];

export const chartData = [
  { name: "Jan", revenue: 240000, orders: 85 },
  { name: "Feb", revenue: 280000, orders: 92 },
  { name: "Mar", revenue: 310000, orders: 110 },
  { name: "Apr", revenue: 290000, orders: 105 },
  { name: "May", revenue: 380000, orders: 125 },
  { name: "Jun", revenue: 425000, orders: 142 },
];

export const aiSummaryData = {
  text: "Revenue is up 12.5% this month, primarily driven by bulk orders from Sharma Hardware. Inventory for 1.5sqmm copper wire is critically low and requires immediate restocking to fulfill pending orders for Gupta Traders.",
  date: "Generated 2 hours ago"
};

export const alertsData = [
  { id: 1, type: "warning", message: "Low Stock: 1.5sqmm Copper Wire (Only 2 coils left)" },
  { id: 2, type: "danger", message: "Pending Payment: ₹45,000 from Aman Electricals (Overdue by 15 days)" },
];

export const recentOrdersData = [
  { id: "ORD-089", customer: "Sharma Hardware", amount: "₹1,12,000", status: "Delivered", date: "Today" },
  { id: "ORD-090", customer: "Ramesh Furniture", amount: "₹45,500", status: "Processing", date: "Today" },
  { id: "ORD-091", customer: "Gupta Traders", amount: "₹28,000", status: "Pending", date: "Yesterday" },
];