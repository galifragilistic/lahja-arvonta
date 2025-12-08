/**
 * Lottery algorithm for Firebase Functions
 * Maximizes variation based on historical data
 */

const PARTICIPANTS = ['Iskä', 'Äiti', 'Pasi', 'Olli', 'Henna', 'Mia'];

function calculateFrequencyMatrix(historicalResults) {
  const matrix = {};
  
  PARTICIPANTS.forEach(giver => {
    matrix[giver] = {};
    PARTICIPANTS.forEach(receiver => {
      matrix[giver][receiver] = 0;
    });
  });
  
  historicalResults.forEach(result => {
    result.assignments.forEach(assignment => {
      const giver = assignment.giver;
      const receiver = assignment.receiver;
      if (matrix[giver] && matrix[giver][receiver] !== undefined) {
        matrix[giver][receiver]++;
      }
    });
  });
  
  return matrix;
}

function calculateWeights(frequencyMatrix, historicalResults) {
  const weights = {};
  const maxYear = Math.max(...historicalResults.map(r => r.year));
  
  PARTICIPANTS.forEach(giver => {
    weights[giver] = {};
    PARTICIPANTS.forEach(receiver => {
      if (giver === receiver) {
        weights[giver][receiver] = 0;
      } else {
        let weight = 100;
        const frequency = frequencyMatrix[giver][receiver];
        weight -= frequency * 20;
        
        const mostRecentYear = historicalResults
          .filter(r => r.assignments.some(a => a.giver === giver && a.receiver === receiver))
          .map(r => r.year)
          .sort((a, b) => b - a)[0];
        
        if (mostRecentYear) {
          const yearsSince = maxYear - mostRecentYear;
          weight -= Math.max(0, (10 - yearsSince) * 5);
        }
        
        weights[giver][receiver] = Math.max(1, weight);
      }
    });
  });
  
  return weights;
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function weightedRandomSelect(giver, availableReceivers, weights) {
  const candidates = availableReceivers.filter(r => r !== giver);
  if (candidates.length === 0) return null;
  
  const totalWeight = candidates.reduce((sum, receiver) => {
    return sum + weights[giver][receiver];
  }, 0);
  
  if (totalWeight === 0) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  
  let random = Math.random() * totalWeight;
  for (const receiver of candidates) {
    random -= weights[giver][receiver];
    if (random <= 0) {
      return receiver;
    }
  }
  
  return candidates[candidates.length - 1];
}

function tryCreateAssignment(weights) {
  const givers = shuffle([...PARTICIPANTS]);
  const availableReceivers = [...PARTICIPANTS];
  const assignments = [];
  
  for (const giver of givers) {
    const receiver = weightedRandomSelect(giver, availableReceivers, weights);
    
    if (!receiver) {
      return null;
    }
    
    assignments.push({ giver, receiver });
    availableReceivers.splice(availableReceivers.indexOf(receiver), 1);
  }
  
  return assignments;
}

function validateAssignment(assignments) {
  const givers = new Set();
  const receivers = new Set();
  
  for (const assignment of assignments) {
    if (assignment.giver === assignment.receiver) {
      return false;
    }
    givers.add(assignment.giver);
    receivers.add(assignment.receiver);
  }
  
  return givers.size === PARTICIPANTS.length && 
         receivers.size === PARTICIPANTS.length;
}

function runLottery(historicalResults) {
  const frequencyMatrix = calculateFrequencyMatrix(historicalResults);
  const weights = calculateWeights(frequencyMatrix, historicalResults);
  
  let attempts = 0;
  const maxAttempts = 1000;
  
  while (attempts < maxAttempts) {
    const assignments = tryCreateAssignment(weights);
    
    if (assignments && validateAssignment(assignments)) {
      return assignments;
    }
    
    attempts++;
  }
  
  console.warn('Weighted approach failed, falling back to random derangement');
  return createRandomDerangement();
}

function createRandomDerangement() {
  let attempts = 0;
  const maxAttempts = 10000;
  
  while (attempts < maxAttempts) {
    const receivers = shuffle([...PARTICIPANTS]);
    const assignments = PARTICIPANTS.map((giver, index) => ({
      giver,
      receiver: receivers[index]
    }));
    
    if (validateAssignment(assignments)) {
      return assignments;
    }
    
    attempts++;
  }
  
  throw new Error('Failed to create valid assignment after many attempts');
}

module.exports = { runLottery, PARTICIPANTS };

