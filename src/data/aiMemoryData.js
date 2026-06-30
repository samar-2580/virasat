// src/data/aiMemoryData.js

export const memoryHistory = [
  { 
    id: "MEM-001", 
    date: "2 hours ago", 
    transcript: "Sharma Hardware paid 15000 rupees cash advance for the new order.", 
    extractedData: [
      { label: "Entity", value: "Sharma Hardware" },
      { label: "Action", value: "Payment Received" },
      { label: "Amount", value: "₹15,000" },
      { label: "Method", value: "Cash" }
    ]
  },
  { 
    id: "MEM-002", 
    date: "Yesterday", 
    transcript: "Remind me to call the supplier on Monday, we are completely out of 9W LED bulbs.", 
    extractedData: [
      { label: "Entity", value: "Supplier" },
      { label: "Action", value: "Restock Inventory" },
      { label: "Item", value: "9W LED Bulbs" },
      { label: "Status", value: "Critical" }
    ]
  }
];