import { pool } from "./pool.js";

const users = [
  { name: "Rahul Sharma", englishLevel: "Intermediate", learningGoal: "IELTS", nativeLanguage: "Hindi", country: "India", preferredTime: "Evening", bio: "Preparing for IELTS, aiming for band 7.5. Love talking about cricket and travel." },
  { name: "Camila Souza", englishLevel: "Intermediate", learningGoal: "Business English", nativeLanguage: "Portuguese", country: "Brazil", preferredTime: "Morning", bio: "Marketing manager brushing up on client calls and presentations." },
  { name: "Haruto Sato", englishLevel: "Beginner", learningGoal: "Daily Communication", nativeLanguage: "Japanese", country: "Japan", preferredTime: "Night", bio: "New to speaking practice, mostly studied grammar so far. Be patient with me." },
  { name: "Lena Fischer", englishLevel: "Advanced", learningGoal: "Job Interview", nativeLanguage: "German", country: "Germany", preferredTime: "Evening", bio: "Switching careers into product design, practicing interview storytelling." },
  { name: "Mai Nguyen", englishLevel: "Intermediate", learningGoal: "IELTS", nativeLanguage: "Vietnamese", country: "Vietnam", preferredTime: "Evening", bio: "Second attempt at IELTS. Weak on speaking fluency under time pressure." },
  { name: "Diego Ramirez", englishLevel: "Advanced", learningGoal: "Business English", nativeLanguage: "Spanish", country: "Mexico", preferredTime: "Afternoon", bio: "Runs a small export business, wants sharper negotiation vocabulary." },
  { name: "Elif Yildiz", englishLevel: "Beginner", learningGoal: "Daily Communication", nativeLanguage: "Turkish", country: "Turkey", preferredTime: "Morning", bio: "Just moved abroad, practicing everyday conversations for daily life." },
  { name: "Ji-woo Kim", englishLevel: "Intermediate", learningGoal: "TOEFL", nativeLanguage: "Korean", country: "South Korea", preferredTime: "Night", bio: "Applying to grad school, need consistent speaking practice for TOEFL." },
  { name: "Amara Okafor", englishLevel: "Advanced", learningGoal: "Job Interview", nativeLanguage: "Igbo", country: "Nigeria", preferredTime: "Afternoon", bio: "Interviewing for senior roles abroad, want to sound sharper under pressure." },
  { name: "Priya Deshmukh", englishLevel: "Intermediate", learningGoal: "IELTS", nativeLanguage: "Marathi", country: "India", preferredTime: "Evening", bio: "IELTS academic module, focused on speaking part 2 and 3." },
];

async function seed() {
  await pool.query("TRUNCATE connections, users RESTART IDENTITY CASCADE");

  const ids: string[] = [];
  for (const u of users) {
    const result = await pool.query(
      `INSERT INTO users (name, english_level, learning_goal, native_language, country, preferred_time, bio)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [u.name, u.englishLevel, u.learningGoal, u.nativeLanguage, u.country, u.preferredTime, u.bio]
    );
    ids.push(result.rows[0].id);
  }

  console.log(`Seeded ${ids.length} users.`);
  console.log("First seeded user id (use as demo current user):", ids[0]);

  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
