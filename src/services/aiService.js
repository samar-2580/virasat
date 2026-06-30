// src/services/aiService.js
import { memoryHistory } from '../data/aiMemoryData';

export const getMemories = async () => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return memoryHistory;
};

export const processVoiceMemory = async (transcript) => {
  // Simulate a longer delay for "AI extracting data"
  await new Promise((resolve) => setTimeout(resolve, 1500));
  
  return {
    id: `MEM-00${Math.floor(Math.random() * 100) + 3}`,
    date: "Just now",
    transcript: transcript,
    extractedData: [
      { label: "Action", value: "Data Logged" },
      { label: "Status", value: "Pending Review" },
      { label: "Length", value: `${transcript.split(' ').length} words` }
    ]
  };
};