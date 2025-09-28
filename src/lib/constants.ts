/**
 * Game Constants - All magic numbers replaced with named constants
 * Centralized configuration for maintainability and readability
 */

// ============================================================================
// GAME MECHANICS CONSTANTS
// ============================================================================

export const GAME_MECHANICS = {
  // Player limits
  MIN_PLAYERS: 3,
  MAX_PLAYERS: 20,
  
  // Tag mechanics
  TAG_DISTANCE_PX: 20,
  TAG_DISTANCE_SQUARED: 20 * 20, // 400
  PLAYER_TAG_RADIUS_PX: 52,
  PLAYER_TAG_RADIUS_SQUARED: 52 * 52, // 2704
  
  // Click detection - should match tagging area for consistent UX
  PLAYER_CLICK_RADIUS_PX: 52, // Same as PLAYER_TAG_RADIUS_PX for consistent UX
  PLAYER_CLICK_RADIUS_SQUARED: 52 * 52, // 2704
  POWER_UP_CLICK_RADIUS_PX: 44, // 2.2x larger than visual (20 * 2.2 = 44)
  POWER_UP_CLICK_RADIUS_SQUARED: 44 * 44, // 1936
  
  // Cooldowns and timeouts
  CLICK_COOLDOWN_MS: 500,
  AFK_TIMEOUT_MS: 30000, // 30 seconds
  AFK_WARNING_MS: 10000, // 10 seconds
  
  // Stun and slow effects
  STUN_DURATION_MS: 1000, // 1 second
  SLOW_DURATION_MS: 3000, // 3 seconds
  SLOW_MULTIPLIER: 0.5, // 50% speed
  
  // Base movement speed (applied to all players)
  BASE_SPEED_MULTIPLIER: 0.75, // 75% of normal speed for balanced gameplay
  
  // Age-appropriate speed options
  SPEED_OPTIONS: {
    CHILDREN: 0.85,    // 85% - Engaging for kids (6-12)
    ADULTS: 0.75,      // 75% - Balanced for adults (13-49)
    ELDERLY: 0.60,     // 60% - Comfortable for seniors (50+)
    DISABLED: 0.50,    // 50% - Accessibility option
    MIN_SPEED: 0.50,   // Minimum allowed speed
    MAX_SPEED: 0.90,   // Maximum allowed speed
  },
  
  // Game area
  GAME_AREA_WIDTH: 1200,
  GAME_AREA_HEIGHT: 800,
  
  // Performance targets
  TARGET_FPS: 60,
  FRAME_TIME_MS: 16, // 1000ms / 60fps
  MAX_LATENCY_MS: 100,
  MAX_MEMORY_MB: 50,
  BANDWIDTH_PER_PLAYER_KB: 1,
} as const;

// ============================================================================
// RENDERING CONSTANTS
// ============================================================================

export const RENDERING = {
  // Virtual game world dimensions (always the same)
  VIRTUAL_WIDTH: 1200,
  VIRTUAL_HEIGHT: 800,
  
  // Canvas dimensions (will be scaled based on screen)
  DEFAULT_CANVAS_WIDTH: 1200,
  DEFAULT_CANVAS_HEIGHT: 800,
  
  // Player rendering
  PLAYER_RADIUS: 24, // 48px diameter
  PLAYER_BORDER_WIDTH: 3,
  PLAYER_NAME_FONT_SIZE: 14,
  PLAYER_NAME_OFFSET_Y: 32,
  
  // Cooldown animation
  COOLDOWN_RADIUS: 28,
  COOLDOWN_LINE_WIDTH: 4,
  COOLDOWN_BACKGROUND_COLOR: '#333333',
  COOLDOWN_PROGRESS_COLOR: '#f59e0b',
  
  // Animation durations
  POOF_ANIMATION_DURATION_MS: 300,
  MISS_ANIMATION_DURATION_MS: 800,
  SPAWN_ANIMATION_DURATION_MS: 1000,
  DISAPPEAR_ANIMATION_DURATION_MS: 500,
  
  // Animation cleanup intervals
  POOF_CLEANUP_INTERVAL_MS: 300,
  MISS_CLEANUP_INTERVAL_MS: 800,
  ANIMATION_CLEANUP_INTERVAL_MS: 100,
} as const;

// ============================================================================
// POWER-UP CONSTANTS
// ============================================================================

export const POWER_UP = {
  // Spawn mechanics
  SPAWN_CHANCE: 0.05, // 5% chance per second
  MAX_POWER_UPS: 3,
  DURATION_MS: 30000, // 30 seconds
  
  // Power-up sizes and colors
  SIZE: 20,
  SIZE_SQUARED: 20 * 20, // 400
  CLICK_RADIUS: 20,
  
  // Colors
  CLICK_RADIUS_COLOR: '#fbbf24',
  INVISIBILITY_COLOR: '#8b5cf6',
  SPEED_BOOST_COLOR: '#10b981',
  
  // Effects
  CLICK_RADIUS_MULTIPLIER: 1.5,
  INVISIBILITY_DURATION_MS: 5000, // 5 seconds
  SPEED_BOOST_MULTIPLIER: 1.5,
  
  // Visual effects
  BORDER_WIDTH: 2,
  BORDER_COLOR: '#ffffff',
  ICON_FONT_SIZE: 12,
  COLLECTION_HINT_DISTANCE: 30,
  COLLECTION_HINT_DASH: [5, 5],
} as const;

// ============================================================================
// ANIMATION CONSTANTS
// ============================================================================

export const ANIMATIONS = {
  // Poof animation
  POOF_PARTICLES: 8,
  POOF_PARTICLE_SIZE: 3,
  POOF_SCALE_MIN: 1,
  POOF_SCALE_MAX: 2.5,
  POOF_BURST_RADIUS: 16,
  POOF_BURST_LINE_WIDTH: 3,
  POOF_ALPHA_MULTIPLIER: 0.5,
  
  // Miss animation
  MISS_PARTICLES: 8,
  MISS_PARTICLE_DISTANCE: 20,
  MISS_SCALE_MIN: 1,
  MISS_SCALE_MAX: 1.5,
  MISS_BURST_RADIUS: 10,
  MISS_BURST_LINE_WIDTH: 3,
  MISS_ALPHA_MULTIPLIER: 0.5,
  
  // Spawn animation
  SPAWN_SCALE_MIN: 0.5,
  SPAWN_SCALE_MAX: 1,
  SPAWN_ALPHA_MIN: 0,
  SPAWN_ALPHA_MAX: 1,
  
  // Disappear animation
  DISAPPEAR_SCALE_MIN: 1,
  DISAPPEAR_SCALE_MAX: 1.5,
  DISAPPEAR_ALPHA_MIN: 1,
  DISAPPEAR_ALPHA_MAX: 0,
} as const;

// ============================================================================
// PERFORMANCE CONSTANTS
// ============================================================================

export const PERFORMANCE = {
  // FPS monitoring
  FPS_UPDATE_INTERVAL_MS: 1000,
  FPS_CALCULATION_INTERVAL_MS: 1000,
  
  // Memory monitoring
  MEMORY_UPDATE_INTERVAL_MS: 1000,
  MEMORY_CONVERSION_FACTOR: 1024 * 1024, // MB
  
  // Reaction time tracking
  MAX_REACTION_TIMES: 10,
  REACTION_TIME_PERCENTAGE: 100,
  
  // Performance thresholds
  EXCELLENT_FPS: 60,
  GOOD_FPS: 30,
  EXCELLENT_PING: 50,
  GOOD_PING: 100,
} as const;

// ============================================================================
// UI CONSTANTS
// ============================================================================

export const UI = {
  // Responsive design - no minimum screen size requirements
  
  // Lobby UI
  LOBBY_PADDING: 4,
  LOBBY_MAX_WIDTH: 6, // max-w-6xl
  LOBBY_ASPECT_RATIO: '3/2',
  
  // Game status colors
  CONNECTED_COLOR: 'bg-green-500',
  DISCONNECTED_COLOR: 'bg-red-500',
  EXCELLENT_FPS_COLOR: 'text-green-600 dark:text-green-400',
  GOOD_FPS_COLOR: 'text-yellow-600 dark:text-yellow-400',
  POOR_FPS_COLOR: 'text-red-600 dark:text-red-400',
  EXCELLENT_PING_COLOR: 'text-green-600 dark:text-green-400',
  GOOD_PING_COLOR: 'text-yellow-600 dark:text-yellow-400',
  POOR_PING_COLOR: 'text-red-600 dark:text-red-400',
  
  // Player status colors
  IT_PLAYER_COLOR: '#ef4444',
  CURRENT_PLAYER_COLOR: '#22c55e',
  OTHER_PLAYER_COLOR: '#9ca3af',
  
  // Power-up effect colors
  CLICK_RADIUS_EFFECT_COLOR: '#fbbf24',
  INVISIBILITY_EFFECT_COLOR: '#8b5cf6',
  SPEED_BOOST_EFFECT_COLOR: '#10b981',
} as const;

// ============================================================================
// SERVER CONSTANTS
// ============================================================================

export const SERVER = {
  // Game loop
  GAME_LOOP_INTERVAL_MS: 16, // 60fps
  
  // Connection limits
  MAX_CONNECTIONS: 100,
  MAX_GAMES: 5,
  MAX_PLAYERS_PER_GAME: 20,
  
  // Timeouts
  CONNECTION_TIMEOUT_MS: 30000,
  HEARTBEAT_INTERVAL_MS: 5000,
  
  // Rate limiting
  MAX_CLICKS_PER_SECOND: 10,
  MAX_MOVEMENT_UPDATES_PER_SECOND: 60,
} as const;

// ============================================================================
// AUDIO CONSTANTS
// ============================================================================

export const AUDIO = {
  // Volume levels
  DEFAULT_VOLUME: 0.5,
  MAX_VOLUME: 1.0,
  MIN_VOLUME: 0.0,
  
  // Sound effect frequencies (for fallback beep sounds)
  TAG_SOUND_FREQUENCY: 800,
  MISS_SOUND_FREQUENCY: 400,
  POWER_UP_SOUND_FREQUENCY: 600,
  
  // Audio context
  AUDIO_CONTEXT_SAMPLE_RATE: 44100,
  BEEP_DURATION_MS: 200,
} as const;

// ============================================================================
// EXPORT ALL CONSTANTS
// ============================================================================

export const CONSTANTS = {
  GAME_MECHANICS,
  RENDERING,
  POWER_UP,
  ANIMATIONS,
  PERFORMANCE,
  UI,
  SERVER,
  AUDIO,
} as const;

// Legacy export for backward compatibility
export const GAME_CONFIG = GAME_MECHANICS;
