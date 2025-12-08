/**
 * Lottery algorithm that maximizes variation based on historical data
 * Ensures no one gifts themselves and everyone gives and receives exactly once
 */

const PARTICIPANTS = ['Iskä', 'Äiti', 'Pasi', 'Olli', 'Henna', 'Mia'];

/**
 * Calculate frequency matrix from historical assignments
 * Returns a matrix where [giver][receiver] = count of how many times this pairing occurred
 */
export function calculateFrequencyMatrix(historicalResults) {
  const matrix = {};
  
  // Initialize matrix
  PARTICIPANTS.forEach(giver => {
    matrix[giver] = {};
    PARTICIPANTS.forEach(receiver => {
      matrix[giver][receiver] = 0;
    });
  });
  
  // Count occurrences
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

/**
 * Calculate weight for each possible pairing
 * Lower weight = pairing occurred more recently/frequently
 * Higher weight = pairing should be preferred for variation
 */
function calculateWeights(frequencyMatrix, historicalResults) {
  const weights = {};
  const maxYear = Math.max(...historicalResults.map(r => r.year));
  
  PARTICIPANTS.forEach(giver => {
    weights[giver] = {};
    PARTICIPANTS.forEach(receiver => {
      if (giver === receiver) {
        weights[giver][receiver] = 0; // Can't gift to self
      } else {
        // Base weight
        let weight = 100;
        
        // Reduce weight based on frequency (more frequent = lower weight)
        const frequency = frequencyMatrix[giver][receiver];
        weight -= frequency * 20;
        
        // Find most recent occurrence and reduce weight more for recent pairings
        const mostRecentYear = historicalResults
          .filter(r => r.assignments.some(a => a.giver === giver && a.receiver === receiver))
          .map(r => r.year)
          .sort((a, b) => b - a)[0];
        
        if (mostRecentYear) {
          const yearsSince = maxYear - mostRecentYear;
          // More recent = lower weight
          weight -= Math.max(0, (10 - yearsSince) * 5);
        }
        
        // Ensure weight is never negative
        weights[giver][receiver] = Math.max(1, weight);
      }
    });
  });
  
  return weights;
}

/**
 * Fisher-Yates shuffle for randomization
 */
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Select a receiver for a giver using weighted random selection
 */
function weightedRandomSelect(giver, availableReceivers, weights) {
  const candidates = availableReceivers.filter(r => r !== giver);
  if (candidates.length === 0) return null;
  
  // Calculate total weight
  const totalWeight = candidates.reduce((sum, receiver) => {
    return sum + weights[giver][receiver];
  }, 0);
  
  if (totalWeight === 0) {
    // If all weights are 0, pick randomly
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  
  // Weighted random selection
  let random = Math.random() * totalWeight;
  for (const receiver of candidates) {
    random -= weights[giver][receiver];
    if (random <= 0) {
      return receiver;
    }
  }
  
  return candidates[candidates.length - 1];
}

/**
 * Try to create a valid assignment using weighted random selection
 */
function tryCreateAssignment(weights) {
  const givers = shuffle([...PARTICIPANTS]);
  const availableReceivers = [...PARTICIPANTS];
  const assignments = [];
  
  for (const giver of givers) {
    const receiver = weightedRandomSelect(giver, availableReceivers, weights);
    
    if (!receiver) {
      return null; // Failed to find valid assignment
    }
    
    assignments.push({ giver, receiver });
    availableReceivers.splice(availableReceivers.indexOf(receiver), 1);
  }
  
  return assignments;
}

/**
 * Validate that the assignment is valid (everyone gives and receives exactly once)
 */
function validateAssignment(assignments) {
  const givers = new Set();
  const receivers = new Set();
  
  for (const assignment of assignments) {
    if (assignment.giver === assignment.receiver) {
      return false; // Can't gift to self
    }
    givers.add(assignment.giver);
    receivers.add(assignment.receiver);
  }
  
  // Check that everyone gives and receives exactly once
  return givers.size === PARTICIPANTS.length && 
         receivers.size === PARTICIPANTS.length;
}

/**
 * Main lottery function that creates optimized assignments
 */
export function runLottery(historicalResults) {
  const frequencyMatrix = calculateFrequencyMatrix(historicalResults);
  const weights = calculateWeights(frequencyMatrix, historicalResults);
  
  // Try multiple times to get a valid assignment
  // The weighted random approach should usually succeed quickly
  let attempts = 0;
  const maxAttempts = 1000;
  
  while (attempts < maxAttempts) {
    const assignments = tryCreateAssignment(weights);
    
    if (assignments && validateAssignment(assignments)) {
      return assignments;
    }
    
    attempts++;
  }
  
  // Fallback: if weighted approach fails, try pure random derangement
  console.warn('Weighted approach failed, falling back to random derangement');
  return createRandomDerangement();
}

/**
 * Fallback: Create a random valid derangement (no one gifts to themselves)
 */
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

export { PARTICIPANTS };

