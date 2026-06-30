// src/services/emergencyService.js

export const activateEmergencyMode = async () => {
  // Simulate secure handshake with the server
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return { success: true, timestamp: new Date().toISOString() };
};