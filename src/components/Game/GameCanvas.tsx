"use client";

/**
 * GameCanvas component for rendering cursors
 * Phase 2: Core game logic, player management, and tag mechanics
 */

import React, { useRef, useEffect, useCallback, useState } from "react";
import { Player } from "@/types/player";
import { useUnifiedAnimation } from "@/hooks/useUnifiedAnimation";
import { CONSTANTS } from "@/lib/constants";
import {
  calculateScaling,
  virtualToScreen,
  screenToVirtual,
  scaleSize,
  ScalingContext,
} from "@/lib/scaling";
// import { usePowerUps } from '@/hooks/usePowerUps'; // Using server power-ups now

interface GameCanvasProps {
  width: number;
  height: number;
  players: Player[];
  powerUps?: any[];
  currentPlayerId?: string;
  hasJoinedGame?: boolean;
  isConnected?: boolean;
  onCanvasRef?: (ref: React.RefObject<HTMLCanvasElement>) => void;
  onPlayerClick?: (targetPosition: { x: number; y: number }) => void;
  onPowerUpClick?: (
    powerUpId: string,
    powerUpType: string,
    position: { x: number; y: number }
  ) => void;
  onScalingChange?: (scaling: ScalingContext | null) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  width,
  height,
  players,
  powerUps = [],
  currentPlayerId,
  hasJoinedGame,
  isConnected,
  onCanvasRef,
  onPlayerClick,
  onPowerUpClick,
  onScalingChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState<{
    width: number;
    height: number;
  }>({
    width: CONSTANTS.RENDERING.DEFAULT_CANVAS_WIDTH,
    height: CONSTANTS.RENDERING.DEFAULT_CANVAS_HEIGHT,
  });
  const [scaling, setScaling] = useState<ScalingContext | null>(null);
  const [poofAnimations, setPoofAnimations] = useState<
    Array<{
      id: string;
      x: number;
      y: number;
      color: string;
      startTime: number;
    }>
  >([]);

  const [missAnimations, setMissAnimations] = useState<
    Array<{
      id: string;
      x: number;
      y: number;
      startTime: number;
    }>
  >([]);

  const [powerUpCollectionAnimations, setPowerUpCollectionAnimations] =
    useState<
      Array<{
        id: string;
        x: number;
        y: number;
        type: string;
        startTime: number;
      }>
    >([]);

  const [cooldownAnimations, setCooldownAnimations] = useState<
    Array<{
      playerId: string;
      startTime: number;
      duration: number;
    }>
  >([]);

  const [stunAnimations, setStunAnimations] = useState<
    Array<{
      playerId: string;
      startTime: number;
      duration: number;
    }>
  >([]);

  const [powerUpTimers, setPowerUpTimers] = useState<
    Map<
      string,
      {
        type: string;
        startTime: number;
        duration: number;
      }
    >
  >(new Map());

  const [imageCache, setImageCache] = useState<Map<string, HTMLImageElement>>(
    new Map()
  );
  const [imageCacheVersion, setImageCacheVersion] = useState(0);
  const [loadingImages, setLoadingImages] = useState<Set<string>>(new Set());
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  // Theme detection for image borders
  const getTheme = useCallback(() => {
    if (typeof window === "undefined") return "light";
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }
    return "light";
  }, []);

  // Load and cache images
  const loadImage = useCallback(
    (imageSrc: string): Promise<HTMLImageElement> => {
      return new Promise((resolve, reject) => {
        // Check ref cache first (synchronous)
        if (imageCacheRef.current.has(imageSrc)) {
          console.log(
            "Image already cached (ref):",
            imageSrc.substring(0, 50) + "..."
          );
          resolve(imageCacheRef.current.get(imageSrc)!);
          return;
        }

        // Check state cache
        if (imageCache.has(imageSrc)) {
          console.log(
            "Image already cached (state):",
            imageSrc.substring(0, 50) + "..."
          );
          resolve(imageCache.get(imageSrc)!);
          return;
        }

        if (loadingImages.has(imageSrc)) {
          console.log(
            "Image already loading:",
            imageSrc.substring(0, 50) + "..."
          );
          // Wait for the existing load to complete
          const checkInterval = setInterval(() => {
            if (imageCacheRef.current.has(imageSrc)) {
              clearInterval(checkInterval);
              resolve(imageCacheRef.current.get(imageSrc)!);
            }
          }, 100);
          return;
        }

        console.log("Loading new image:", imageSrc.substring(0, 50) + "...");
        setLoadingImages((prev) => new Set(prev).add(imageSrc));

        const img = new Image();
        img.crossOrigin = "anonymous"; // Allow cross-origin images
        img.onload = () => {
          console.log(
            "Image loaded successfully:",
            imageSrc.substring(0, 50) + "..."
          );
          // Update ref cache synchronously
          imageCacheRef.current.set(imageSrc, img);
          console.log(
            "Image added to ref cache, cache size:",
            imageCacheRef.current.size
          );

          // Update state cache for React re-renders
          setImageCache((prev) => {
            const newCache = new Map(prev);
            newCache.set(imageSrc, img);
            console.log(
              "Image added to state cache, cache size:",
              newCache.size
            );
            return newCache;
          });
          setLoadingImages((prev) => {
            const newSet = new Set(prev);
            newSet.delete(imageSrc);
            return newSet;
          });
          setImageCacheVersion((prev) => prev + 1); // Force re-render
          resolve(img);
        };
        img.onerror = (error) => {
          console.error(
            "Image failed to load:",
            imageSrc.substring(0, 50) + "...",
            error
          );
          setLoadingImages((prev) => {
            const newSet = new Set(prev);
            newSet.delete(imageSrc);
            return newSet;
          });
          reject(error);
        };
        img.src = imageSrc;
      });
    },
    [imageCache, loadingImages]
  );

  // Preload images when players change
  useEffect(() => {
    players.forEach((player) => {
      if (
        player.image &&
        !imageCacheRef.current.has(player.image) &&
        !imageCache.has(player.image) &&
        !loadingImages.has(player.image)
      ) {
        console.log(
          "Preloading image for player:",
          player.name,
          player.image.substring(0, 50) + "..."
        );
        loadImage(player.image).catch(console.error);
      }
    });
  }, [players, imageCache, loadingImages, loadImage]);

  // Unified animation system
  const { addCallback, removeCallback } = useUnifiedAnimation();

  // Power-up system integration
  // const { powerUps, collectPowerUp } = usePowerUps(currentPlayerId); // Using server power-ups now

  // Pass canvas ref to parent component
  useEffect(() => {
    if (onCanvasRef) {
      onCanvasRef(canvasRef);
    }
  }, [onCanvasRef]);

  // Notify parent when scaling changes
  useEffect(() => {
    if (onScalingChange) {
      onScalingChange(scaling);
    }
  }, [scaling, onScalingChange]);

  // Calculate responsive scaling based on container size
  useEffect(() => {
    const updateScaling = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const containerWidth = rect.width;
        const containerHeight = rect.height;

        // Calculate scaling for responsive rendering
        const newScaling = calculateScaling(containerWidth, containerHeight);
        setScaling(newScaling);

        // Set canvas size to match container
        setCanvasSize({
          width: containerWidth,
          height: containerHeight,
        });
      }
    };

    updateScaling();
    window.addEventListener("resize", updateScaling);

    return () => {
      window.removeEventListener("resize", updateScaling);
    };
  }, []);

  // Listen for poof animation events
  useEffect(() => {
    const handlePoof = (event: CustomEvent) => {
      const data = event.detail;
      console.log("POOF animation triggered:", data);
      setPoofAnimations((prev) => [
        ...prev,
        {
          id: data.playerId,
          x: data.position.x,
          y: data.position.y,
          color: data.color,
          startTime: Date.now(),
        },
      ]);
    };

    // Listen for custom poof events
    window.addEventListener("player-poof", handlePoof as EventListener);

    // Handle miss events
    const handleMiss = (event: CustomEvent) => {
      const data = event.detail;
      console.log("MISS animation triggered:", data);
      // Use clickPosition for miss animations (where the click happened)
      const clickX = data.clickPosition?.x || 600;
      const clickY = data.clickPosition?.y || 400;

      setMissAnimations((prev) => [
        ...prev,
        {
          id: `miss-${data.playerId}-${Date.now()}`, // Include player ID for uniqueness
          x: clickX, // At click position where the miss occurred
          y: clickY,
          startTime: Date.now(),
        },
      ]);
    };

    window.addEventListener("player-miss", handleMiss as EventListener);

    // Clean up old animations and expired power-up timers
    const cleanup = setInterval(() => {
      setPoofAnimations((prev) =>
        prev.filter(
          (anim) =>
            Date.now() - anim.startTime <
            CONSTANTS.RENDERING.POOF_CLEANUP_INTERVAL_MS
        )
      );
      setMissAnimations((prev) =>
        prev.filter(
          (anim) =>
            Date.now() - anim.startTime <
            CONSTANTS.RENDERING.MISS_CLEANUP_INTERVAL_MS
        )
      );
      setPowerUpCollectionAnimations((prev) =>
        prev.filter((anim) => Date.now() - anim.startTime < 1000)
      ); // 1 second cleanup

      // Clean up expired power-up timers
      setPowerUpTimers((prev) => {
        const newTimers = new Map();
        const now = Date.now();
        prev.forEach((timer, type) => {
          if (now - timer.startTime < timer.duration) {
            newTimers.set(type, timer);
          }
        });
        return newTimers;
      });
    }, CONSTANTS.RENDERING.ANIMATION_CLEANUP_INTERVAL_MS);

    return () => {
      clearInterval(cleanup);
      window.removeEventListener("player-poof", handlePoof as EventListener);
      window.removeEventListener("player-miss", handleMiss as EventListener);
    };
  }, []);

  // Listen for cooldown animation events
  useEffect(() => {
    const handleCooldown = (event: CustomEvent) => {
      const data = event.detail;
      console.log("COOLDOWN animation triggered:", data);
      setCooldownAnimations((prev) => [
        ...prev,
        {
          playerId: data.playerId,
          startTime: Date.now(),
          duration: data.duration || CONSTANTS.GAME_MECHANICS.CLICK_COOLDOWN_MS,
        },
      ]);
    };

    // Listen for custom cooldown events
    window.addEventListener("player-cooldown", handleCooldown as EventListener);

    // Clean up old cooldown animations
    const cleanup = setInterval(() => {
      setCooldownAnimations((prev) =>
        prev.filter(
          (anim) => Date.now() - anim.startTime < anim.duration + 1000
        )
      ); // Keep for duration + 1 second
    }, 100);

    return () => {
      clearInterval(cleanup);
      window.removeEventListener(
        "player-cooldown",
        handleCooldown as EventListener
      );
    };
  }, []);

  // Listen for stun animation events
  useEffect(() => {
    const handleStun = (event: CustomEvent) => {
      const data = event.detail;
      console.log("STUN animation triggered:", data);
      setStunAnimations((prev) => [
        ...prev,
        {
          playerId: data.stunnedId,
          startTime: Date.now(),
          duration: data.duration || CONSTANTS.GAME_MECHANICS.STUN_DURATION_MS,
        },
      ]);
    };

    // Listen for custom stun events
    window.addEventListener("player-stunned", handleStun as EventListener);

    // Clean up old stun animations
    const cleanup = setInterval(() => {
      setStunAnimations((prev) =>
        prev.filter(
          (anim) => Date.now() - anim.startTime < anim.duration + 1000
        )
      ); // Keep for duration + 1 second
    }, 100);

    return () => {
      clearInterval(cleanup);
      window.removeEventListener("player-stunned", handleStun as EventListener);
    };
  }, []);

  // Listen for power-up collection events
  useEffect(() => {
    const handlePowerUpCollection = (event: CustomEvent) => {
      const { powerUpId, playerId, powerUpType } = event.detail;
      console.log("Power-up collection animation triggered:", event.detail);
      console.log(
        "Current player ID:",
        currentPlayerId,
        "Collecting player ID:",
        playerId
      );

      // Find the power-up position (if it still exists)
      const powerUp = powerUps.find((p) => p.id === powerUpId);
      if (powerUp) {
        console.log("Power-up found for animation:", powerUp);
        setPowerUpCollectionAnimations((prev) => [
          ...prev,
          {
            id: `powerup-collection-${Date.now()}`,
            x: powerUp.position.x,
            y: powerUp.position.y,
            type: powerUpType,
            startTime: Date.now(),
          },
        ]);

        // Start power-up timer for the collecting player
        if (playerId === currentPlayerId) {
          console.log(
            "Starting power-up timer for current player:",
            powerUpType
          );
          const duration = getPowerUpDuration(powerUpType);
          setPowerUpTimers((prev) => {
            const newTimers = new Map(prev);
            newTimers.set(powerUpType, {
              type: powerUpType,
              startTime: Date.now(),
              duration: duration,
            });
            console.log("Power-up timer set:", newTimers);
            return newTimers;
          });
        } else {
          console.log("Power-up collected by other player, not starting timer");
        }
      } else {
        console.log("Power-up not found for animation:", powerUpId);
      }
    };

    window.addEventListener(
      "powerup-collected",
      handlePowerUpCollection as EventListener
    );

    return () => {
      window.removeEventListener(
        "powerup-collected",
        handlePowerUpCollection as EventListener
      );
    };
  }, [powerUps, currentPlayerId]);

  // Get power-up duration based on type
  const getPowerUpDuration = (powerUpType: string): number => {
    switch (powerUpType) {
      case "invisibility":
        return 5000; // 5 seconds
      default:
        return 5000; // Default 5 seconds
    }
  };

  // Handle power-up collection
  const handlePowerUpClick = useCallback(
    (powerUpId: string, position: { x: number; y: number }) => {
      if (!currentPlayerId) return;

      console.log("handlePowerUpClick called:", powerUpId, position);

      // Find the power-up to get its type
      const powerUp = powerUps.find((p) => p.id === powerUpId);
      if (!powerUp) {
        console.log("Power-up not found in client:", powerUpId);
        return;
      }

      console.log("Power-up found:", powerUp);

      // Trigger power-up sound and visual effects immediately
      window.dispatchEvent(
        new CustomEvent("powerup:collected", {
          detail: {
            powerUpId: powerUpId,
            playerId: currentPlayerId,
            powerUpType: powerUp.type,
            position: position,
            timestamp: Date.now(),
          },
        })
      );

      // Emit power-up collection to server
      if (onPowerUpClick) {
        console.log("Emitting power-up click to server via onPowerUpClick:", {
          powerUpId: powerUpId,
          powerUpType: powerUp.type,
          clickPosition: position,
        });
        onPowerUpClick(powerUpId, powerUp.type, position);
      } else {
        console.log("onPowerUpClick not available!");
      }
    },
    [currentPlayerId, powerUps]
  );

  // Handle canvas click for tag attempts and power-up collection
  const handleCanvasClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!hasJoinedGame || !scaling) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const screenX = event.clientX - rect.left;
      const screenY = event.clientY - rect.top;

      // Convert screen coordinates to virtual coordinates
      const { x, y } = screenToVirtual(screenX, screenY, scaling);

      // Check if current player is "it"
      const currentPlayer = players.find((p) => p.id === currentPlayerId);
      const isItPlayer = currentPlayer?.isIt || false;

      if (isItPlayer) {
        // If "it" player, check for players first, but still allow power-up collection
        let foundPlayer = false;

        // Check if clicking on another player first
        for (const player of players) {
          if (player.id === currentPlayerId) continue; // Don't tag yourself

          const dx = player.position.x - x;
          const dy = player.position.y - y;
          const distanceSquared = dx * dx + dy * dy;

          if (
            distanceSquared <=
            CONSTANTS.GAME_MECHANICS.PLAYER_CLICK_RADIUS_SQUARED
          ) {
            foundPlayer = true;
            break;
          }
        }

        if (foundPlayer) {
          // If player found, prioritize tagging
          if (onPlayerClick) {
            onPlayerClick({ x, y });
          }
          return;
        }

        // If no player found, check for power-ups
        console.log("IT player checking power-ups:", powerUps.length);
        for (const powerUp of powerUps) {
          const dx = powerUp.position.x - x;
          const dy = powerUp.position.y - y;
          const distanceSquared = dx * dx + dy * dy;
          const distance = Math.sqrt(distanceSquared);

          console.log(
            "IT player checking power-up:",
            powerUp.id,
            "distance:",
            distance,
            "position:",
            powerUp.position
          );

          if (
            distanceSquared <=
            CONSTANTS.GAME_MECHANICS.POWER_UP_CLICK_RADIUS_SQUARED
          ) {
            console.log("IT player power-up click detected!");
            handlePowerUpClick(powerUp.id, { x, y });
            return;
          }
        }

        // If nothing found, still try to tag (for miss feedback)
        if (onPlayerClick) {
          onPlayerClick({ x, y });
        }
      } else {
        // If not "it" player, prioritize power-ups over tagging
        // First check if clicking on a power-up
        console.log("Non-IT player checking power-ups:", powerUps.length);
        for (const powerUp of powerUps) {
          const dx = powerUp.position.x - x;
          const dy = powerUp.position.y - y;
          const distanceSquared = dx * dx + dy * dy;
          const distance = Math.sqrt(distanceSquared);

          console.log(
            "Non-IT player checking power-up:",
            powerUp.id,
            "distance:",
            distance,
            "position:",
            powerUp.position
          );

          if (
            distanceSquared <=
            CONSTANTS.GAME_MECHANICS.POWER_UP_CLICK_RADIUS_SQUARED
          ) {
            console.log("Non-IT player power-up click detected!");
            handlePowerUpClick(powerUp.id, { x, y });
            return; // Don't try to tag if clicking on power-up
          }
        }

        // If not clicking on power-up, check if clicking on a player
        let foundPlayer = false;
        let clickedPlayer = null;
        for (const player of players) {
          if (player.id === currentPlayerId) continue; // Don't tag yourself

          const dx = player.position.x - x;
          const dy = player.position.y - y;
          const distanceSquared = dx * dx + dy * dy;

          if (
            distanceSquared <=
            CONSTANTS.GAME_MECHANICS.PLAYER_CLICK_RADIUS_SQUARED
          ) {
            foundPlayer = true;
            clickedPlayer = player;
            break;
          }
        }

        if (foundPlayer && clickedPlayer) {
          // Non-it player clicked on another player (including it player)
          // This could trigger different actions based on game mechanics
          if (clickedPlayer.isIt) {
            // Clicked on the it player - trigger special sound/effect
            window.dispatchEvent(
              new CustomEvent("player-slowed", {
                detail: {
                  playerId: clickedPlayer.id,
                  clickedBy: currentPlayerId,
                  timestamp: Date.now(),
                },
              })
            );
          } else {
            // Clicked on non-it player - could trigger other effects
            console.log(
              "Non-it player clicked on non-it player:",
              clickedPlayer.name
            );
          }
        } else if (!foundPlayer) {
          // Miss - no action needed
        }

        if (onPlayerClick) {
          onPlayerClick({ x, y });
        }
      }
    },
    [
      onPlayerClick,
      hasJoinedGame,
      powerUps,
      handlePowerUpClick,
      players,
      currentPlayerId,
    ]
  );

  // Render power-up
  const renderPowerUp = useCallback(
    (ctx: CanvasRenderingContext2D, powerUp: any) => {
      const { position, type } = powerUp;
      const config = {
        clickRadius: {
          color: CONSTANTS.POWER_UP.CLICK_RADIUS_COLOR,
          size: CONSTANTS.POWER_UP.SIZE,
        },
        invisibility: {
          color: CONSTANTS.POWER_UP.INVISIBILITY_COLOR,
          size: CONSTANTS.POWER_UP.SIZE,
        },
        speedBoost: {
          color: CONSTANTS.POWER_UP.SPEED_BOOST_COLOR,
          size: CONSTANTS.POWER_UP.SIZE,
        },
      };

      const powerUpConfig =
        config[type as keyof typeof config] || config.clickRadius;

      // Power-up body
      ctx.beginPath();
      ctx.arc(position.x, position.y, powerUpConfig.size, 0, 2 * Math.PI);
      ctx.fillStyle = powerUpConfig.color;
      ctx.fill();

      // Power-up border
      ctx.strokeStyle = CONSTANTS.POWER_UP.BORDER_COLOR;
      ctx.lineWidth = CONSTANTS.POWER_UP.BORDER_WIDTH;
      ctx.stroke();

      // Power-up icon (simple shape based on type)
      ctx.fillStyle = CONSTANTS.POWER_UP.BORDER_COLOR;
      ctx.font = `${CONSTANTS.POWER_UP.ICON_FONT_SIZE}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      let icon = "?";
      if (type === "clickRadius") icon = "R";
      else if (type === "invisibility") icon = "I";
      else if (type === "speedBoost") icon = "S";

      ctx.fillText(icon, position.x, position.y);
    },
    []
  );

  // Render virtual screen border
  const renderVirtualScreenBorder = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const theme = getTheme();
      const borderColor = theme === "dark" ? "#FFFFFF" : "#000000";

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 5; // Much thicker for better visibility
      ctx.setLineDash([]);

      // Draw border around the virtual world
      ctx.strokeRect(
        0,
        0,
        CONSTANTS.RENDERING.VIRTUAL_WIDTH,
        CONSTANTS.RENDERING.VIRTUAL_HEIGHT
      );

      // Add corner markers for better visual reference
      const cornerSize = 12; // Larger corner markers
      const corners = [
        [0, 0], // Top-left
        [CONSTANTS.RENDERING.VIRTUAL_WIDTH, 0], // Top-right
        [0, CONSTANTS.RENDERING.VIRTUAL_HEIGHT], // Bottom-left
        [CONSTANTS.RENDERING.VIRTUAL_WIDTH, CONSTANTS.RENDERING.VIRTUAL_HEIGHT], // Bottom-right
      ];

      corners.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.moveTo(x - cornerSize, y);
        ctx.lineTo(x + cornerSize, y);
        ctx.moveTo(x, y - cornerSize);
        ctx.lineTo(x, y + cornerSize);
        ctx.stroke();
      });
    },
    [getTheme]
  );

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !scaling) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);

    // Set up scaling transform
    ctx.save();
    ctx.translate(scaling.offsetX, scaling.offsetY);
    ctx.scale(scaling.scale, scaling.scale);

    // Render power-ups first (behind everything)
    powerUps.forEach((powerUp) => {
      renderPowerUp(ctx, powerUp);
    });

    // Render other players
    players.forEach((player) => {
      if (player.id !== currentPlayerId) {
        renderPlayer(ctx, player);
      }
    });

    // Render miss animations (behind current player)
    missAnimations.forEach((anim) => {
      renderMissAnimation(ctx, anim);
    });

    // Render current player last (on top) - only if they have joined the game
    const currentPlayer = players.find(
      (player) => player.id === currentPlayerId
    );
    if (currentPlayer && hasJoinedGame) {
      renderPlayer(ctx, currentPlayer);
    }

    // Render poof animations
    poofAnimations.forEach((anim) => {
      renderPoofAnimation(ctx, anim);
    });

    // Render power-up collection animations
    powerUpCollectionAnimations.forEach((anim) => {
      renderPowerUpCollectionAnimation(ctx, anim);
    });

    // Render cooldown animations
    cooldownAnimations.forEach((anim) => {
      renderCooldownAnimation(ctx, anim);
    });

    // Render stun animations
    stunAnimations.forEach((anim) => {
      renderStunAnimation(ctx, anim);
    });

    // Render game status overlay
    renderGameStatus(ctx);

    // Render virtual screen border LAST (on top of everything)
    renderVirtualScreenBorder(ctx);

    // Restore canvas transform
    ctx.restore();
  }, [
    players,
    powerUps,
    currentPlayerId,
    hasJoinedGame,
    poofAnimations,
    missAnimations,
    powerUpCollectionAnimations,
    cooldownAnimations,
    stunAnimations,
    powerUpTimers,
    renderPowerUp,
    imageCacheVersion,
    scaling,
    canvasSize,
  ]);

  const renderPlayer = useCallback(
    (ctx: CanvasRenderingContext2D, player: Player) => {
      const {
        position,
        color,
        isIt,
        clickCooldown,
        name,
        powerUps,
        stunned,
        slowed,
      } = player;

      const x = position.x;
      const y = position.y;

      // Check for active power-ups
      const hasInvisibility = powerUps?.invisibility || false;

      // Use standard cursor size
      const cursorRadius: number = CONSTANTS.RENDERING.PLAYER_RADIUS;

      // Apply invisibility effect
      if (hasInvisibility) {
        if (player.id === currentPlayerId) {
          // Current player sees themselves with transparency to know they're invisible
          ctx.globalAlpha = 0.5;
        } else {
          // Other players don't see invisible players at all
          return; // Don't render the player at all
        }
      }

      // Render cursor body - use image if available, otherwise use color
      if (
        player.image &&
        (imageCacheRef.current.has(player.image) ||
          imageCache.has(player.image))
      ) {
        // Use cached image (check ref first, then state)
        const img =
          imageCacheRef.current.get(player.image) ||
          imageCache.get(player.image)!;
        console.log(
          "Rendering player with image:",
          player.name,
          player.image.substring(0, 50) + "..."
        );
        try {
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, cursorRadius, 0, 2 * Math.PI);
          ctx.clip();

          // Calculate aspect ratio to avoid stretching
          const imgAspectRatio = img.width / img.height;
          const targetSize = cursorRadius * 2;
          let drawWidth = targetSize;
          let drawHeight = targetSize;
          let drawX = x - cursorRadius;
          let drawY = y - cursorRadius;

          // Maintain aspect ratio
          if (imgAspectRatio > 1) {
            // Image is wider than tall
            drawHeight = targetSize / imgAspectRatio;
            drawY = y - drawHeight / 2;
          } else {
            // Image is taller than wide
            drawWidth = targetSize * imgAspectRatio;
            drawX = x - drawWidth / 2;
          }

          ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
          ctx.restore();
        } catch (error) {
          console.error("Error drawing image:", error);
          // Fallback to color circle
          ctx.beginPath();
          ctx.arc(x, y, cursorRadius, 0, 2 * Math.PI);
          ctx.fillStyle = color;
          ctx.fill();
        }
      } else {
        // No image or image not loaded yet, use color circle
        if (player.image) {
          console.log(
            "Player has image but not cached:",
            player.name,
            player.image.substring(0, 50) + "..."
          );
          // Try to load the image if it's not cached
          if (
            !imageCacheRef.current.has(player.image) &&
            !imageCache.has(player.image)
          ) {
            loadImage(player.image).catch(console.error);
          }
        }
        ctx.beginPath();
        ctx.arc(x, y, cursorRadius, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
      }

      // Reset alpha
      ctx.globalAlpha = 1;

      // Border color based on player status (IT status takes priority)
      if (isIt) {
        // "It" player - red border (highest priority)
        ctx.strokeStyle = CONSTANTS.UI.IT_PLAYER_COLOR;
        ctx.lineWidth = CONSTANTS.RENDERING.PLAYER_BORDER_WIDTH + 1;
      } else if (player.id === currentPlayerId) {
        // Current player - green border (only if not "it")
        ctx.strokeStyle = CONSTANTS.UI.CURRENT_PLAYER_COLOR;
        ctx.lineWidth = CONSTANTS.RENDERING.PLAYER_BORDER_WIDTH + 1;
      } else {
        // Other non-"it" players get theme-based border
        const theme = getTheme();
        const borderColor = theme === "dark" ? "#ffffff" : "#000000";
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = CONSTANTS.RENDERING.PLAYER_BORDER_WIDTH;
      }
      ctx.stroke();

      // Visual effects for slowed players (stun is now handled independently)

      if (slowed) {
        // Draw slow effect - blue speed lines
        ctx.strokeStyle = "#0066ff";
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const startX = x + Math.cos(angle) * cursorRadius;
          const startY = y + Math.sin(angle) * cursorRadius;
          const endX = x + Math.cos(angle) * (cursorRadius + 12);
          const endY = y + Math.sin(angle) * (cursorRadius + 12);

          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
        }
      }

      // "IT" indicator - now handled by red name color

      // Power-up text removed - visual effects are shown in the overlay instead

      // Player name - red for "it" player, green for current player, gray for others
      ctx.font = `${CONSTANTS.RENDERING.PLAYER_NAME_FONT_SIZE}px Arial`;
      if (isIt) {
        ctx.fillStyle = CONSTANTS.UI.IT_PLAYER_COLOR; // Red for "it" player (highest priority)
      } else if (player.id === currentPlayerId) {
        ctx.fillStyle = CONSTANTS.UI.CURRENT_PLAYER_COLOR; // Green for current player (only if not "it")
      } else {
        ctx.fillStyle = CONSTANTS.UI.OTHER_PLAYER_COLOR; // Gray for others
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(name, x, y + CONSTANTS.RENDERING.PLAYER_NAME_OFFSET_Y);
    },
    [currentPlayerId]
  );

  const renderPoofAnimation = (
    ctx: CanvasRenderingContext2D,
    anim: {
      id: string;
      x: number;
      y: number;
      color: string;
      startTime: number;
    }
  ) => {
    const elapsed = Date.now() - anim.startTime;
    const progress = Math.min(
      elapsed / CONSTANTS.RENDERING.POOF_ANIMATION_DURATION_MS,
      1
    );

    if (progress >= 1) return;

    const alpha = 1 - progress;
    const scale =
      CONSTANTS.ANIMATIONS.POOF_SCALE_MIN +
      progress *
        (CONSTANTS.ANIMATIONS.POOF_SCALE_MAX -
          CONSTANTS.ANIMATIONS.POOF_SCALE_MIN);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(anim.x, anim.y);
    ctx.scale(scale, scale);

    // Draw poof particles
    for (let i = 0; i < CONSTANTS.ANIMATIONS.POOF_PARTICLES; i++) {
      const angle = (i / CONSTANTS.ANIMATIONS.POOF_PARTICLES) * Math.PI * 2;
      const distance = progress * CONSTANTS.ANIMATIONS.POOF_BURST_RADIUS;
      const particleX = Math.cos(angle) * distance;
      const particleY = Math.sin(angle) * distance;

      ctx.beginPath();
      ctx.arc(
        particleX,
        particleY,
        CONSTANTS.ANIMATIONS.POOF_PARTICLE_SIZE,
        0,
        2 * Math.PI
      );
      ctx.fillStyle = anim.color;
      ctx.fill();
    }

    // Draw main poof circle (smaller)
    ctx.beginPath();
    ctx.arc(0, 0, 4 * (1 - progress), 0, 2 * Math.PI); // Smaller main circle
    ctx.fillStyle = anim.color;
    ctx.fill();

    ctx.restore();
  };

  const renderMissAnimation = (
    ctx: CanvasRenderingContext2D,
    anim: {
      id: string;
      x: number;
      y: number;
      startTime: number;
    }
  ) => {
    const elapsed = Date.now() - anim.startTime;
    const progress = Math.min(
      elapsed / CONSTANTS.RENDERING.MISS_ANIMATION_DURATION_MS,
      1
    );

    if (progress >= 1) return;

    const alpha = 1 - progress;
    const scale =
      CONSTANTS.ANIMATIONS.MISS_SCALE_MIN +
      progress *
        (CONSTANTS.ANIMATIONS.MISS_SCALE_MAX -
          CONSTANTS.ANIMATIONS.MISS_SCALE_MIN);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(anim.x, anim.y);
    ctx.scale(scale, scale);

    // Draw visual miss effect - red burst with particles (scaled for 48px players)
    const burstRadius = 12; // Increased from 8 for larger players
    const particleCount = 12; // Increased from 8 for more particles

    // Main burst circle
    ctx.beginPath();
    ctx.arc(0, 0, burstRadius * (1 - progress), 0, 2 * Math.PI);
    ctx.fillStyle = "#ef4444";
    ctx.fill();

    // Burst particles
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const distance = progress * 24; // Increased from 15 for larger spread
      const particleX = Math.cos(angle) * distance;
      const particleY = Math.sin(angle) * distance;

      ctx.beginPath();
      ctx.arc(particleX, particleY, 3 * (1 - progress), 0, 2 * Math.PI); // Increased from 2
      ctx.fillStyle = "#ff6666";
      ctx.fill();
    }

    // Outer ring effect
    ctx.beginPath();
    ctx.arc(0, 0, burstRadius + progress * 16, 0, 2 * Math.PI); // Increased from 10
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3; // Increased from 2
    ctx.globalAlpha = alpha * 0.5;
    ctx.stroke();

    ctx.restore();
  };

  const renderPowerUpCollectionAnimation = (
    ctx: CanvasRenderingContext2D,
    anim: {
      id: string;
      x: number;
      y: number;
      type: string;
      startTime: number;
    }
  ) => {
    const elapsed = Date.now() - anim.startTime;
    const progress = Math.min(elapsed / 1000, 1); // 1 second animation

    if (progress >= 1) return;

    const alpha = 1 - progress;
    const scale = 1 + progress * 2; // Grow from 1x to 3x

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(anim.x, anim.y);
    ctx.scale(scale, scale);

    // Draw collection effect (sparkles)
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const distance = progress * 20;
      const sparkleX = Math.cos(angle) * distance;
      const sparkleY = Math.sin(angle) * distance;

      ctx.beginPath();
      ctx.arc(sparkleX, sparkleY, 2, 0, 2 * Math.PI);
      ctx.fillStyle = "#ffd700"; // Gold color
      ctx.fill();
    }

    // Draw center effect
    ctx.beginPath();
    ctx.arc(0, 0, 5 * (1 - progress), 0, 2 * Math.PI);
    ctx.fillStyle = "#ffd700";
    ctx.fill();

    ctx.restore();
  };

  const renderGameStatus = (ctx: CanvasRenderingContext2D) => {
    // Connection status indicator
    if (!isConnected) {
      ctx.font = "12px Arial, sans-serif";
      ctx.fillStyle = "#ef4444";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Disconnected", CONSTANTS.RENDERING.VIRTUAL_WIDTH / 2, 40);
    }
  };

  const renderCooldownAnimation = (
    ctx: CanvasRenderingContext2D,
    anim: {
      playerId: string;
      startTime: number;
      duration: number;
    }
  ) => {
    const elapsed = Date.now() - anim.startTime;
    const progress = Math.min(elapsed / anim.duration, 1);

    if (progress >= 1) return;

    // Find the current player position for this cooldown animation
    const player = players.find((p) => p.id === anim.playerId);
    if (!player) return;

    const currentX = player.position.x;
    const currentY = player.position.y;
    const radius = CONSTANTS.RENDERING.COOLDOWN_RADIUS;

    // Background circle (empty)
    ctx.strokeStyle = CONSTANTS.RENDERING.COOLDOWN_BACKGROUND_COLOR;
    ctx.lineWidth = CONSTANTS.RENDERING.COOLDOWN_LINE_WIDTH;
    ctx.beginPath();
    ctx.arc(currentX, currentY, radius, 0, 2 * Math.PI);
    ctx.stroke();

    // Progress circle (filling up)
    ctx.strokeStyle = CONSTANTS.RENDERING.COOLDOWN_PROGRESS_COLOR;
    ctx.lineWidth = CONSTANTS.RENDERING.COOLDOWN_LINE_WIDTH;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(
      currentX,
      currentY,
      radius,
      -Math.PI / 2,
      -Math.PI / 2 + 2 * Math.PI * progress
    );
    ctx.stroke();
  };

  const renderStunAnimation = (
    ctx: CanvasRenderingContext2D,
    anim: {
      playerId: string;
      startTime: number;
      duration: number;
    }
  ) => {
    const elapsed = Date.now() - anim.startTime;
    const progress = Math.min(elapsed / anim.duration, 1);

    if (progress >= 1) return;

    // Find the current player position for this stun animation
    const player = players.find((p) => p.id === anim.playerId);
    if (!player) return;

    const currentX = player.position.x;
    const currentY = player.position.y;
    const cursorRadius = CONSTANTS.RENDERING.PLAYER_RADIUS;
    const stunRadius = cursorRadius + 8;

    // Pulsing red circle effect
    const pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.01); // Fast pulsing
    ctx.beginPath();
    ctx.arc(currentX, currentY, stunRadius * pulse, 0, 2 * Math.PI);
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  useEffect(() => {
    renderFrame();
  }, [renderFrame]);

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className={`absolute inset-0 ${
          hasJoinedGame ? "cursor-none" : "cursor-default"
        }`}
        style={{ imageRendering: "pixelated" }}
        onClick={handleCanvasClick}
      />
    </div>
  );
};
