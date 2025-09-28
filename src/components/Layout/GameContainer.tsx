"use client";

/**
 * GameContainer component for the main game layout
 * Phase 2: Core game logic, player management, and tag mechanics
 * PRESERVES original Phase 1 UI/UX design
 */

import React, { useEffect, useRef, useState, useCallback } from "react";
import { GameCanvas } from "@/components/Game/GameCanvas";
import { GameUI } from "@/components/Game/GameUI";
import { ResponsiveWrapper } from "@/components/Layout/ResponsiveWrapper";
import { useSocket } from "@/hooks/useSocket";
import { useMousePosition } from "@/hooks/useMousePosition";
import { useTouchPosition } from "@/hooks/useTouchPosition";
import { usePerformance } from "@/hooks/usePerformance";
import { useRoundSystem } from "@/hooks/useRoundSystem";
import { CONSTANTS } from "@/lib/constants";
import { useEffects } from "@/hooks/useEffects";
import { useAudio } from "@/hooks/useAudio";
import { RoundTimer } from "@/components/Game/RoundTimer";
import { RoundEndScreen } from "@/components/Game/RoundEndScreen";
import { StatisticsDisplay } from "@/components/Game/StatisticsDisplay";
import { GameEndScreen } from "@/components/Game/GameEndScreen";

export const GameContainer: React.FC = () => {
  const {
    players,
    powerUps,
    emitPlayerMove,
    isConnected,
    selfId,
    joinGame,
    emitPlayerClick,
  } = useSocket();
  const [canvasRef, setCanvasRef] = useState<
    React.RefObject<HTMLCanvasElement>
  >(React.createRef());
  const [hasStarted, setHasStarted] = useState(false);
  const [afkWarning, setAfkWarning] = useState(false);
  const [afkCountdown, setAfkCountdown] = useState(0);
  const [playerName, setPlayerName] = useState("");
  const [playerImage, setPlayerImage] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scaling, setScaling] = useState<any>(null);

  // Phase 3 enhancements
  const { triggerScreenShake, createExplosion } = useEffects();
  
  // Audio system
  useAudio();
  
  // Round system
  const {
    roundState,
    roundTimer,
    playerStats,
    warning,
    isRoundActive,
    isBreakActive,
    winner,
    roundSummary,
    gameEndData,
    finalStats,
    isGameEnd,
    restartError,
    onPlayAgain,
    onReturnToLobby,
  } = useRoundSystem();

  // Only track mouse position after joining the game
  const shouldTrackMouse = hasStarted;
  const mousePosition = useMousePosition(canvasRef, shouldTrackMouse, scaling);

  // Phase 3: Touch position tracking for mobile
  const { position: touchPosition, isTouching } = useTouchPosition(
    canvasRef,
    shouldTrackMouse,
    scaling
  );
  const {
    metrics,
    updatePing,
    updatePlayersOnline,
    startGameTimer,
    recordTagAttempt,
    recordSuccessfulTag,
  } = usePerformance();

  // Detect mobile device
  const isMobile = useCallback(() => {
    // Check if we're on the client side
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return false;
    }
    
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
           (window.innerWidth <= 768 && window.innerHeight <= 1024);
  }, []);

  // Handle fullscreen for mobile
  const requestFullscreen = useCallback(async () => {
    if (!isMobile()) return;

    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else if ((document.documentElement as any).webkitRequestFullscreen) {
        await (document.documentElement as any).webkitRequestFullscreen();
        setIsFullscreen(true);
      } else if ((document.documentElement as any).msRequestFullscreen) {
        await (document.documentElement as any).msRequestFullscreen();
        setIsFullscreen(true);
      }
    } catch (error) {
      console.log('Fullscreen request failed:', error);
    }
  }, [isMobile]);

  // Exit fullscreen
  const exitFullscreen = useCallback(async () => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen();
        setIsFullscreen(false);
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.log('Exit fullscreen failed:', error);
    }
  }, []);


  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).msFullscreenElement
      );
      setIsFullscreen(isCurrentlyFullscreen);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Update players online count
  useEffect(() => {
    updatePlayersOnline(players.length);
  }, [players.length, updatePlayersOnline]);

  // Start game timer when game starts
  useEffect(() => {
    if (hasStarted) {
      startGameTimer();
    }
  }, [hasStarted, startGameTimer]);

  // Debug logging - only when game has started
  useEffect(() => {
    if (hasStarted) {
      console.log("GameContainer Debug:", {
        isConnected,
        selfId,
        playersCount: players.length,
        players: players.map((p) => ({
          id: p.id,
          position: p.position,
          color: p.color,
        })),
        hasStarted,
        mousePosition,
        touchPosition,
        isTouching,
      });
    }
  }, []);

  // Emit position to server only after starting (mouse or touch)
  useEffect(() => {
    if (hasStarted && isConnected) {
      // On mobile devices, prioritize touch position even when not actively touching
      // On desktop, use mouse position
      const isMobileDevice = isMobile();
      const currentPosition = isMobileDevice ? touchPosition : mousePosition;
      
      if (currentPosition && (currentPosition.x !== 0 || currentPosition.y !== 0)) {
        emitPlayerMove(currentPosition);
        // Reset AFK warning when position changes
        setAfkWarning(false);
        setAfkCountdown(0);
      }
    }
  }, [
    hasStarted,
    isConnected,
    mousePosition,
    touchPosition,
    isTouching,
    emitPlayerMove,
  ]);

  // AFK detection - DISABLED FOR TESTING
  // useEffect(() => {
  //   if (!hasStarted) return;

  //   const afkTimer = setInterval(() => {
  //     setAfkCountdown(prev => {
  //       if (prev >= 5) { // 5 seconds warning (at 5s, show warning for remaining 5s)
  //         setAfkWarning(true);
  //       }
  //       if (prev >= 10) { // 10 seconds timeout
  //         setHasStarted(false); // Return to lobby
  //         setAfkWarning(false);
  //         setAfkCountdown(0);
  //         return 0;
  //       }
  //       return prev + 1;
  //     });
  //   }, 1000);

  //   return () => clearInterval(afkTimer);
  // }, [hasStarted]);

  // Generate a random 8-character name
  const generateRandomName = () => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // Handle image upload
  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        // Validate file type
        if (!file.type.startsWith("image/")) {
          alert("Please select an image file");
          return;
        }

        // Validate file size (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
          alert("Image size must be less than 2MB");
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setPlayerImage(result);
        };
        reader.readAsDataURL(file);
      }
    },
    []
  );

  // Remove uploaded image
  const removeImage = useCallback(() => {
    setPlayerImage(null);
  }, []);

  // Handle name input change
  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8);
      setPlayerName(value);
    },
    []
  );

  const handleStartGame = async () => {
    console.log("Starting game...");
    const finalName = playerName.trim() || generateRandomName();
    console.log("Player data:", {
      name: finalName,
      image: playerImage ? "Image present" : "No image",
    });
    
    // Auto-request fullscreen on mobile devices
    if (isMobile()) {
      await requestFullscreen();
    }
    
    joinGame({
      name: finalName,
      deviceFingerprint: "default-fingerprint",
      image: playerImage,
    }); // Join the game first
    setHasStarted(true);
  };

  const handlePlayerClick = (targetPosition: { x: number; y: number }) => {
    if (emitPlayerClick) {
      emitPlayerClick(targetPosition);
    }
  };

  const handlePowerUpClick = (
    powerUpId: string,
    powerUpType: string,
    position: { x: number; y: number }
  ) => {
    if (emitPlayerClick) {
      // Use the same socket mechanism as player clicks but with power-up data
      emitPlayerClick(position, { powerUpId, powerUpType });
    }
  };

  // Phase 3: Enhanced event handling
  // Audio effects are handled by useEffects hook

  return (
    <ResponsiveWrapper>
      <div
        className={`min-h-screen w-full bg-white dark:bg-gray-900 ${
          hasStarted ? "cursor-none" : "cursor-default"
        }`}
      >
        {/* Responsive Game Area - Scales to fit screen while maintaining 16:9 aspect ratio */}
        <div 
          className={`relative bg-black rounded-lg transition-all duration-300 ${
            hasStarted ? "blur-0 cursor-none" : "blur-sm cursor-default"
          }`}
          style={{
            width: '100vw',
            height: '100vh',
            maxWidth: '100vw',
            maxHeight: '100vh',
            aspectRatio: '3/2', // 16:9 aspect ratio
            margin: '0 auto'
          }}
        >
          <GameCanvas
            width={0} // Will be calculated responsively
            height={0} // Will be calculated responsively
            players={players}
            powerUps={powerUps}
            currentPlayerId={selfId || undefined}
            hasJoinedGame={hasStarted}
            isConnected={isConnected}
            onCanvasRef={setCanvasRef}
            onPlayerClick={handlePlayerClick}
            onPowerUpClick={handlePowerUpClick}
            onScalingChange={setScaling}
          />
          <GameUI
            players={players}
            currentPlayerId={selfId || undefined}
            gameStatus={players.length >= 3 ? "playing" : "waiting"}
            isConnected={isConnected}
          />
          
          {/* Round System Components */}
          {hasStarted && (
            <>
              {/* Round Timer / Break Countdown */}
              <RoundTimer
                roundState={roundState}
                roundTimer={roundTimer}
                warning={warning}
              />
              
              {/* Statistics Display - Only show between rounds */}
              {(roundState?.status === 'break' || roundState?.status === 'finished') && (
                <div className="absolute top-4 right-4 z-40">
                  <StatisticsDisplay
                    playerStats={playerStats}
                    currentPlayerId={selfId || undefined}
                  />
                </div>
              )}
            </>
          )}
        </div>

      {/* AFK Warning with Quick Fade Animation */}
      {afkWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 animate-fade-in">
          <div className="bg-red-600 text-white p-6 rounded-lg shadow-2xl text-center">
            <h2 className="text-xl font-bold mb-2">⚠️ AFK Warning</h2>
            <p className="mb-4">
              You will be removed in {10 - afkCountdown} seconds
            </p>
            <p className="text-sm">Move your mouse to stay in the game!</p>
          </div>
        </div>
      )}

      {/* Round End Screen */}
      {hasStarted && !isGameEnd && (
        <RoundEndScreen
          roundState={roundState}
          playerStats={playerStats}
          winner={winner}
          roundSummary={roundSummary}
        />
      )}

      {/* Game End Screen */}
      {hasStarted && isGameEnd && (
        <GameEndScreen
          gameEndData={gameEndData}
          finalStats={finalStats}
          restartError={restartError}
          currentPlayerCount={players.length}
          onPlayAgain={onPlayAgain}
          onReturnToLobby={onReturnToLobby}
        />
      )}

      {/* Floating Modal - Responsive for all screen sizes */}
      {!hasStarted ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 mx-2 sm:mx-4 border border-gray-200 dark:border-gray-700 w-full max-w-6xl max-h-[95vh] overflow-y-auto">
              {/* Game Title */}
              <div className="text-center mb-4 sm:mb-6">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">
                  Cursor Tag Game
                </h1>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                  Real-time multiplayer tag game
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-4 p-2 sm:p-4">
                <div>
                  {/* How to Play */}
                  <div className="p-3 sm:p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg mb-4 sm:mb-6">
                    <div className="flex items-center space-x-2 mb-2 sm:mb-3">
                      <svg
                        className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-xs sm:text-sm font-medium text-blue-900 dark:text-blue-100">
                        How to Play
                      </span>
                    </div>
                    <div className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
                      <div>• Move cursor to navigate</div>
                      <div>• Click players to tag</div>
                      <div>• 3+ players needed</div>
                    </div>
                  </div>

                  {/* Game Status */}
                  <div className="space-y-2 sm:space-y-4 mb-4 sm:mb-6">
                    {/* Connection Status */}
                    <div className="flex items-center justify-between p-2 sm:p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            isConnected ? "bg-green-500" : "bg-red-500"
                          }`}
                        />
                        <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                          <span className="hidden sm:inline">{isConnected ? "Connected" : "Disconnected"}</span>
                          <span className="sm:hidden">{isConnected ? "✓" : "✗"}</span>
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
                        {isConnected ? "Ready" : "Connecting..."}
                      </div>
                    </div>

                    {/* Player Count */}
                    <div className="flex items-center justify-between p-2 sm:p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <svg
                          className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900 dark:text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                        </svg>
                        <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                          <span className="hidden sm:inline">Players Online</span>
                          <span className="sm:hidden">Players</span>
                        </span>
                      </div>
                      <div className="flex items-center space-x-1 sm:space-x-2">
                        <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                          {players.length}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:inline">
                          / 20 max
                        </span>
                      </div>
                    </div>

                    {/* Mobile Fullscreen Status */}
                    {isMobile() && (
                      <div className="flex items-center justify-between p-2 sm:p-3 bg-gray-100 dark:bg-gray-700 rounded-lg col-span-1 sm:col-span-2">
                        <div className="flex items-center space-x-2">
                          <svg
                            className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900 dark:text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                          </svg>
                          <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                            <span className="hidden sm:inline">Fullscreen</span>
                            <span className="sm:hidden">FS</span>
                          </span>
                        </div>
                        <div className="flex items-center space-x-1 sm:space-x-2">
                          <span className={`text-xs sm:text-sm font-bold ${
                            isFullscreen 
                              ? "text-green-600 dark:text-green-400" 
                              : "text-yellow-600 dark:text-yellow-400"
                          }`}>
                            <span className="hidden sm:inline">{isFullscreen ? "Active" : "Recommended"}</span>
                            <span className="sm:hidden">{isFullscreen ? "✓" : "!"}</span>
                          </span>
                          {!isFullscreen && (
                            <button
                              onClick={requestFullscreen}
                              className="text-xs bg-blue-600 text-white px-1 sm:px-2 py-1 rounded hover:bg-blue-700"
                            >
                              <span className="hidden sm:inline">Enable</span>
                              <span className="sm:hidden">+</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Player ID */}
                    <div className="flex items-center justify-between p-2 sm:p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <svg
                          className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900 dark:text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                        </svg>
                        <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                          <span className="hidden sm:inline">Your Player ID</span>
                          <span className="sm:hidden">ID</span>
                        </span>
                      </div>
                      <div
                        className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-1 sm:px-2 py-1 rounded truncate"
                        title={selfId || "Loading..."}
                      >
                        {selfId ? selfId.slice(0, 6) + "..." : "Loading..."}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 sm:space-y-4">
                  {/* Performance Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    {/* FPS Status */}
                    <div className="flex items-center justify-between p-2 sm:p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <svg
                          className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900 dark:text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                        </svg>
                        <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                          FPS
                        </span>
                      </div>
                      <div
                        className={`text-sm font-bold ${
                          metrics.fps >= 55
                            ? "text-green-600 dark:text-green-400"
                            : metrics.fps >= 30
                            ? "text-yellow-600 dark:text-yellow-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {metrics.fps}
                      </div>
                    </div>

                    {/* Ping Status */}
                    <div className="flex items-center justify-between p-2 sm:p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <svg
                          className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900 dark:text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                        </svg>
                        <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                          Ping
                        </span>
                      </div>
                      <div
                        className={`text-sm font-bold ${
                          metrics.ping <= 50
                            ? "text-green-600 dark:text-green-400"
                            : metrics.ping <= 100
                            ? "text-yellow-600 dark:text-yellow-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {metrics.ping}ms
                      </div>
                    </div>
                  </div>

                  {/* Current Session Stats */}
                  <div className="p-2 sm:p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2 sm:mb-3">
                      <svg
                        className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900 dark:text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path
                          fillRule="evenodd"
                          d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                        <span className="hidden sm:inline">Current Session</span>
                        <span className="sm:hidden">Session</span>
                      </span>
                    </div>
                    <div className="space-y-1 sm:space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                          <span className="hidden sm:inline">Tag Attempts:</span>
                          <span className="sm:hidden">Attempts:</span>
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-orange-600 dark:text-orange-400">
                          {metrics.tagAttempts}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                          <span className="hidden sm:inline">Successful Tags:</span>
                          <span className="sm:hidden">Hits:</span>
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-green-600 dark:text-green-400">
                          {metrics.successfulTags}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                          Accuracy:
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-cyan-600 dark:text-cyan-400">
                          {metrics.tagAccuracy.toFixed(1)}%
                        </span>
                      </div>
                      {metrics.averageReactionTime > 0 && (
                        <div className="flex justify-between">
                          <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                            <span className="hidden sm:inline">Avg Reaction:</span>
                            <span className="sm:hidden">Reaction:</span>
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-pink-600 dark:text-pink-400">
                            {metrics.averageReactionTime}ms
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                    {/* Player Name Input */}
                    <div className="space-y-1 sm:space-y-2">
                      <label
                        htmlFor="playerName"
                        className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 text-black dark:text-white"
                      >
                        <span className="hidden sm:inline">Name (Optional)</span>
                        <span className="sm:hidden">Name</span>
                      </label>
                      <input
                        id="playerName"
                        type="text"
                        value={playerName}
                        onChange={handleNameChange}
                        placeholder="Enter name"
                        className="w-full px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        maxLength={8}
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 text-gray-600 dark:text-gray-300">
                        {playerName.length}/8 characters
                      </p>
                    </div>

                    {/* Player Image Upload */}
                    <div className="space-y-1 sm:space-y-2">
                      <label
                        htmlFor="playerImage"
                        className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 text-black dark:text-white"
                      >
                        <span className="hidden sm:inline">Image (Optional)</span>
                        <span className="sm:hidden">Image</span>
                      </label>
                      <div className="space-y-2">
                        {playerImage ? (
                          <div className="relative mx-auto w-16 h-16">
                            <img
                              src={playerImage}
                              alt="Player preview"
                              className="w-16 h-16 object-cover rounded-full border-2 border-gray-300 dark:border-gray-600"
                            />
                            <button
                              type="button"
                              onClick={removeImage}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <label
                            htmlFor="playerImage"
                            className="flex items-center justify-center w-16 h-16 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-full mx-auto cursor-pointer hover:border-gray-400 dark:hover:border-gray-500 transition-colors"
                          >
                            <svg
                              className="w-6 h-6 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                              />
                            </svg>
                          </label>
                        )}
                        <input
                          id="playerImage"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 text-gray-600 dark:text-gray-300">
                        Max 2MB
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Start Button */}
              <button
                onClick={handleStartGame}
                disabled={!isConnected}
                className={`w-full py-2 sm:py-3 px-4 sm:px-6 rounded-lg text-sm sm:text-base font-semibold text-white transition-all duration-200 ${
                  isConnected
                    ? "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-lg hover:shadow-xl"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                {isConnected ? "Start Game" : "Connecting..."}
              </button>
            </div>
          </div>
      ) : null}
      </div>
    </ResponsiveWrapper>
  );
};
