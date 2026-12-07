
import React, { useState, useEffect, useRef, useMemo } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  PanResponder,
  Image,
  ImageBackground,
  Animated,
} from 'react-native';

import { addCoins } from '../services/storage';
import { recordArcadeProgress } from '../services/achievementService';
import AsyncStorage from '@react-native-async-storage/async-storage';

// FRUTINHAS DISPONÍVEIS

const BERRY_TYPES = [
  {
    name: 'Pecha Berry',
    emoji: '🍓',
    points: 10,
    image: require('../../assets/pecha-berry.png'),
  },
  {
    name: 'Oran Berry',
    emoji: '🍊',
    points: 20,
    image: require('../../assets/oran-berry.png'),
  },
  {
    name: 'Rawst Berry',
    emoji: '🍇',
    points: 30,
    image: require('../../assets/rawst-berry.png'),
  },
];

const GAME_DURATION = 60;
const BASKET_SIZE = 115;

export default function BerryCatchScreen({ navigation }) {

  // ESTADOS DO JOGO

  const [basketX, setBasketX] = useState(140);
  const [gameWidth, setGameWidth] = useState(350);
  const [score, setScore] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [berries, setBerries] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);

  // RECORDE

  const [newRecord, setNewRecord] = useState(false);
  const [bestScore, setBestScore] = useState(0);
  const bestScoreRef = useRef(0);

  // ANIMAÇÕES

  const basketBounce = useRef(new Animated.Value(0)).current;
  const resultFade = useRef(new Animated.Value(0)).current;

  // CONFETES

  const [showConfetti, setShowConfetti] = useState(false);

  const confettiPieces = useRef(
    Array.from({ length: 20 }, (_, index) => ({
      id: index,
      x: Math.random() * 300,
      y: new Animated.Value(-30 - Math.random() * 200),
      rotation: Math.random() * 360,
      size: 6 + Math.random() * 8,
      color: [
        '#F4A7B9',
        '#F6D77A',
        '#8DBB76',
        '#A9C8E8',
        '#C6A6DB',
      ][index % 5],
    }))
  ).current;

  // REFERÊNCIAS DO JOGO

  const basketRef = useRef(140);
  const berriesRef = useRef([]);
  const nextIdRef = useRef(0);
  const dragStartX = useRef(140);
  const elapsedMsRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const startedRef = useRef(false);
  const gameOverRef = useRef(false);
  const scoreRef = useRef(0);
  const berriesCaughtRef = useRef(0);

  // FADE DA TELA DE RESULTADO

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

  // CRIAR UMA FRUTINHA ALEATÓRIA

 function createBerry(width) {
  const type =
    BERRY_TYPES[
      Math.floor(Math.random() * BERRY_TYPES.length)
    ];

  const sway = new Animated.Value(0);

  const swayAnimation = Animated.loop(
    Animated.sequence([
      Animated.timing(sway, {
        toValue: 1,
        duration: 350 + Math.random() * 200,
        useNativeDriver: true,
      }),
      Animated.timing(sway, {
        toValue: -1,
        duration: 350 + Math.random() * 200,
        useNativeDriver: true,
      }),
      Animated.timing(sway, {
        toValue: 0,
        duration: 350 + Math.random() * 200,
        useNativeDriver: true,
      }),
    ])
  );

  swayAnimation.start();

  return {
    id: nextIdRef.current++,
    x: Math.random() * Math.max(0, width - 35),
    y: 0,
    type,
    sway,
    swayAnimation,
  };
}

  // ANIMAÇÃO DA CESTINHA

  function animateBasket() {
    basketBounce.stopAnimation();
    basketBounce.setValue(0);

    Animated.sequence([
      Animated.spring(basketBounce, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),

      Animated.spring(basketBounce, {
        toValue: 0,
        friction: 4,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }

  // ANIMAÇÃO DOS CONFETES

  function startConfetti() {
    setShowConfetti(true);

    const animations = confettiPieces.map((piece) => {
      piece.y.stopAnimation();
      piece.y.setValue(-50 - Math.random() * 200);

      return Animated.timing(piece.y, {
        toValue: 500,
        duration: 3000 + Math.random() * 1500,
        useNativeDriver: true,
      });
    });

    Animated.stagger(80, animations).start();
  }

  // MOVIMENTAR A CESTINHA

  function moveBasket(position) {
    const limitedPosition = Math.max(
      0,
      Math.min(position, gameWidth - BASKET_SIZE)
    );

    basketRef.current = limitedPosition;
    setBasketX(limitedPosition);
  }

  // CONTROLE DE ARRASTAR

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,

        onPanResponderGrant: () => {
          dragStartX.current = basketRef.current;
        },

        onPanResponderMove: (_, gesture) => {
          moveBasket(dragStartX.current + gesture.dx);
        },
      }),
    [gameWidth]
  );

  // PREPARAR ÁREA DO JOGO

  function handleGameLayout(event) {
    const width = event.nativeEvent.layout.width;

    setGameWidth(width);

    if (!startedRef.current) {
      startedRef.current = true;

      const firstBerry = createBerry(width);

      berriesRef.current = [firstBerry];
      setBerries([firstBerry]);
    }

    const safePosition = Math.max(
      0,
      Math.min(basketRef.current, width - BASKET_SIZE)
    );

    basketRef.current = safePosition;
    setBasketX(safePosition);
  }

  // REINICIAR PARTIDA

  function restartGame() {
    elapsedMsRef.current = 0;
    spawnTimerRef.current = 0;
    scoreRef.current = 0;
    berriesCaughtRef.current = 0;
    gameOverRef.current = false;
    startedRef.current = true;

    setNewRecord(false);
    setShowConfetti(false);

    // PARA OS CONFETES

    confettiPieces.forEach((piece) => {
      piece.y.stopAnimation();
      piece.y.setValue(-30);
    });

    // REINICIA CESTINHA

    basketBounce.stopAnimation();
    basketBounce.setValue(0);

    // REINICIA FRUTINHAS

    const firstBerry = createBerry(gameWidth);

    berriesRef.current = [firstBerry];

    setBerries([firstBerry]);

    // REINICIA PONTUAÇÃO E TEMPO

    setScore(0);
    setElapsedSeconds(0);
    setCoinsEarned(0);
    setGameOver(false);

    resultFade.setValue(0);

    moveBasket(140);
  }

  // CARREGAR RECORDE

  useEffect(() => {
    async function loadBestScore() {
      try {
        const savedRecord = await AsyncStorage.getItem(
          '@berryCatchBestScore'
        );

        if (savedRecord !== null) {
          const record = Number(savedRecord);

          bestScoreRef.current = record;
          setBestScore(record);
        }
      } catch (error) {
        console.log('Erro ao carregar recorde:', error);
      }
    }

    loadBestScore();
  }, []);

  // SISTEMA PRINCIPAL DO JOGO

  useEffect(() => {
    const interval = setInterval(() => {

      if (!startedRef.current || gameOverRef.current) {
        return;
      }

      // ATUALIZA O TEMPO

      elapsedMsRef.current += 40;

      const seconds = Math.floor(
        elapsedMsRef.current / 1000
      );

      setElapsedSeconds(Math.min(seconds, GAME_DURATION));

      // DIFICULDADE PROGRESSIVA

      let fallSpeed = 5;
      let spawnInterval = 3500;
      let maxBerries = 1;

      if (seconds >= 10) {
        fallSpeed = 6;
        spawnInterval = 2500;
        maxBerries = 2;
      }

      if (seconds >= 20) {
        fallSpeed = 7;
        spawnInterval = 1900;
        maxBerries = 2;
      }

      if (seconds >= 30) {
        fallSpeed = 8;
        spawnInterval = 1400;
        maxBerries = 3;
      }

      if (seconds >= 45) {
        fallSpeed = 9;
        spawnInterval = 1000;
        maxBerries = 4;
      }

      // ATUALIZA FRUTINHAS

      const updatedBerries = [];
      let earnedPoints = 0;

      berriesRef.current.forEach((berry) => {
        const nextY = berry.y + fallSpeed;

        const berryCenter = berry.x + 15;
        const basketCenter = basketRef.current + BASKET_SIZE / 2;

        const horizontalCollision =
          Math.abs(berryCenter - basketCenter) < 55;

        const basketTop = 480 - 5 - BASKET_SIZE;

        const verticalCollision =
          nextY + 30 >= basketTop &&
          nextY <= basketTop + BASKET_SIZE;

        // COLETA DA FRUTINHA

        if (horizontalCollision && verticalCollision) {
          earnedPoints += berry.type.points;
          berriesCaughtRef.current += 1;
          berry.swayAnimation.stop();
          return;
        }

        // REMOVE FRUTAS QUE SAÍRAM DA ÁREA

        if (nextY > 480) {
          berry.swayAnimation.stop();
          return;
        }

        updatedBerries.push({
          ...berry,
          y: nextY,
        });
      });

      // ATUALIZA PONTUAÇÃO

      if (earnedPoints > 0) {
        scoreRef.current += earnedPoints;
        setScore(scoreRef.current);

        animateBasket();
      }

      // CRIA NOVAS FRUTINHAS

      if (seconds < GAME_DURATION) {
        spawnTimerRef.current += 40;

        if (
          spawnTimerRef.current >= spawnInterval &&
          updatedBerries.length < maxBerries
        ) {
          updatedBerries.push(createBerry(gameWidth));
          spawnTimerRef.current = 0;
        }
      }

      // ATUALIZA TELA

      berriesRef.current = updatedBerries;
      setBerries(updatedBerries);

      // FINALIZA PARTIDA

      if (seconds >= GAME_DURATION) {
        gameOverRef.current = true;

        const finalScore = scoreRef.current;

        // REGISTRA CONQUISTAS

        recordArcadeProgress('berryCatch', {
          score: finalScore,
          berriesCaught: berriesCaughtRef.current,
        }).catch((error) => {
          console.log(
            'Erro ao registrar conquista do Berry Catch:',
            error
          );
        });

        // CALCULA RECOMPENSA

        const reward = Math.floor(finalScore / 10);

        // VERIFICA RECORDE

        if (finalScore > bestScoreRef.current) {
          bestScoreRef.current = finalScore;

          setBestScore(finalScore);
          setNewRecord(true);

          AsyncStorage.setItem(
            '@berryCatchBestScore',
            String(finalScore)
          ).catch((error) => {
            console.log('Erro ao salvar recorde:', error);
          });
        }

        // FINALIZA ESTADOS

        setElapsedSeconds(GAME_DURATION);
        setCoinsEarned(reward);
        setGameOver(true);

        // INICIA CONFETES

        startConfetti();

        // ADICIONA POKÉCOINS

        if (reward > 0) {
          addCoins(reward).catch((error) => {
            console.log('Erro ao adicionar PokéCoins:', error);
          });
        }

        berriesRef.current = [];
        setBerries([]);
      }

    }, 40);

    return () => clearInterval(interval);

  }, [gameWidth]);

  // TELA

  return (
    <View style={styles.container}>

      {!gameOver ? (

        // TELA PRINCIPAL DO JOGO

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >

          <Text style={styles.miniTitle}>
            ✦ POKÉMON TCG ARCHIVE ✦
          </Text>

          <Text style={styles.title}>
            Berry Catch 🍓
          </Text>

          <Text style={styles.subtitle}>
            Pegue as frutinhas e faça sua colheita!
          </Text>

          {/* ÁREA DO JOGO */}

          <View
            style={styles.gameArea}
            onLayout={handleGameLayout}
          >

            <Image
              source={require('../../assets/berry-sky.png')}
              style={styles.backgroundImage}
              resizeMode="cover"
            />

            {/* PONTUAÇÃO */}

            <View style={styles.scoreBox}>
              <Text style={styles.scoreText}>
                🍓 Pontos: {score}
              </Text>

              <Text style={styles.recordText}>
                🏆 Recorde: {bestScore}
              </Text>
            </View>

            {/* TEMPO */}

            <View style={styles.timerBox}>
              <Text style={styles.timerText}>
                ⏱ {GAME_DURATION - elapsedSeconds}s
              </Text>
            </View>

            <Text style={styles.gameMessage}>
              Pegue as berries!
            </Text>

            {/* FRUTINHAS */}

            {berries.map((berry) => (
  <Animated.Image
    key={berry.id}
    source={berry.type.image}
    style={[
      styles.berryImage,
      {
        left: berry.x,
        top: berry.y,
        transform: [
          {
            rotate: berry.sway.interpolate({
              inputRange: [-1, 0, 1],
              outputRange: ['-18deg', '0deg', '18deg'],
            }),
          },
        ],
      },
    ]}
    resizeMode="contain"
  />
))}

            {/* CESTINHA */}

            {!gameOver && (
              <Animated.View
                {...panResponder.panHandlers}
                style={[
                  styles.basket,
                  {
                    left: basketX,
                    transform: [
                      {
                        translateY: basketBounce.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, -18],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Image
                  source={require('../../assets/berry-basket.png')}
                  style={styles.basketImage}
                  resizeMode="contain"
                />
              </Animated.View>
            )}

            <View style={styles.gameHint}>
              <Text style={styles.gameHintText}>
                Arraste a cestinha para os lados!
              </Text>
            </View>

          </View>

          {/* CONTROLES */}

          <View style={styles.controls}>

            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => moveBasket(basketX - 30)}
            >
              <Text style={styles.controlText}>◀</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => moveBasket(basketX + 30)}
            >
              <Text style={styles.controlText}>▶</Text>
            </TouchableOpacity>

          </View>

          {/* VOLTAR AO ARCADE */}

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backText}>
              Voltar ao Arcade
            </Text>
          </TouchableOpacity>

        </ScrollView>

      ) : (

        // TELA DE RESULTADO COM FADE

        <Animated.View
          style={[
            styles.resultFade,
            {
              opacity: resultFade,
            },
          ]}
        >

          <ImageBackground
            source={require('../../assets/berry-sky.png')}
            style={styles.resultBackground}
            resizeMode="cover"
          >

            <View style={styles.resultOverlay}>

              <ScrollView
                contentContainerStyle={styles.resultContent}
                showsVerticalScrollIndicator={false}
              >

                <Text style={styles.resultEyebrow}>
                  ✦ SUA COLHEITA TERMINOU ✦
                </Text>

                <Text style={styles.gameOverEmoji}>
                  🍓
                </Text>

                <Text style={styles.gameOverTitle}>
                  Que colheita linda!
                </Text>

                <Text style={styles.gameOverSubtitle}>
                  Você cuidou muito bem do seu jardim!
                </Text>

                {/* NOVO RECORDE */}

                {newRecord && (
                  <View style={styles.newRecordBadge}>
                    <Text style={styles.newRecordText}>
                      ✨ NOVO RECORDE! ✨
                    </Text>
                  </View>
                )}

                {/* PONTUAÇÃO E RECORDE */}

                <View style={styles.resultStats}>

                  <View style={styles.resultStatBox}>
                    <Text style={styles.resultStatLabel}>
                      PONTUAÇÃO
                    </Text>

                    <Text style={styles.resultStatNumber}>
                      {score}
                    </Text>
                  </View>

                  <View style={styles.resultStatBox}>
                    <Text style={styles.resultStatLabel}>
                      🏆 RECORDE
                    </Text>

                    <Text style={styles.resultStatNumber}>
                      {bestScore}
                    </Text>
                  </View>

                </View>

                {/* RECOMPENSA */}

                <View style={styles.rewardBox}>

                  <Text style={styles.rewardCaption}>
                    ✦ SUA RECOMPENSA ✦
                  </Text>

                  <Text style={styles.rewardNumber}>
                    🪙 +{coinsEarned}
                  </Text>

                  <Text style={styles.rewardDescription}>
                    PokéCoins recebidas!
                  </Text>

                </View>

                <Text style={styles.encouragement}>
                  Continue cultivando suas aventuras! 🌷
                </Text>

                {/* BOTÕES */}

                <TouchableOpacity
                  style={styles.restartButton}
                  onPress={restartGame}
                >
                  <Text style={styles.restartText}>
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

              </ScrollView>

              {/* CONFETES */}

              {showConfetti && (
                <View
                  pointerEvents="none"
                  style={styles.confettiContainer}
                >
                  {confettiPieces.map((piece) => (
                    <Animated.View
                      key={piece.id}
                      style={[
                        styles.confettiPiece,
                        {
                          left: piece.x,
                          width: piece.size + 4,
                          height: (piece.size + 4) * 1.8,
                          backgroundColor: piece.color,
                          transform: [
                            { translateY: piece.y },
                            { rotate: `${piece.rotation}deg` },
                          ],
                        },
                      ]}
                    />
                  ))}
                </View>
              )}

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

  content: {
    padding: 20,
    alignItems: 'center',
    paddingBottom: 40,
  },

  miniTitle: {
    color: '#7798B8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 15,
  },

  title: {
    color: '#456B91',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 10,
  },

  subtitle: {
    color: '#7798B8',
    fontSize: 13,
    marginTop: 7,
    marginBottom: 20,
    textAlign: 'center',
  },

  // ÁREA DO JOGO

  gameArea: {
    width: '100%',
    height: 480,
    backgroundColor: '#EAF5FF',
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#B9D8F2',
    overflow: 'hidden',
    position: 'relative',
    elevation: 5,
  },

  backgroundImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.65,
  },

  // PONTUAÇÃO

  scoreBox: {
    alignSelf: 'center',
    backgroundColor: '#F5FAFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 17,
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    elevation: 3,
  },

  scoreText: {
    color: '#456B91',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  recordText: {
    color: '#A995CC',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
    textAlign: 'center',
  },

  // TEMPO

  timerBox: {
    position: 'absolute',
    top: 15,
    right: 12,
    backgroundColor: '#FDF2F7',
    borderRadius: 13,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: '#E5B5CC',
  },

  timerText: {
    color: '#C17D9E',
    fontSize: 12,
    fontWeight: 'bold',
  },

  gameMessage: {
    color: '#456B91',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 13,
  },

  // FRUTINHAS

  berryImage: {
    position: 'absolute',
    width: 58,
    height: 58,
    shadowColor: '#FFFFFF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 9,
    elevation: 12,
  },

  // CESTINHA

  basket: {
    position: 'absolute',
    bottom: 5,
    width: 115,
    height: 115,
    alignItems: 'center',
    justifyContent: 'center',
  },

  basketImage: {
    width: 112,
    height: 112,
  },

  gameHint: {
    position: 'absolute',
    bottom: 125,
    alignSelf: 'center',
    backgroundColor: 'rgba(245, 250, 255, 0.85)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },

  gameHintText: {
    color: '#547FA8',
    fontSize: 10,
    fontWeight: 'bold',
  },

  // CONTROLES

  controls: {
    flexDirection: 'row',
    gap: 25,
    marginTop: 20,
  },

  controlButton: {
    backgroundColor: '#D994B5',
    width: 75,
    height: 55,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E5B5CC',
    elevation: 3,
  },

  controlText: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  // BOTÃO DE VOLTAR

  backButton: {
    marginTop: 20,
    padding: 12,
  },

  backText: {
    color: '#7798B8',
    fontWeight: 'bold',
    fontSize: 13,
  },

  // TELA DE RESULTADO

  resultFade: {
    flex: 1,
  },

  resultBackground: {
    flex: 1,
    width: '100%',
  },

  resultOverlay: {
    flex: 1,
    backgroundColor: 'rgba(54, 91, 125, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  resultContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 25,
    width: '100%',
  },

  resultEyebrow: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginBottom: 12,
  },

  gameOverEmoji: {
    fontSize: 48,
    marginBottom: 5,
  },

  gameOverTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  gameOverSubtitle: {
    color: '#EAF5FF',
    fontSize: 12,
    marginTop: 7,
    textAlign: 'center',
  },

  // NOVO RECORDE

  newRecordBadge: {
    backgroundColor: '#FFF0B8',
    borderWidth: 1.5,
    borderColor: '#E5B94F',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 17,
    marginTop: 16,
  },

  newRecordText: {
    color: '#A77C32',
    fontSize: 13,
    fontWeight: 'bold',
  },

  // PONTUAÇÃO E RECORDE

  resultStats: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    marginTop: 25,
  },

  resultStatBox: {
    flex: 1,
    backgroundColor: '#F5FAFF',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    borderRadius: 19,
    paddingVertical: 17,
    paddingHorizontal: 8,
    alignItems: 'center',
    elevation: 3,
  },

  resultStatLabel: {
    color: '#7798B8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  resultStatNumber: {
    color: '#456B91',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 5,
  },

  // RECOMPENSA

  rewardBox: {
    width: '100%',
    backgroundColor: '#FDF2F7',
    borderRadius: 21,
    paddingVertical: 19,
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

  rewardNumber: {
    color: '#D994B5',
    fontWeight: 'bold',
    fontSize: 32,
    marginTop: 6,
  },

  rewardDescription: {
    color: '#C17D9E',
    fontSize: 11,
    marginTop: 4,
  },

  encouragement: {
    color: '#EAF5FF',
    fontSize: 12,
    marginTop: 18,
    textAlign: 'center',
  },

  // BOTÕES DO RESULTADO

  restartButton: {
    backgroundColor: '#D994B5',
    paddingVertical: 17,
    paddingHorizontal: 20,
    borderRadius: 18,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
    borderWidth: 1.5,
    borderColor: '#E5B5CC',
    elevation: 3,
  },

  restartText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 0.3,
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

  // CONFETES

  confettiContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    elevation: 100,
    overflow: 'hidden',
  },

  confettiPiece: {
    position: 'absolute',
    top: 0,
    zIndex: 100,
    borderRadius: 3,
  },

});
