import { pool } from "./pool.js";

const users = [
  { id: "11111111-1111-4111-8111-111111111111", name: "Rahul Sharma", username: "@rahul_1937", englishLevel: "Intermediate", learningGoal: "IELTS", nativeLanguage: "Hindi", country: "India", preferredTime: "Evening", bio: "Preparing for IELTS, aiming for band 7.5. Love talking about cricket and travel." },
  { id: "22222222-2222-4222-8222-222222222222", name: "Camila Souza", username: "@camila_2048", englishLevel: "Intermediate", learningGoal: "Business English", nativeLanguage: "Portuguese", country: "Brazil", preferredTime: "Morning", bio: "Marketing manager brushing up on client calls and presentations." },
  { id: "33333333-3333-4333-8333-333333333333", name: "Haruto Sato", username: "@haruto_3049", englishLevel: "Beginner", learningGoal: "Daily Communication", nativeLanguage: "Japanese", country: "Japan", preferredTime: "Night", bio: "New to speaking practice, mostly studied grammar so far. Be patient with me." },
  { id: "44444444-4444-4444-8444-444444444444", name: "Lena Fischer", username: "@lena_4050", englishLevel: "Advanced", learningGoal: "Job Interview", nativeLanguage: "German", country: "Germany", preferredTime: "Evening", bio: "Switching careers into product design, practicing interview storytelling." },
  { id: "55555555-5555-4555-8555-555555555555", name: "Mai Nguyen", username: "@mai_5051", englishLevel: "Intermediate", learningGoal: "IELTS", nativeLanguage: "Vietnamese", country: "Vietnam", preferredTime: "Evening", bio: "Second attempt at IELTS. Weak on speaking fluency under time pressure." },
  { id: "66666666-6666-4666-8666-666666666666", name: "Diego Ramirez", username: "@diego_6052", englishLevel: "Advanced", learningGoal: "Business English", nativeLanguage: "Spanish", country: "Mexico", preferredTime: "Afternoon", bio: "Runs a small export business, wants sharper negotiation vocabulary." },
  { id: "77777777-7777-4777-8777-777777777777", name: "Elif Yildiz", username: "@elif_7053", englishLevel: "Beginner", learningGoal: "Daily Communication", nativeLanguage: "Turkish", country: "Turkey", preferredTime: "Morning", bio: "Just moved abroad, practicing everyday conversations for daily life." },
  { id: "88888888-8888-4888-8888-888888888888", name: "Ji-woo Kim", username: "@jiwoo_8054", englishLevel: "Intermediate", learningGoal: "TOEFL", nativeLanguage: "Korean", country: "South Korea", preferredTime: "Night", bio: "Applying to grad school, need consistent speaking practice for TOEFL." },
  { id: "99999999-9999-4999-8999-999999999999", name: "Amara Okafor", username: "@amara_9055", englishLevel: "Advanced", learningGoal: "Job Interview", nativeLanguage: "Igbo", country: "Nigeria", preferredTime: "Afternoon", bio: "Interviewing for senior roles abroad, want to sound sharper under pressure." },
  { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", name: "Priya Deshmukh", username: "@priya_1056", englishLevel: "Intermediate", learningGoal: "IELTS", nativeLanguage: "Marathi", country: "India", preferredTime: "Evening", bio: "IELTS academic module, focused on speaking part 2 and 3." },
];

async function seed() {
  const seedEnvironment = process.env.FLUENTFEED_SEED_ENV;
  if (seedEnvironment !== "development" && seedEnvironment !== "test") {
    throw new Error(
      "Refusing to reset users. Set FLUENTFEED_SEED_ENV=development or test for a non-production database."
    );
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("TRUNCATE connections, users RESTART IDENTITY CASCADE");

    for (const user of users) {
      await client.query(
        `INSERT INTO users (id, name, username, english_level, learning_goal, native_language, country, preferred_time, bio)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [user.id, user.name, user.username, user.englishLevel, user.learningGoal, user.nativeLanguage, user.country, user.preferredTime, user.bio]
      );
    }

    await client.query("COMMIT");
    console.log(`Seeded ${users.length} users for ${seedEnvironment}.`);
    console.log("First seeded user id (use as demo current user):", users[0].id);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
