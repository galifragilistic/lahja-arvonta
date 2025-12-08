const functions = require("firebase-functions");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");
const { runLottery } = require("./lotteryAlgorithm");

initializeApp();
const db = getFirestore();

/**
 * HTTP function to run lottery for a specific year
 * Can be called manually via button in the UI or via HTTP POST
 * Uses Firebase Functions v1 to work with Spark (free) plan
 */

exports.runLottery = functions
  .region("us-central1")
  .https.onRequest(async (req, res) => {
    // Enable CORS
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");

    // Handle preflight
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }

    // Only allow POST requests
    if (req.method !== "POST") {
      res.status(405).json({
        success: false,
        message: "Method not allowed. Use POST.",
      });
      return;
    }

    const year = req.body.year || new Date().getFullYear();
    console.log(`Lottery trigger for year ${year}`);

    try {
      // Check if lottery for this year already exists
      const existingDoc = await db
        .collection("lotteryResults")
        .doc(year.toString())
        .get();

      if (existingDoc.exists) {
        res.status(400).json({
          success: false,
          message: `Arvonta vuodelle ${year} on jo suoritettu`,
          year: year,
        });
        return;
      }

      // Fetch all historical results
      const historicalSnapshot = await db
        .collection("lotteryResults")
        .orderBy("year")
        .get();

      const historicalResults = [];
      historicalSnapshot.forEach((doc) => {
        historicalResults.push({
          year: doc.data().year,
          assignments: doc.data().assignments,
        });
      });

      console.log(`Found ${historicalResults.length} historical results`);

      // Run the lottery algorithm
      const assignments = runLottery(historicalResults);

      console.log(`Generated ${assignments.length} assignments`);

      // Store the results
      await db.collection("lotteryResults").doc(year.toString()).set({
        year: year,
        assignments: assignments,
        timestamp: Timestamp.now(),
        createdBy: "manual",
      });

      console.log(`Successfully stored lottery results for ${year}`);

      res.json({
        success: true,
        year: year,
        assignments: assignments,
        message: `Arvonta vuodelle ${year} suoritettu onnistuneesti!`,
      });
    } catch (error) {
      console.error("Error running lottery:", error);
      res.status(500).json({
        success: false,
        error: error.message,
        message: "Virhe arvonnan suorittamisessa",
      });
    }
  });

