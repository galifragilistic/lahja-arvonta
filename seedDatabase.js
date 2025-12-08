/**
 * Script to seed Firestore with historical lottery results
 * Run this once after setting up Firebase: node --env-file=.env seedDatabase.js
 */

import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc } from "firebase/firestore";
import { historicalResults } from "./src/data/historicalResults.js";

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function seedDatabase() {
  console.log("Starting database seeding...");

  try {
    for (const result of historicalResults) {
      const docRef = doc(db, "lotteryResults", result.year.toString());

      await setDoc(docRef, {
        year: result.year,
        assignments: result.assignments,
        timestamp: new Date(),
        createdBy: "seed",
      });

      console.log(`✓ Seeded year ${result.year}`);
    }

    console.log("\n✨ Database seeding completed successfully!");
    console.log(`Total years seeded: ${historicalResults.length}`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
