import React, { useState } from 'react';
import './HistoricalResults.css';

const HistoricalResults = ({ results }) => {
  const [expandedYears, setExpandedYears] = useState({});

  const toggleYear = (year) => {
    setExpandedYears(prev => ({
      ...prev,
      [year]: !prev[year]
    }));
  };

  if (!results || results.length === 0) {
    return null;
  }

  // Sort results by year descending (most recent first, excluding current year)
  const sortedResults = [...results].sort((a, b) => b.year - a.year);

  return (
    <div className="historical-results">
      <h2 className="historical-title">📜 Aikaisemmat Vuodet</h2>
      <div className="years-list">
        {sortedResults.map((result) => (
          <div key={result.year} className="year-item">
            <button
              className="year-header"
              onClick={() => toggleYear(result.year)}
            >
              <span className="year-label">Joulu {result.year}</span>
              <span className={`toggle-icon ${expandedYears[result.year] ? 'expanded' : ''}`}>
                ▼
              </span>
            </button>
            {expandedYears[result.year] && (
              <div className="year-content">
                <div className="historical-assignments">
                  {result.assignments.map((assignment, index) => (
                    <div key={index} className="historical-assignment">
                      <span className="historical-giver">{assignment.giver}</span>
                      <span className="historical-arrow">→</span>
                      <span className="historical-receiver">{assignment.receiver}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoricalResults;

