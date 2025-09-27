/**
 * Player data persistence utilities
 * Handles persistent player ID and historical data tracking
 */

export interface PlayerStats {
  totalGamesPlayed: number;
  totalGameTime: number;
  totalTagAttempts: number;
  totalSuccessfulTags: number;
  bestAccuracy: number;
  bestReactionTime: number;
  averageAccuracy: number;
  averageReactionTime: number;
  longestGameTime: number;
  lastPlayed: number;
}

export interface PlayerData {
  id: string;
  stats: PlayerStats;
  createdAt: number;
}

const PLAYER_DATA_KEY = 'cursor-tag-player-data';
const PLAYER_ID_KEY = 'cursor-tag-player-id';

/**
 * Generate a unique player ID
 */
export const generatePlayerId = (): string => {
  return `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Get or create persistent player ID
 */
export const getPersistentPlayerId = (): string => {
  if (typeof window === 'undefined') {
    return generatePlayerId();
  }

  let playerId = localStorage.getItem(PLAYER_ID_KEY);
  
  if (!playerId) {
    playerId = generatePlayerId();
    localStorage.setItem(PLAYER_ID_KEY, playerId);
  }
  
  return playerId;
};

/**
 * Get player data from localStorage
 */
export const getPlayerData = (): PlayerData | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const data = localStorage.getItem(PLAYER_DATA_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading player data:', error);
    return null;
  }
};

/**
 * Save player data to localStorage
 */
export const savePlayerData = (playerData: PlayerData): void => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(PLAYER_DATA_KEY, JSON.stringify(playerData));
  } catch (error) {
    console.error('Error saving player data:', error);
  }
};

/**
 * Initialize or update player data
 */
export const initializePlayerData = (playerId: string): PlayerData => {
  const existingData = getPlayerData();
  
  if (existingData && existingData.id === playerId) {
    return existingData;
  }

  const newPlayerData: PlayerData = {
    id: playerId,
    stats: {
      totalGamesPlayed: 0,
      totalGameTime: 0,
      totalTagAttempts: 0,
      totalSuccessfulTags: 0,
      bestAccuracy: 0,
      bestReactionTime: 0,
      averageAccuracy: 0,
      averageReactionTime: 0,
      longestGameTime: 0,
      lastPlayed: Date.now()
    },
    createdAt: Date.now()
  };

  savePlayerData(newPlayerData);
  return newPlayerData;
};

/**
 * Update player stats after a game session
 */
export const updatePlayerStats = (
  currentStats: PlayerStats,
  sessionStats: {
    gameTime: number;
    tagAttempts: number;
    successfulTags: number;
    averageReactionTime: number;
  }
): PlayerStats => {
  const newStats = { ...currentStats };
  
  // Update totals
  newStats.totalGamesPlayed += 1;
  newStats.totalGameTime += sessionStats.gameTime;
  newStats.totalTagAttempts += sessionStats.tagAttempts;
  newStats.totalSuccessfulTags += sessionStats.successfulTags;
  newStats.lastPlayed = Date.now();
  
  // Update bests
  const sessionAccuracy = sessionStats.tagAttempts > 0 
    ? (sessionStats.successfulTags / sessionStats.tagAttempts) * 100 
    : 0;
  
  if (sessionAccuracy > newStats.bestAccuracy) {
    newStats.bestAccuracy = sessionAccuracy;
  }
  
  if (sessionStats.averageReactionTime > 0 && 
      (newStats.bestReactionTime === 0 || sessionStats.averageReactionTime < newStats.bestReactionTime)) {
    newStats.bestReactionTime = sessionStats.averageReactionTime;
  }
  
  if (sessionStats.gameTime > newStats.longestGameTime) {
    newStats.longestGameTime = sessionStats.gameTime;
  }
  
  // Update averages
  newStats.averageAccuracy = newStats.totalTagAttempts > 0 
    ? (newStats.totalSuccessfulTags / newStats.totalTagAttempts) * 100 
    : 0;
  
  // For average reaction time, we'll need to track this differently in a real implementation
  // For now, we'll use the current session's average
  if (sessionStats.averageReactionTime > 0) {
    newStats.averageReactionTime = sessionStats.averageReactionTime;
  }
  
  return newStats;
};

/**
 * Get formatted time string
 */
export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
};

/**
 * Get player's rank based on accuracy
 */
export const getPlayerRank = (accuracy: number): string => {
  if (accuracy >= 90) return 'Master';
  if (accuracy >= 80) return 'Expert';
  if (accuracy >= 70) return 'Advanced';
  if (accuracy >= 60) return 'Intermediate';
  if (accuracy >= 50) return 'Beginner';
  return 'Rookie';
};
