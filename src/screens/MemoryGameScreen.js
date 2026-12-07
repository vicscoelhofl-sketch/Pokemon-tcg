
import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';

import { addCoins } from '../services/storage';
import { recordArcadeProgress } from '../services/achievementService';

// POKÉMON DO JOGO

const pokemonCards = [
  { id: 1, name: 'Pikachu', emoji: '⚡' },
  { id: 2, name: 'Charmander', emoji: '🔥' },
  { id: 3, name: 'Bulbasaur', emoji: '🌱' },
  { id: 4, name: 'Squirtle', emoji: '💧' },
  { id: 5, name: 'Jigglypuff', emoji: '🎀' },
  { id: 6, name: 'Eevee', emoji: '🦊' },
];

// CORES DOS CONFETES

const confettiColors = [
  '#F4A7B9',
  '#F6D58A',
  '#A7C49D',
  '#A9C8E8',
  '#C7A7E8',
  '#F2A477',
];

// CRIAR BARALHO

function createDeck() {
  const deck = [...pokemonCards, ...pokemonCards];

  return deck
    .map((card, index) => ({
      ...card,
      uniqueId: `${card.id}-${index}`,
    }))
    .sort(() => Math.random() - 0.5);
}

export default function MemoryGameScreen({ navigation }) {
  const [cards, setCards] = useState(createDeck);
  const [selectedCards, setSelectedCards] = useState([]);
  const [matchedCards, setMatchedCards] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);

  // RECOMPENSAS

  const [reward, setReward] = useState(0);
  const rewardClaimed = useRef(false);

  const finished = matchedCards.length === 6;

  // ANIMAÇÕES

  const victoryPulse = useRef(new Animated.Value(1)).current;

  // ANIMAÇÃO DE ERRO

  const shakeX = useRef(new Animated.Value(0)).current;
  const [wrongCards, setWrongCards] = useState([]);

  const confettiAnimations = useRef(
    Array.from({ length: 24 }, () => new Animated.Value(0))
  ).current;

  // RECOMPENSA E CONQUISTAS

  useEffect(() => {
    if (finished && !rewardClaimed.current) {
      rewardClaimed.current = true;

      let amount = 20;

      if (attempts <= 12) {
        amount = 80;
      } else if (attempts <= 20) {
        amount = 50;
      }

      setReward(amount);

      addCoins(amount).catch((error) => {
        console.log('Erro ao receber PokéCoins:', error);
      });

      recordArcadeProgress('memory', {
        completed: true,
        perfect: attempts === 6,
      }).catch((error) => {
        console.log('Erro ao registrar conquista da memória:', error);
      });
    }
  }, [finished]);

  // ANIMAÇÃO DO PAINEL DE VITÓRIA

  useEffect(() => {
    if (finished) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(victoryPulse, {
            toValue: 1.04,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(victoryPulse, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),
        ])
      );

      pulse.start();

      return () => pulse.stop();
    } else {
      victoryPulse.setValue(1);
    }
  }, [finished]);

  // ANIMAÇÃO DOS CONFETES

  useEffect(() => {
    if (finished) {
      confettiAnimations.forEach((animation, index) => {
        animation.setValue(0);

        Animated.timing(animation, {
          toValue: 1,
          duration: 2500,
          delay: index * 75,
          useNativeDriver: true,
        }).start();
      });
    } else {
      confettiAnimations.forEach((animation) => {
        animation.stopAnimation();
        animation.setValue(0);
      });
    }

    return () => {
      confettiAnimations.forEach((animation) => {
        animation.stopAnimation();
      });
    };
  }, [finished]);

  // SELECIONAR CARTAS

  function selectCard(card) {
    if (
      locked ||
      finished ||
      selectedCards.some((item) => item.uniqueId === card.uniqueId) ||
      matchedCards.includes(card.id)
    ) {
      return;
    }

    const newSelection = [...selectedCards, card];

    setSelectedCards(newSelection);

    if (newSelection.length === 2) {
      setAttempts((previous) => previous + 1);
      setLocked(true);

      if (newSelection[0].id === newSelection[1].id) {
        setMatchedCards((previous) => [
          ...previous,
          card.id,
        ]);

        setSelectedCards([]);
        setLocked(false);
      } else {
        // IDENTIFICAR AS DUAS CARTAS ERRADAS

        const wrongIds = newSelection.map(
          (item) => item.uniqueId
        );

        setWrongCards(wrongIds);
        shakeX.setValue(0);

        // ANIMAÇÃO DE BALANÇAR

        Animated.sequence([
          Animated.timing(shakeX, {
            toValue: 8,
            duration: 60,
            useNativeDriver: true,
          }),

          Animated.timing(shakeX, {
            toValue: -8,
            duration: 60,
            useNativeDriver: true,
          }),

          Animated.timing(shakeX, {
            toValue: 6,
            duration: 60,
            useNativeDriver: true,
          }),

          Animated.timing(shakeX, {
            toValue: -6,
            duration: 60,
            useNativeDriver: true,
          }),

          Animated.timing(shakeX, {
            toValue: 0,
            duration: 60,
            useNativeDriver: true,
          }),

          // PEQUENA PAUSA ANTES DE ESCONDER

          Animated.delay(500),
        ]).start(() => {
          setSelectedCards([]);
          setWrongCards([]);
          setLocked(false);
        });
      }
    }
  }

  // REINICIAR JOGO

  function restartGame() {
    rewardClaimed.current = false;
    setReward(0);

    // PARAR E REINICIAR ANIMAÇÃO DE ERRO

    shakeX.stopAnimation();
    shakeX.setValue(0);
    setWrongCards([]);

    setCards(createDeck());
    setSelectedCards([]);
    setMatchedCards([]);
    setAttempts(0);
    setLocked(false);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* CONFETES */}

      {finished && (
        <View
          pointerEvents="none"
          style={styles.confettiLayer}
        >
          {confettiAnimations.map((animation, index) => {
            const translateY = animation.interpolate({
              inputRange: [0, 1],
              outputRange: [-30, 650],
            });

            const rotate = animation.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', '720deg'],
            });

            const opacity = animation.interpolate({
              inputRange: [0, 0.1, 0.85, 1],
              outputRange: [0, 1, 1, 0],
            });

            return (
              <Animated.View
                key={index}
                style={[
                  styles.confettiPiece,
                  {
                    left: `${10 + ((index * 37) % 80)}%`,
                    backgroundColor:
                      confettiColors[index % confettiColors.length],
                    opacity,
                    transform: [
                      { translateY },
                      { rotate },
                    ],
                  },
                ]}
              />
            );
          })}
        </View>
      )}

      {/* CABEÇALHO */}

      <Text style={styles.miniTitle}>
        ✦ POKÉMON TCG ARCHIVE ✦
      </Text>

      <Text style={styles.title}>
        Jogo da Memória
      </Text>

      <Text style={styles.subtitle}>
        Encontre os seis pares de Pokémon!
      </Text>

      {/* PAINEL DE VITÓRIA */}

      {finished && (
        <Animated.View
          style={[
            styles.finishedBox,
            {
              transform: [{ scale: victoryPulse }],
            },
          ]}
        >
          <Text style={styles.finishedEmoji}>
            ✨ 🏆 ✨
          </Text>

          <Text style={styles.finishedTitle}>
            Parabéns, treinador!
          </Text>

          <Text style={styles.finishedText}>
            Você encontrou todos os pares!
          </Text>

          <View style={styles.victoryDivider} />

          <Text style={styles.finishedAttempts}>
            Tentativas realizadas: {attempts}
          </Text>

          {attempts === 6 && (
            <Text style={styles.perfectText}>
              ✦ Partida perfeita! ✦
            </Text>
          )}

          <Text style={styles.reward}>
            +{reward} PokéCoins
          </Text>

          <TouchableOpacity
            style={styles.finishedRestartButton}
            onPress={restartGame}
            activeOpacity={0.8}
          >
            <Text style={styles.restartText}>
              ↻ Jogar novamente
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* PAINEL DE ESTATÍSTICAS */}

      <View style={styles.stats}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>
            TENTATIVAS
          </Text>

          <Text style={styles.statValue}>
            {attempts}
          </Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statLabel}>
            PARES ENCONTRADOS
          </Text>

          <Text style={styles.statValue}>
            {matchedCards.length}/6
          </Text>
        </View>
      </View>

      {/* TABULEIRO */}

      <View style={styles.board}>
        {cards.map((card) => {
          const revealed =
            selectedCards.some(
              (item) => item.uniqueId === card.uniqueId
            ) || matchedCards.includes(card.id);

          const matched = matchedCards.includes(card.id);
          const isWrong = wrongCards.includes(card.uniqueId);

          return (
            <Animated.View
              key={card.uniqueId}
              style={{
                transform: [
                  {
                    translateX: isWrong ? shakeX : 0,
                  },
                ],
              }}
            >
              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.card,
                  revealed && styles.revealedCard,
                  matched && styles.matchedCard,
                  isWrong && styles.wrongCard,
                ]}
                onPress={() => selectCard(card)}
              >
                {revealed ? (
                  <>
                    <View style={styles.cardImageArea}>
                      <Text style={styles.cardEmoji}>
                        {card.emoji}
                      </Text>
                    </View>

                    <Text style={styles.cardName}>
                      {card.name}
                    </Text>

                    {matched && (
                      <View style={styles.matchedBadge}>
                        <Text style={styles.matchedBadgeText}>
                          ✓
                        </Text>
                      </View>
                    )}
                  </>
                ) : (
                  <View style={styles.cardBackContent}>
                    <View style={styles.cardBackDecoration}>
                      <View style={styles.cardBackCircle}>
                        <View style={styles.cardBackLine} />
                      </View>
                    </View>

                    <Text style={styles.cardBackMark}>
                      ✦
                    </Text>

                    <Text style={styles.cardBackLabel}>
                      POKÉMON
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>

      {/* LEGENDA */}

      <View style={styles.legend}>
        <View style={styles.legendDot} />

        <Text style={styles.legendText}>
          Pares encontrados ficam verdinhos!
        </Text>
      </View>

      {/* REINICIAR */}

      {!finished && (
        <TouchableOpacity
          style={styles.restartButton}
          onPress={restartGame}
          activeOpacity={0.8}
        >
          <Text style={styles.restartText}>
            ↻ Reiniciar jogo
          </Text>
        </TouchableOpacity>
      )}

      {/* VOLTAR */}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>
          Voltar ao Arcade
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ESTILOS

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DCEEFF',
  },

  content: {
    padding: 18,
    alignItems: 'center',
    paddingBottom: 35,
  },

  miniTitle: {
    color: '#7798B8',
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: 'bold',
    marginTop: 12,
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 12,
  },

  subtitle: {
    fontSize: 12,
    color: '#7798B8',
    marginTop: 7,
    marginBottom: 22,
  },

  finishedBox: {
    backgroundColor: '#F5FAFF',
    padding: 22,
    borderRadius: 24,
    marginBottom: 22,
    alignItems: 'center',
    width: '100%',
    borderWidth: 2,
    borderColor: '#A9CDAF',
    elevation: 4,
  },

  finishedEmoji: {
    fontSize: 35,
  },

  finishedTitle: {
    color: '#456B91',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },

  finishedText: {
    color: '#7798B8',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },

  victoryDivider: {
    width: '75%',
    height: 1,
    backgroundColor: '#D2E6F8',
    marginVertical: 15,
  },

  finishedAttempts: {
    color: '#547FA8',
    fontSize: 13,
    fontWeight: 'bold',
  },

  perfectText: {
    color: '#A995CC',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 9,
  },

  reward: {
    color: '#D994B5',
    fontWeight: 'bold',
    marginTop: 12,
    fontSize: 17,
  },

  finishedRestartButton: {
    backgroundColor: '#8FB9DF',
    paddingVertical: 13,
    paddingHorizontal: 25,
    borderRadius: 15,
    marginTop: 18,
    width: '100%',
    alignItems: 'center',
  },

  stats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 17,
    width: '100%',
  },

  statBox: {
    flex: 1,
    backgroundColor: '#F5FAFF',
    paddingVertical: 13,
    paddingHorizontal: 8,
    borderRadius: 17,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#B9D8F2',
  },

  statLabel: {
    color: '#7798B8',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.7,
    textAlign: 'center',
  },

  statValue: {
    color: '#456B91',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 5,
  },


  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    backgroundColor: '#F5FAFF',
    padding: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#B9D8F2',
  },

  card: {
    width: 95,
    aspectRatio: 0.76,
    backgroundColor: '#D2E6F8',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#A9C9E6',
    padding: 5,
    overflow: 'hidden',
  },

  revealedCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#B9D8F2',
  },

  matchedCard: {
    backgroundColor: '#EDF7ED',
    borderColor: '#A9CDAF',
  },

  wrongCard: {
    backgroundColor: '#FFF4F8',
    borderColor: '#E5A9C4',
  },

  cardBackContent: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    backgroundColor: '#EAF5FF',
    borderRadius: 11,
  },

  cardBackDecoration: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#F5DCE8',
    borderWidth: 2,
    borderColor: '#E5B5CC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },

  cardBackCircle: {
    width: 25,
    height: 25,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#D994B5',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  cardBackLine: {
    position: 'absolute',
    width: 30,
    height: 2,
    backgroundColor: '#D994B5',
  },

  cardBackMark: {
    color: '#A995CC',
    fontSize: 19,
    fontWeight: 'bold',
  },

  cardBackLabel: {
    color: '#7798B8',
    fontSize: 7,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginTop: 4,
  },

  cardImageArea: {
    width: '100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardEmoji: {
    fontSize: 32,
  },

  cardName: {
    fontSize: 10,
    color: '#456B91',
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 5,
    textAlign: 'center',
  },

  matchedBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: '#A9CDAF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  matchedBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    gap: 7,
  },

  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#A9CDAF',
  },

  legendText: {
    color: '#7798B8',
    fontSize: 10,
  },

  restartButton: {
    backgroundColor: '#8FB9DF',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 17,
    marginTop: 23,
    width: '100%',
    alignItems: 'center',
  },

  restartText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

  backButton: {
    padding: 14,
    marginTop: 5,
  },

  backText: {
    color: '#7798B8',
    fontSize: 12,
    fontWeight: 'bold',
  },

  confettiLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 650,
    zIndex: 10,
    elevation: 10,
    overflow: 'visible',
  },

  confettiPiece: {
    position: 'absolute',
    top: 0,
    width: 9,
    height: 15,
    borderRadius: 3,
  },
});
