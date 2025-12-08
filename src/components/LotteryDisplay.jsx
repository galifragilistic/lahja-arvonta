import React from 'react';
import './LotteryDisplay.css';

const LotteryDisplay = ({ year, assignments }) => {
  if (!assignments || assignments.length === 0) {
    return null;
  }

  return (
    <div className="lottery-display">
      <h2 className="lottery-year">🎄 Joulu {year} 🎄</h2>
      <div className="assignments-grid">
        {assignments.map((assignment, index) => (
          <div key={index} className="assignment-card">
            <div className="giver">{assignment.giver}</div>
            <div className="arrow">→</div>
            <div className="receiver">{assignment.receiver}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LotteryDisplay;

