
import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ImageBackground,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { addCoins } from '../services/storage';
import { recordArcadeProgress } from '../services/achievementService';

import { Image } from 'expo-image';

export default function PokemonRunScreen({ navigation }) {

  // ESTADOS DO JOGO

  const [jumping, setJumping] = useState(false);
  const [obstacleX, setObstacleX] = useState(300);
  const [obstacleEmoji, setObstacleEmoji] = useState('🌳');

  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [reward, setReward] = useState(0);

  // ESTADOS DO CHARIZARD

  const [charizardX, setCharizardX] = useState(400);
  const [charizardY, setCharizardY] = useState(100);
  const [charizardVisible, setCharizardVisible] = useState(false);

  // ESTADOS DAS POKÉBOLAS

  const [pokeballX, setPokeballX] = useState(400);
  const [pokeballY, setPokeballY] = useState(180);
  const [pokeballVisible, setPokeballVisible] = useState(false);
  const [pokeballsCollected, setPokeballsCollected] = useState(0);

  const obstacles = ['🌳', '🪨', '🌵', '🪵'];

  // REFERÊNCIAS DO JOGO

  const pikachuY = useRef(new Animated.Value(0)).current;

  const gameActive = useRef(true);
  const jumpingRef = useRef(false);
  const obstacleRef = useRef(300);
  const scoreRef = useRef(0);
  const rewarded = useRef(false);

  // ANIMAÇÃO DE FADE DA TELA DE RESULTADO

  const resultFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (gameOver) {
      resultFade.setValue(0);

      Animated.timing(resultFade, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }).start();
    } else {
      resultFade.setValue(0);
    }
  }, [gameOver]);

  // ANIMAÇÃO DE IMPACTO DO PIKACHU

  const impactScale = useRef(new Animated.Value(1)).current;
  const impactRotation = useRef(new Animated.Value(0)).current;

  // REFERÊNCIAS DO CHARIZARD

  const charizardXRef = useRef(400);
  const charizardYRef = useRef(100);
  const charizardActive = useRef(false);
  const charizardGoingDown = useRef(true);

  // REFERÊNCIAS DAS POKÉBOLAS

  const pokeballXRef = useRef(400);
  const pokeballYRef = useRef(180);
  const pokeballActive = useRef(false);
  const pokeballsRef = useRef(0);

  // CARREGAR RECORDE

  useEffect(() => {
    async function loadBestScore() {
      try {
        const savedScore = await AsyncStorage.getItem(
          '@pokemon_run_record'
        );

        if (savedScore !== null) {
          setBestScore(Number(savedScore));
        }
      } catch (error) {
        console.log('Erro ao carregar recorde:', error);
      }
    }

    loadBestScore();
  }, []);

  // SALVAR NOVO RECORDE

  useEffect(() => {
    async function saveBestScore() {
      if (score > bestScore) {
        setBestScore(score);

        try {
          await AsyncStorage.setItem(
            '@pokemon_run_record',
            String(score)
          );
        } catch (error) {
          console.log('Erro ao salvar recorde:', error);
        }
      }
    }

    saveBestScore();
  }, [score, bestScore]);

  // ANIMAÇÃO DE IMPACTO DO PIKACHU

  function hitObstacle() {
    if (!gameActive.current) return;

    gameActive.current = false;

    Animated.sequence([
      Animated.parallel([
        Animated.timing(impactScale, {
          toValue: 0.8,
          duration: 80,
          useNativeDriver: true,
        }),

        Animated.timing(impactRotation, {
          toValue: 1,
          duration: 80,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(impactScale, {
          toValue: 1.1,
          duration: 80,
          useNativeDriver: true,
        }),

        Animated.timing(impactRotation, {
          toValue: -1,
          duration: 80,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(impactScale, {
          toValue: 1,
          duration: 80,
          useNativeDriver: true,
        }),

        Animated.timing(impactRotation, {
          toValue: 0,
          duration: 80,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setGameOver(true);
    });
  }

  // MOVIMENTAR OBSTÁCULO TERRESTRE

  useEffect(() => {
    if (gameOver) return;

    const interval = setInterval(() => {
      if (!gameActive.current) return;

      const speed = Math.min(
        6 + scoreRef.current * 0.25,
        14
      );

      obstacleRef.current -= speed;

      if (obstacleRef.current < -45) {
        obstacleRef.current = 320;

        scoreRef.current += 1;
        setScore(scoreRef.current);

        const randomObstacle =
          obstacles[Math.floor(Math.random() * obstacles.length)];

        setObstacleEmoji(randomObstacle);
      }

      setObstacleX(obstacleRef.current);

      // VERIFICAR COLETA DE POKÉBOLA

      const pokeballNear =
        pokeballActive.current &&
        pokeballXRef.current < 105 &&
        pokeballXRef.current > 25;

      const pikachuPosition = jumpingRef.current ? 145 : 225;

      const canCollect =
        Math.abs(pokeballYRef.current - pikachuPosition) < 55;

      if (pokeballNear && canCollect) {
        pokeballActive.current = false;
        setPokeballVisible(false);

        pokeballsRef.current += 1;
        setPokeballsCollected(pokeballsRef.current);
      }

      // COLISÃO COM OBSTÁCULO TERRESTRE

      const obstacleNear =
        obstacleRef.current < 95 &&
        obstacleRef.current > 35;

      if (obstacleNear && !jumpingRef.current) {
        hitObstacle();
      }

      // COLISÃO COM CHARIZARD

      const charizardNear =
        charizardActive.current &&
        charizardXRef.current < 85 &&
        charizardXRef.current > 35;

      const pikachuHeight = jumpingRef.current ? 105 : 0;

      const sameHeight =
        Math.abs(
          charizardYRef.current - (225 - pikachuHeight)
        ) < 35;

      if (charizardNear && sameHeight) {
        hitObstacle();
      }

    }, 40);

    return () => clearInterval(interval);

  }, [gameOver]);

  // MOVIMENTAR CHARIZARD

  useEffect(() => {
    if (gameOver) return;

    const spawnInterval = setInterval(() => {
      if (!gameActive.current || charizardActive.current) return;

      if (Math.random() > 0.5) {
        charizardXRef.current = 350;
        charizardYRef.current = 65 + Math.random() * 90;

        charizardGoingDown.current = true;

        setCharizardX(charizardXRef.current);
        setCharizardY(charizardYRef.current);
        setCharizardVisible(true);

        charizardActive.current = true;
      }

    }, 2500);

    const movementInterval = setInterval(() => {
      if (!gameActive.current || !charizardActive.current) return;

      charizardXRef.current -= 7;

      if (charizardGoingDown.current) {
        charizardYRef.current += 2;
      } else {
        charizardYRef.current -= 2;
      }

      if (charizardYRef.current >= 155) {
        charizardGoingDown.current = false;
      }

      if (charizardYRef.current <= 65) {
        charizardGoingDown.current = true;
      }

      setCharizardX(charizardXRef.current);
      setCharizardY(charizardYRef.current);

      if (charizardXRef.current < -60) {
        charizardActive.current = false;
        setCharizardVisible(false);
      }

    }, 40);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(movementInterval);
    };

  }, [gameOver]);

  // MOVIMENTAR POKÉBOLAS

  useEffect(() => {
    if (gameOver) return;

    const spawnInterval = setInterval(() => {
      if (!gameActive.current || pokeballActive.current) return;

      if (Math.random() > 0.5) {
        pokeballXRef.current = 350;
        pokeballYRef.current = 170 + Math.random() * 65;

        setPokeballX(pokeballXRef.current);
        setPokeballY(pokeballYRef.current);
        setPokeballVisible(true);

        pokeballActive.current = true;
      }

    }, 2200);

    const movementInterval = setInterval(() => {
      if (!gameActive.current || !pokeballActive.current) return;

      pokeballXRef.current -= 7;

      setPokeballX(pokeballXRef.current);

      if (pokeballXRef.current < -45) {
        pokeballActive.current = false;
        setPokeballVisible(false);
      }

    }, 40);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(movementInterval);
    };

  }, [gameOver]);

  // PULAR

  function jump() {
    if (jumpingRef.current || gameOver || !gameActive.current) return;

    jumpingRef.current = true;
    setJumping(true);

    Animated.sequence([
      Animated.timing(pikachuY, {
        toValue: -105,
        duration: 300,
        useNativeDriver: true,
      }),

      Animated.timing(pikachuY, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }),

    ]).start(() => {
      jumpingRef.current = false;
      setJumping(false);
    });
  }

  // RECOMPENSA

  useEffect(() => {
    if (gameOver && !rewarded.current) {
      rewarded.current = true;

      recordArcadeProgress('pokemonRun', {
        score: score,
      }).catch((error) => {
        console.log('Erro ao registrar conquista do Pokémon Run:', error);
      });

      const raceReward = Math.min(score * 2, 100);
      const pokeballBonus = pokeballsRef.current * 5;
      const totalReward = raceReward + pokeballBonus;

      setReward(totalReward);

      addCoins(totalReward).catch((error) => {
        console.log('Erro ao receber PokéCoins:', error);
      });
    }
  }, [gameOver]);

  // REINICIAR JOGO

  function restartGame() {
    gameActive.current = true;
    jumpingRef.current = false;
    rewarded.current = false;

    obstacleRef.current = 300;
    scoreRef.current = 0;

    setObstacleX(300);
    setObstacleEmoji('🌳');
    setScore(0);

    // REINICIA CHARIZARD

    charizardXRef.current = 400;
    charizardYRef.current = 100;
    charizardActive.current = false;
    charizardGoingDown.current = true;

    setCharizardX(400);
    setCharizardY(100);
    setCharizardVisible(false);

    // REINICIA POKÉBOLAS

    pokeballXRef.current = 400;
    pokeballYRef.current = 180;
    pokeballActive.current = false;
    pokeballsRef.current = 0;

    setPokeballX(400);
    setPokeballY(180);
    setPokeballVisible(false);
    setPokeballsCollected(0);

    // REINICIA O RESTANTE DO JOGO

    setGameOver(false);
    setJumping(false);
    setReward(0);

    pikachuY.setValue(0);
    impactScale.setValue(1);
    impactRotation.setValue(0);
    resultFade.setValue(0);
  }

  // TELA DO JOGO

  return (
    <View style={styles.container}>

      {!gameOver ? (

        // TELA NORMAL DO JOGO

        <View style={styles.mainContent}>

          <Text style={styles.miniTitle}>
            ✦ POKÉMON TCG ARCHIVE ✦
          </Text>

          <Text style={styles.title}>
            Pokémon Run ⚡
          </Text>

          <Text style={styles.subtitle}>
            Pule os obstáculos e continue correndo!
          </Text>

          {/* PONTUAÇÃO E RECORDE */}

          <View style={styles.scoreContainer}>

            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>PONTUAÇÃO</Text>
              <Text style={styles.score}>{score}</Text>
            </View>

            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>🏆 RECORDE</Text>
              <Text style={styles.score}>{bestScore}</Text>
            </View>

          </View>

          {/* ÁREA DO JOGO */}

          <ImageBackground
            source={require('../../assets/run-forest.png')}
            style={styles.gameArea}
            imageStyle={styles.gameBackground}
            resizeMode="cover"
          >
            <TouchableOpacity
              activeOpacity={1}
              style={styles.gameContent}
              onPress={jump}
            >

              <Text style={styles.cloud}>☁️</Text>

              {/* PIKACHU */}

              <Animated.View
                style={[
                  styles.pikachu,
                  {
                    transform: [
                      { translateY: pikachuY },
                      { scale: impactScale },
                      {
                        rotate: impactRotation.interpolate({
                          inputRange: [-1, 1],
                          outputRange: ['-12deg', '12deg'],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Image
                  source={require('../../assets/pikachu-run.gif')}
                  style={styles.pikachuSprite}
                  contentFit="contain"
                  autoplay
                />
              </Animated.View>

              {/* CHARIZARD VOANDO */}

              {charizardVisible && (
                <Animated.View
                  style={[
                    styles.charizard,
                    {
                      left: charizardX,
                      top: charizardY,
                    },
                  ]}
                >
                  <Image
                    source={require('../../assets/chaarizard-fly.gif')}
                    style={styles.charizardSprite}
                    contentFit="contain"
                    autoplay
                  />
                </Animated.View>
              )}

              {/* POKÉBOLA COLECIONÁVEL */}

              {pokeballVisible && (
                <View
                  style={[
                    styles.pokeball,
                    {
                      left: pokeballX,
                      top: pokeballY,
                    },
                  ]}
                >
                  <Image
                    source={require('../../assets/pokeball.gif')}
                    style={styles.pokeballSprite}
                    contentFit="contain"
                    autoplay
                  />
                </View>
              )}

              {/* OBSTÁCULO TERRESTRE */}

              <Text
                style={[
                  styles.obstacle,
                  { left: obstacleX },
                ]}
              >
                {obstacleEmoji}
              </Text>

              <View style={styles.ground} />

              <Text style={styles.tapText}>
                TOQUE PARA PULAR!
              </Text>

            </TouchableOpacity>
          </ImageBackground>

          {/* BOTÃO DE PULO */}

          <TouchableOpacity
            style={styles.jumpButton}
            onPress={jump}
          >
            <Text style={styles.buttonText}>
              ⬆ PULAR!
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backText}>
              Voltar ao Arcade
            </Text>
          </TouchableOpacity>

        </View>

      ) : (

        // TELA DE RESULTADO COM FADE

        <Animated.View
          style={[
            styles.resultScreenFade,
            {
              opacity: resultFade,
            },
          ]}
        >

          <ImageBackground
            source={require('../../assets/run-forest.png')}
            style={styles.resultScreenBackground}
            resizeMode="cover"
          >

            <View style={styles.gameOverOverlay}>

              <Text style={styles.rewardEyebrow}>
                ✦ RESULTADO DA SUA AVENTURA ✦
              </Text>

              <Text style={styles.gameOverEmoji}>
                🏆
              </Text>

              <Text style={styles.gameOverTitle}>
                Boa corrida!
              </Text>

              <Text style={styles.gameOverSubtitle}>
                Você se divertiu bastante com o Pikachu!
              </Text>

              {/* PONTUAÇÃO E RECORDE */}

              <View style={styles.resultContainer}>

                <View style={styles.resultBox}>
                  <Text style={styles.resultLabel}>
                    PONTUAÇÃO
                  </Text>

                  <Text style={styles.resultNumber}>
                    {score}
                  </Text>
                </View>

                <View style={styles.resultBox}>
                  <Text style={styles.resultLabel}>
                    🏆 RECORDE
                  </Text>

                  <Text style={styles.resultNumber}>
                    {bestScore}
                  </Text>
                </View>

              </View>

              {/* POKÉBOLAS */}

              <View style={styles.collectedBox}>
                <Text style={styles.collectedEmoji}>
                  🔴
                </Text>

                <Text style={styles.collectedText}>
                  {pokeballsCollected} Pokébolas coletadas
                </Text>
              </View>

              {/* RECOMPENSA */}

              <View style={styles.rewardBox}>

                <Text style={styles.rewardCaption}>
                  ✦ SUA RECOMPENSA ✦
                </Text>

                <Text style={styles.reward}>
                  🪙 +{reward}
                </Text>

                <Text style={styles.rewardDescription}>
                  PokéCoins recebidas!
                </Text>

              </View>

              {/* NOVO RECORDE */}

              {score >= bestScore && score > 0 && (
                <Text style={styles.newRecord}>
                  ✨ NOVO RECORDE! ✨
                </Text>
              )}

              <Text style={styles.encouragement}>
                Continue explorando e colecionando!
              </Text>

              {/* BOTÕES */}

              <TouchableOpacity
                style={styles.restartButton}
                onPress={restartGame}
              >
                <Text style={styles.buttonText}>
                  ↻ Jogar novamente
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resultBackButton}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.resultBackText}>
                  Voltar ao Arcade
                </Text>
              </TouchableOpacity>

            </View>

          </ImageBackground>

        </Animated.View>

      )}

    </View>
  );
}

// ESTILOS

const styles = StyleSheet.create({

  // FUNDO PRINCIPAL

  container: {
    flex: 1,
    backgroundColor: '#DCEEFF',
  },

  mainContent: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
  },

  miniTitle: {
    fontSize: 10,
    letterSpacing: 2,
    color: '#7798B8',
    fontWeight: 'bold',
    marginTop: 15,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 12,
  },

  subtitle: {
    color: '#7798B8',
    fontSize: 12,
    marginTop: 7,
    textAlign: 'center',
  },

  // PONTUAÇÃO E RECORDE

  scoreContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    marginTop: 25,
  },

  scoreBox: {
    flex: 1,
    backgroundColor: '#F5FAFF',
    borderRadius: 20,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    elevation: 3,
  },

  scoreLabel: {
    color: '#7798B8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  score: {
    color: '#456B91',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 4,
  },

  // ÁREA DO JOGO

  gameArea: {
    width: '100%',
    height: 300,
    borderRadius: 24,
    marginTop: 25,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#F5FAFF',
    elevation: 5,
  },

  gameBackground: {
    borderRadius: 20,
  },

  gameContent: {
    flex: 1,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },

  // NUVEM

  cloud: {
    position: 'absolute',
    top: 35,
    right: 35,
    fontSize: 35,
  },

  // PIKACHU

  pikachu: {
    position: 'absolute',
    bottom: 25,
    left: 45,
    zIndex: 2,
  },

  pikachuSprite: {
    width: 75,
    height: 75,
    shadowColor: '#FFFFFF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 12,
  },

  // CHARIZARD

  charizard: {
    position: 'absolute',
    zIndex: 2,
  },

  charizardSprite: {
    width: 90,
    height: 90,
    shadowColor: '#FFFFFF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 9,
    elevation: 12,
  },

  // POKÉBOLA

  pokeball: {
    position: 'absolute',
    zIndex: 2,
  },

  pokeballSprite: {
    width: 50,
    height: 50,
    shadowColor: '#FFFFFF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 12,
  },

  // OBSTÁCULOS

  obstacle: {
    position: 'absolute',
    bottom: 38,
    fontSize: 42,
    zIndex: 2,
  },

  ground: {
    height: 35,
    backgroundColor: 'rgba(104, 157, 76, 0.85)',
    borderTopWidth: 4,
    borderTopColor: '#B3DF70',
  },

  tapText: {
    position: 'absolute',
    top: 15,
    alignSelf: 'center',
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 11,
    textShadowColor: '#456B91',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },

  // FUNDO DA TELA DE RESULTADO

  resultScreenFade: {
    flex: 1,
  },

  resultScreenBackground: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
  },

  gameOverOverlay: {
    flex: 1,
    backgroundColor: 'rgba(54, 91, 125, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 20,
  },

  rewardEyebrow: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginBottom: 10,
  },

  gameOverEmoji: {
    fontSize: 48,
    marginBottom: 3,
  },

  gameOverTitle: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 3,
  },

  gameOverSubtitle: {
    fontSize: 12,
    color: '#EAF5FF',
    marginTop: 6,
    textAlign: 'center',
  },

  // PONTUAÇÃO E RECORDE DO RESULTADO

  resultContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    marginTop: 25,
  },

  resultBox: {
    flex: 1,
    backgroundColor: '#F5FAFF',
    borderRadius: 19,
    paddingVertical: 15,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    elevation: 3,
  },

  resultLabel: {
    fontSize: 10,
    color: '#7798B8',
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  resultNumber: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 4,
  },

  // POKÉBOLAS COLETADAS

  collectedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 9,
  },

  collectedEmoji: {
    fontSize: 24,
  },

  collectedText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  // RECOMPENSA

  rewardBox: {
    width: '100%',
    backgroundColor: '#FDF2F7',
    borderRadius: 21,
    paddingVertical: 18,
    paddingHorizontal: 15,
    marginTop: 22,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E5B5CC',
    elevation: 4,
  },

  rewardCaption: {
    color: '#C17D9E',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  reward: {
    color: '#D994B5',
    fontWeight: 'bold',
    fontSize: 32,
    marginTop: 5,
  },

  rewardDescription: {
    color: '#C17D9E',
    fontSize: 11,
    marginTop: 4,
  },

  // NOVO RECORDE

  newRecord: {
    color: '#FFE6A8',
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 18,
  },

  encouragement: {
    color: '#EAF5FF',
    fontSize: 11,
    marginTop: 15,
    textAlign: 'center',
  },

  // BOTÕES

  jumpButton: {
    backgroundColor: '#D994B5',
    borderRadius: 18,
    padding: 18,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
    borderWidth: 1.5,
    borderColor: '#E5B5CC',
    elevation: 3,
  },

  restartButton: {
    backgroundColor: '#D994B5',
    borderRadius: 18,
    padding: 17,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
    borderWidth: 1.5,
    borderColor: '#E5B5CC',
    elevation: 3,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.3,
  },

  backButton: {
    marginTop: 18,
    padding: 12,
  },

  backText: {
    color: '#7798B8',
    fontWeight: 'bold',
    fontSize: 13,
  },

  resultBackButton: {
    marginTop: 12,
    padding: 12,
  },

  resultBackText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

});
