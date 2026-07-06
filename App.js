import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, StatusBar, Dimensions, Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHIP_WIDTH = 60;
const SHIP_HEIGHT = 80;
const ASTEROID_SIZE = 48; 

const HIGH_SCORE_KEY = '@SpaceEscapeRunner:HighScore';

export default function App() {
  // Navigation State: 'START' or 'PLAYING'
  const [gameState, setGameState] = useState('START');
  
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [asteroidY, setAsteroidY] = useState(-50);
  const [asteroidX, setAsteroidX] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);

  const animatedShipX = useRef(new Animated.Value(0)).current;
  const shipXRef = useRef(0);

  const MOVE_STEP = 45; 
  const VIEWPORT_PADDING = 24;
  
  // Guardrails to lock components within screen borders
  const maxAsteroidMovement = (SCREEN_WIDTH - VIEWPORT_PADDING * 2 - ASTEROID_SIZE) / 2;
  const maxShipMovement = (SCREEN_WIDTH - VIEWPORT_PADDING * 2 - SHIP_WIDTH) / 2;

  const FALL_SPEED = 6;      
  const FRAME_RATE = 1000 / 60; 

  const getRandomXPosition = () => {
    const randomSign = Math.random() < 0.5 ? -1 : 1;
    return Math.random() * maxAsteroidMovement * randomSign;
  };

  // Check and save permanent records
  const checkAndSaveHighScore = async (finalScore) => {
    if (finalScore > highScore) {
      try {
        setHighScore(finalScore);
        await AsyncStorage.setItem(HIGH_SCORE_KEY, finalScore.toString());
      } catch (e) { console.log(e); }
    }
  };

  const resetGame = () => {
    setScore(0);
    setIsGameOver(false);
    setAsteroidY(-50);
    setAsteroidX(getRandomXPosition());
    shipXRef.current = 0;
    animatedShipX.setValue(0);
  };

  const startGame = () => {
    resetGame();
    setGameState('PLAYING'); 
  };

  const exitToMainMenu = () => {
    setIsGameOver(false);
    setGameState('START'); 
  };

  // Load record on boot setup
  useEffect(() => {
    const loadHighScore = async () => {
      try {
        const savedScore = await AsyncStorage.getItem(HIGH_SCORE_KEY);
        if (savedScore !== null) setHighScore(parseInt(savedScore, 10));
      } catch (e) { console.log(e); }
    };
    loadHighScore();
    setAsteroidX(getRandomXPosition());
  }, []);

  // --- ENGINE GAME LOOP WITH TIGHT HITBOX COORD CHECKERS ---
  useEffect(() => {
    if (gameState !== 'PLAYING' || isGameOver) return;

    const gameTimer = setInterval(() => {
      setAsteroidY((currentY) => {
        const nextY = currentY + FALL_SPEED;

        // 1. ASTEROID HITBOX (Padded inward for accurate circle tracking)
        const ASTEROID_PADDING = 4;
        const asteroidLeft = asteroidX - ASTEROID_SIZE / 2 + ASTEROID_PADDING;
        const asteroidRight = asteroidX + ASTEROID_SIZE / 2 - ASTEROID_PADDING;
        const asteroidTop = nextY + ASTEROID_PADDING;
        const asteroidBottom = nextY + ASTEROID_SIZE - ASTEROID_PADDING;

        // 2. SPACESHIP HITBOX (Tucked in heavily to ignore empty corner space)
        const shipViewportHeight = SCREEN_HEIGHT - 250; 
        const HORIZONTAL_PADDING = 12; // Shaves off empty wing borders
        const VERTICAL_PADDING = 14;   // Shaves off empty space around tip nose cone
        
        const shipLeft = shipXRef.current - SHIP_WIDTH / 2 + HORIZONTAL_PADDING;
        const shipRight = shipXRef.current + SHIP_WIDTH / 2 - HORIZONTAL_PADDING;
        const shipTop = shipViewportHeight - SHIP_HEIGHT + VERTICAL_PADDING;
        const shipBottom = shipViewportHeight;

        // AABB Structural Overlap Evaluation
        if (
          asteroidRight >= shipLeft &&
          asteroidLeft <= shipRight &&
          asteroidBottom >= shipTop &&
          asteroidTop <= shipBottom
        ) {
          setIsGameOver(true);
          clearInterval(gameTimer);
          checkAndSaveHighScore(score); 
          return currentY; 
        }

        if (nextY > SCREEN_HEIGHT - 250) {
          setAsteroidX(getRandomXPosition());
          setScore((currentScore) => currentScore + 1);
          return -50; 
        }

        return nextY;
      });
    }, FRAME_RATE);

    return () => clearInterval(gameTimer);
  }, [gameState, isGameOver, asteroidX, score, highScore]);

  const moveShipSmoothly = (targetX) => {
    Animated.spring(animatedShipX, {
      toValue: targetX,
      friction: 6,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const moveLeft = () => {
    if (isGameOver) return;
    let nextX = shipXRef.current - MOVE_STEP;
    if (nextX < -maxShipMovement) nextX = -maxShipMovement;
    shipXRef.current = nextX;
    moveShipSmoothly(nextX);
  };

  const moveRight = () => {
    if (isGameOver) return;
    let nextX = shipXRef.current + MOVE_STEP;
    if (nextX > maxShipMovement) nextX = maxShipMovement;
    shipXRef.current = nextX;
    moveShipSmoothly(nextX);
  };

  return (
    <LinearGradient colors={['#020617', '#0f172a', '#1e1b4b']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020617" />
      
      {/* ==================== 1. MAIN MENU SCREEN ==================== */}
      {gameState === 'START' && (
        <View style={styles.menuContainer}>
          <View style={styles.menuHeaderZone}>
            <Text style={styles.menuTitle}>SPACE ESCAPE</Text>
            <Text style={styles.menuSubtitle}>VECTOR RUNNER</Text>
          </View>

          <View style={[styles.spaceshipContainer, { marginVertical: 40, transform: [{ scale: 1.2 }] }]}>
            <View style={styles.noseCone} />
            <View style={styles.shipBody}><View style={styles.cockpitReflect} /></View>
            <View style={styles.leftWingPanel} /><View style={styles.rightWingPanel} />
            <View style={styles.thrusterFlameGlow} />
          </View>

          <View style={styles.menuScoreBoard}>
            <Text style={styles.menuScoreLabel}>CURRENT ALL-TIME RECORD</Text>
            <Text style={styles.menuScoreValue}>🥇 {highScore} ASTEROIDS</Text>
          </View>

          <TouchableOpacity style={styles.menuLaunchButton} onPress={startGame} activeOpacity={0.8}>
            <Text style={styles.menuLaunchButtonText}>LAUNCH MISSION</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ==================== 2. PLAY SCREEN VIEWPORT ==================== */}
      {gameState === 'PLAYING' && (
        <View style={styles.playContainer}>
          <View style={styles.dashboardContainer}>
            <View style={styles.scoreSubBox}>
              <Text style={styles.scoreLabel}>EVADED</Text>
              <Text style={styles.scoreValue}>{score}</Text>
            </View>
            
            <TouchableOpacity style={styles.endButton} onPress={exitToMainMenu}>
              <Text style={styles.endButtonText}>END RUN ✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.gameViewport}>
            {/* SPHERICAL DETAILED OBSTACLE */}
            <View style={[styles.asteroidCircle, { transform: [{ translateX: asteroidX }, { translateY: asteroidY }] }]}>
              <View style={styles.asteroidInnerShadow} />
              <View style={styles.asteroidHighlightGlow} />
              <View style={styles.craterSpec1} />
              <View style={styles.craterSpec2} />
              <View style={styles.craterSpec3} />
            </View>

            {/* SMOOTH ANIMATED SPACESHIP */}
            <Animated.View style={[styles.spaceshipContainer, { transform: [{ translateX: animatedShipX }] }]}>
              <View style={styles.noseCone} />
              <View style={styles.shipBody}><View style={styles.cockpitReflect} /></View>
              <View style={styles.leftWingPanel} /><View style={styles.rightWingPanel} />
              <View style={styles.thrusterFlameGlow} />
            </Animated.View>

            {/* LOSS BANNER OVERLAY CARD */}
            {isGameOver && (
              <View style={styles.gameOverOverlay}>
                <View style={styles.gameOverCard}>
                  <Text style={styles.gameOverText}>HULL DESTROYED</Text>
                  <Text style={styles.finalScoreText}>SCORE ACQUIRED: {score}</Text>
                  {score > highScore && <Text style={styles.newRecordText}>🔥 NEW HIGH SCORE SAVED! 🔥</Text>}
                  
                  <TouchableOpacity style={[styles.restartButton, { marginBottom: 12 }]} onPress={resetGame}>
                    <Text style={styles.restartButtonText}>RE-DEPLOY SHIP</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={[styles.restartButton, { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#475569' }]} onPress={exitToMainMenu}>
                    <Text style={[styles.restartButtonText, { color: '#94a3b8' }]}>RETURN TO CORE</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          <View style={styles.controlsContainer}>
            <TouchableOpacity style={styles.controlButton} onPress={moveLeft} activeOpacity={0.7}>
              <Text style={styles.controlButtonText}>◀ STEER LEFT</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton} onPress={moveRight} activeOpacity={0.7}>
              <Text style={styles.controlButtonText}>STEER RIGHT ▶</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  menuContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  menuHeaderZone: {
    alignItems: 'center',
  },
  menuTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: '#38bdf8',
    letterSpacing: 3,
    textAlign: 'center',
    textShadowColor: 'rgba(56, 189, 248, 0.5)',
    textShadowOffset: { width: 0, height: 6 },
    textShadowRadius: 15,
  },
  menuSubtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: 6,
    marginTop: 6,
  },
  menuScoreBoard: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    width: '100%',
    marginBottom: 40,
  },
  menuScoreLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  menuScoreValue: {
    color: '#f59e0b',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 4,
  },
  menuLaunchButton: {
    backgroundColor: '#38bdf8',
    paddingVertical: 18,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  menuLaunchButtonText: {
    color: '#020617',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 2,
  },
  playContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 25,
    paddingHorizontal: 20,
  },
  dashboardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  scoreSubBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.6)', 
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#38bdf8', 
  },
  endButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  endButtonText: {
    color: '#ef4444',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
  },
  gameViewport: {
    width: '100%',
    flex: 1,              
    marginVertical: 15,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: 'rgba(15, 23, 42, 0.5)', 
    alignItems: 'center',
    justifyContent: 'flex-end', 
    paddingBottom: 12,
    overflow: 'hidden',        
    position: 'relative',
  },
  asteroidCircle: {
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
    backgroundColor: '#475569', 
    borderRadius: ASTEROID_SIZE / 2, 
    position: 'absolute',
    top: 0,
    overflow: 'hidden', 
    borderWidth: 1,
    borderColor: '#334155',
  },
  asteroidInnerShadow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1e293b',
    opacity: 0.6,
    borderRadius: ASTEROID_SIZE / 2,
    marginTop: 8, 
    marginLeft: 4,
  },
  asteroidHighlightGlow: {
    position: 'absolute',
    top: 3,
    left: 5,
    width: 14,
    height: 7,
    backgroundColor: '#94a3b8', 
    borderRadius: 8,
    opacity: 0.4,
    transform: [{ rotate: '-15deg' }],
  },
  craterSpec1: {
    position: 'absolute',
    top: 14,
    left: 12,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0f172a',
    opacity: 0.4,
    borderBottomWidth: 1,
    borderBottomColor: '#64748b', 
  },
  craterSpec2: {
    position: 'absolute',
    bottom: 12,
    right: 10,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0f172a',
    opacity: 0.4,
    borderBottomWidth: 1,
    borderBottomColor: '#64748b',
  },
  craterSpec3: {
    position: 'absolute',
    top: 8,
    right: 12,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0f172a',
    opacity: 0.3,
  },
  spaceshipContainer: {
    width: SHIP_WIDTH,
    height: SHIP_HEIGHT,
    alignItems: 'center',
    position: 'relative', 
  },
  shipBody: {
    width: 20,
    height: 50,
    backgroundColor: '#f8fafc', 
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center',
    zIndex: 2,
  },
  cockpitReflect: {
    width: 8,
    height: 18,
    backgroundColor: '#0284c7', 
    borderRadius: 4,
    marginTop: 10,
    borderLeftWidth: 2,
    borderLeftColor: '#38bdf8', 
  },
  noseCone: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 20,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#cbd5e1', 
    zIndex: 3,
  },
  leftWingPanel: {
    position: 'absolute',
    bottom: 8,
    left: 4,
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderLeftWidth: 16,
    borderTopWidth: 28,
    borderLeftColor: 'transparent',
    borderTopColor: '#38bdf8', 
    zIndex: 1,
  },
  rightWingPanel: {
    position: 'absolute',
    bottom: 8,
    right: 4,
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderRightWidth: 16,
    borderTopWidth: 28,
    borderRightColor: 'transparent',
    borderTopColor: '#38bdf8', 
    zIndex: 1,
  },
  thrusterFlameGlow: {
    width: 8,
    height: 22,
    backgroundColor: '#f59e0b', 
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    position: 'absolute',
    bottom: -14, 
    zIndex: 1,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  controlButton: {
    backgroundColor: '#0f172a',
    paddingVertical: 16,
    borderRadius: 16,
    width: '48%', 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  controlButtonText: {
    color: '#38bdf8',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 1.5,
  },
  gameOverOverlay: {
    ...StyleSheet.absoluteFillObject, 
    backgroundColor: 'rgba(2, 6, 23, 0.85)', 
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100, 
    padding: 20,
  },
  gameOverCard: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 25,
    alignItems: 'center',
    width: '90%',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  gameOverText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#ef4444', 
    letterSpacing: 2,
    marginBottom: 8,
  },
  finalScoreText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 4,
  },
  newRecordText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f59e0b',
    marginBottom: 15,
  },
  restartButton: {
    backgroundColor: '#38bdf8', 
    paddingVertical: 14,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  restartButtonText: {
    color: '#020617',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 1,
  },
});