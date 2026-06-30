// src/services/nomineeService.js
import { nomineeTasks, handoverGuide } from '../data/nomineeData';

export const getNomineeData = async () => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return { tasks: nomineeTasks, guide: handoverGuide };
};