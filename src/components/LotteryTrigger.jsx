import { useState } from 'react';
import './LotteryTrigger.css';

const LotteryTrigger = ({ currentYear, hasCurrentYearResult, functionUrl }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [result, setResult] = useState(null);

  // Don't show button if lottery already exists for current year
  if (hasCurrentYearResult) {
    return null;
  }

  const handleRunLottery = async () => {
    setIsRunning(true);
    setResult(null);

    try {
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          year: currentYear
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setResult({
          type: 'success',
          message: data.message || `Arvonta vuodelle ${currentYear} suoritettu onnistuneesti!`
        });
      } else {
        setResult({
          type: 'error',
          message: data.message || 'Virhe arvonnan suorittamisessa'
        });
      }
    } catch (error) {
      console.error('Error running lottery:', error);
      setResult({
        type: 'error',
        message: 'Virhe yhdistettäessä palvelimeen. Tarkista Firebase-asetukset.'
      });
    } finally {
      setIsRunning(false);
      setShowConfirm(false);
    }
  };

  return (
    <div className="lottery-trigger">
      {!showConfirm ? (
        <div className="trigger-container">
          <div className="info-box">
            <p className="info-text">
              ⏳ Arvonta vuodelle {currentYear} ei ole vielä suoritettu.
            </p>
            <p className="info-detail">
              Paina alla olevaa nappia aloittaaksesi arvonnan.
            </p>
          </div>
          <button
            className="run-lottery-button"
            onClick={() => setShowConfirm(true)}
            disabled={isRunning}
          >
            🎲 Aloita arvonta {currentYear}
          </button>
        </div>
      ) : (
        <div className="confirm-container">
          <div className="confirm-box">
            <h3>Vahvista arvonta</h3>
            <p>Haluatko varmasti arpoa lahjojen antajat ja saajat vuodelle {currentYear}?</p>
            <p className="warning-text">Tätä toimintoa ei voi perua!</p>
            <div className="confirm-buttons">
              <button
                className="confirm-yes"
                onClick={handleRunLottery}
                disabled={isRunning}
              >
                {isRunning ? '⏳ Suoritetaan...' : '✓ Kyllä, aloita arvonta'}
              </button>
              <button
                className="confirm-no"
                onClick={() => setShowConfirm(false)}
                disabled={isRunning}
              >
                ✗ Peruuta
              </button>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className={`result-message ${result.type}`}>
          <p>{result.message}</p>
          {result.type === 'success' && (
            <p className="result-detail">Sivulla näkyy nyt uudet arvontatulokset!</p>
          )}
          <button
            className="close-result"
            onClick={() => setResult(null)}
          >
            Sulje
          </button>
        </div>
      )}
    </div>
  );
};

export default LotteryTrigger;

