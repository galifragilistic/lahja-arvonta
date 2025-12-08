import { useState, useEffect } from "react";
import { db } from "./services/firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import LotteryDisplay from "./components/LotteryDisplay";
import HistoricalResults from "./components/HistoricalResults";
import LotteryTrigger from "./components/LotteryTrigger";
import "./App.css";

// Firebase Function URL - UPDATE THIS after deploying functions
// Format: https://REGION-YOUR-PROJECT-ID.cloudfunctions.net/runLottery
const LOTTERY_FUNCTION_URL =
  "https://us-central1-lahja-arvonta-ca521.cloudfunctions.net/runLottery";

function App() {
  const [allResults, setAllResults] = useState([]);
  const [currentYearResult, setCurrentYearResult] = useState(null);
  const [historicalResults, setHistoricalResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Set up real-time listener for lottery results
    const q = query(collection(db, "lotteryResults"), orderBy("year", "desc"));

    const unsubscribe = onSnapshot(
      q,
      querySnapshot => {
        const results = [];
        querySnapshot.forEach(doc => {
          results.push({
            id: doc.id,
            ...doc.data(),
          });
        });

        setAllResults(results);

        // Get current year
        const currentYear = new Date().getFullYear();

        // Find current year's result
        const current = results.find(r => r.year === currentYear);
        setCurrentYearResult(current);

        // Get historical results (excluding current year)
        const historical = results.filter(r => r.year < currentYear);
        setHistoricalResults(historical);

        setLoading(false);
      },
      err => {
        console.error("Error fetching lottery results:", err);
        setError("Virhe ladattaessa arvontatuloksia. Tarkista Firebase-asetukset.");
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className='app'>
        <div className='container'>
          <div className='loading'>
            <div className='spinner'></div>
            <p>Ladataan arvontatuloksia...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='app'>
        <div className='container'>
          <div className='error-message'>
            <h2>⚠️ Virhe</h2>
            <p>{error}</p>
            <p className='error-hint'>
              Varmista, että Firebase-asetukset ovat oikein tiedostossa{" "}
              <code>src/services/firebase.js</code>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='app'>
      <div className='container'>
        <header className='app-header'>
          <h1 className='main-title'>🎅 Lahja-arvonta 🎁</h1>
          <p className='subtitle'>Tiihosten jouluinen lahjojen vaihto</p>
        </header>

        <main>
          {currentYearResult ? (
            <LotteryDisplay
              year={currentYearResult.year}
              assignments={currentYearResult.assignments}
            />
          ) : (
            <LotteryTrigger
              currentYear={new Date().getFullYear()}
              hasCurrentYearResult={!!currentYearResult}
              functionUrl={LOTTERY_FUNCTION_URL}
            />
          )}

          {historicalResults.length > 0 && <HistoricalResults results={historicalResults} />}
        </main>

        <footer className='app-footer'>
          <p>✨ Hyvää Joulua! ✨</p>
        </footer>
      </div>
    </div>
  );
}

export default App;

