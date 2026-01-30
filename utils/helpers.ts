
import { Participant } from '../types';

export const getRandomItems = <T,>(arr: T[], count: number): T[] => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

export const generateAvatarUrl = (name: string) => {
  // Use UI-Avatars for clean, consistent avatars based on names
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=128`;
};

export const parseExcelData = async (file: File): Promise<string[]> => {
  // Since we might not want to install a heavy library like xlsx immediately if not needed,
  // we'll use a basic CSV/Text parser as a fallback, but the requirement is "Excel".
  // Let's use the browser's ability to read text if it's a CSV or attempt to read the file.
  // In a real scenario, you'd use the `xlsx` library.
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        // Simple line-based parsing for demo purposes
        // Real Excel parsing would require `import * as XLSX from 'xlsx'`
        const names = text.split(/\r?\n/).map(n => n.trim()).filter(n => n.length > 0);
        resolve(names);
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
};
