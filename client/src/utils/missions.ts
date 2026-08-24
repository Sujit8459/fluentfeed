export const MISSIONS: string[] = [
  "Will AI replace teachers in the future?",
  "What's a tradition from your country you'd never give up?",
  "Should social media have a minimum age limit?",
  "Describe the best meal you've ever had, in detail.",
  "Is it better to travel alone or with others?",
  "What job did you dream of as a child, and why?",
  "Should university education be free for everyone?",
  "What's a skill every adult should learn?",
  "Describe your ideal weekend from morning to night.",
  "Is remote work better than working in an office?",
  "What's a book or film that changed how you think?",
  "Should cities ban private cars from their centers?",
  "What does 'success' mean to you personally?",
  "Is it more important to be liked or respected?",
  "Describe a mistake that taught you something valuable.",
];

export function randomMission(exclude?: string): string {
  const pool = exclude ? MISSIONS.filter((m) => m !== exclude) : MISSIONS;
  return pool[Math.floor(Math.random() * pool.length)];
}
