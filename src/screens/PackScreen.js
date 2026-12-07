
import React, { useState, useEffect, useRef, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image,
  Animated,
  Easing,
  Modal,
} from 'react-native';

import {
  useRoute,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';

import { openPack } from '../services/gacha';
import {
  addCard,
  loadCoins,
  spendCoins,
  addPackHistory,
} from '../services/storage';

const PACK_PRICES = {
  5: 100,
  10: 180,
};

// Define as cores e os efeitos de cada raridade
function getRarityTheme(rarity) {
  const value = (rarity || '').toLowerCase();

  if (
    value.includes('ultra') ||
    value.includes('illustration') ||
    value.includes('hyper') ||
    value.includes('special') ||
    value.includes('double rare') ||
    value.includes('secret') ||
    value.includes('amazing') ||
    value.includes('ace spec') ||
    value.includes('radiant')
  ) {
    return {
      color: '#D5A2F0',
      sparkle: '#E8C5FF',
      showSparkles: true,
    };
  }

  if (value.includes('rare')) {
    return {
      color: '#E6B95C',
      sparkle: '#FFE28A',
      showSparkles: true,
    };
  }

  if (value.includes('uncommon')) {
    return {
      color: '#83BDEB',
      sparkle: '#BDE5FF',
      showSparkles: true,
    };
  }

  return {
    color: '#A9CDAF',
    sparkle: '#C5E8CA',
    showSparkles: false,
  };
}

const RARITY_CHANCES = [
  { name: 'Comum', chance: '45%', color: '#A9CDAF' },
  { name: 'Incomum', chance: '25%', color: '#83BDEB' },
  { name: 'Rara', chance: '15%', color: '#E6B95C' },
  { name: 'Double Rare', chance: '7%', color: '#C5A0E8' },
  { name: 'Illustration Rare', chance: '4%', color: '#C5A0E8' },
  { name: 'Ultra Rare', chance: '2%', color: '#C5A0E8' },
  { name: 'Special Illustration Rare', chance: '1%', color: '#C5A0E8' },
  { name: 'Hyper / Secret Rare', chance: '1%', color: '#C5A0E8' },
];

export default function PackScreen() {
  const route = useRoute();
  const navigation = useNavigation();

  const setId = route.params?.setId || null;
  const setName = route.params?.setName || null;

  const [cards, setCards] = useState([]);
  const [revealedCount, setRevealedCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [coins, setCoins] = useState(500);
  const [message, setMessage] = useState('');
  const [currentCard, setCurrentCard] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [showProbabilities, setShowProbabilities] = useState(false);

  const packageScale = useRef(new Animated.Value(1)).current;
  const packageRotation = useRef(new Animated.Value(0)).current;
  const revealAnimation = useRef(new Animated.Value(0)).current;
  const tearAnimation = useRef(new Animated.Value(0)).current;

  // Animação dos brilhinhos das cartas
  const sparkleAnimation = useRef(new Animated.Value(0)).current;

  // Referência para pular a animação imediatamente
  const skipRevealRef = useRef(false);
  const revealResolveRef = useRef(null);
  const revealTimeoutRef = useRef(null);

  // Atualiza o saldo ao entrar na tela
  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function updateCoins() {
        const balance = await loadCoins();

        if (active) {
          setCoins(balance);
        }
      }

      updateCoins();

      return () => {
        active = false;
      };
    }, [])
  );

  // Animação suave do pacotinho
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(packageScale, {
          toValue: 1.06,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(packageScale, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, []);

  // Animação de balançar e rasgar o pacotinho
  function animatePackage() {
    tearAnimation.setValue(0);

    Animated.sequence([
      // Balança para os lados
      Animated.timing(packageRotation, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(packageRotation, {
        toValue: -1,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(packageRotation, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),

      // Dá um pulinho
      Animated.spring(packageScale, {
        toValue: 1.15,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.spring(packageScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),

      // Aparece a rachadura
      Animated.timing(tearAnimation, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),

      Animated.delay(180),

      // O brilho desaparece
      Animated.timing(tearAnimation, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }

  // Mostra uma carta com animação
  async function revealCard(card, index, total) {
    setCurrentCard({
      card,
      index,
      total,
    });

    revealAnimation.setValue(0);

    sparkleAnimation.stopAnimation();
    sparkleAnimation.setValue(0);

    const rarityTheme = getRarityTheme(card.rarity);

    if (rarityTheme.showSparkles) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(sparkleAnimation, {
            toValue: 1,
            duration: 450,
            useNativeDriver: true,
          }),
          Animated.timing(sparkleAnimation, {
            toValue: 0,
            duration: 450,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }

    Animated.spring(revealAnimation, {
      toValue: 1,
      friction: 6,
      tension: 55,
      useNativeDriver: true,
    }).start();

    await new Promise(resolve => {
      revealResolveRef.current = resolve;

      revealTimeoutRef.current = setTimeout(() => {
        revealResolveRef.current = null;
        revealTimeoutRef.current = null;
        resolve();
      }, 1700);
    });

    sparkleAnimation.stopAnimation();
  }

  // Pula as revelações individuais
  function skipOpening() {
    skipRevealRef.current = true;

    sparkleAnimation.stopAnimation();

    // Interrompe a espera da carta atual
    if (revealTimeoutRef.current) {
      clearTimeout(revealTimeoutRef.current);
      revealTimeoutRef.current = null;
    }

    if (revealResolveRef.current) {
      revealResolveRef.current();
      revealResolveRef.current = null;
    }

    setCurrentCard(null);
  }

  // Abre um pacote
  async function handleOpenPack(amount) {
    const price = PACK_PRICES[amount];

    setMessage('');

    if (coins < price) {
      setMessage(
        `Moedas insuficientes! Você precisa de mais ${price - coins} PokéCoins. ♡`
      );
      return;
    }

    setLoading(true);
    setCards([]);
    setRevealedCount(0);
    setCurrentCard(null);
    setShowSummary(false);
    skipRevealRef.current = false;

    animatePackage();

    try {
      // Sorteia as cartas
      const newCards = await openPack(amount, setId);

      if (!newCards || newCards.length === 0) {
        setMessage('Não foi possível encontrar cartas. Tente novamente!');
        return;
      }

      // Desconta o preço do pacote
      const purchase = await spendCoins(price);

      if (!purchase.success) {
        setCoins(purchase.balance);
        setMessage('Você não tem PokéCoins suficientes! ♡');
        return;
      }

      setCoins(purchase.balance);

      // Adiciona todas as cartas ao fichário
for (const card of newCards) {
  await addCard(card);
}

// Registra a abertura no histórico
await addPackHistory(amount, price, newCards);

setCards(newCards);

      // Revela uma carta por vez
      for (let i = 0; i < newCards.length; i++) {
        if (skipRevealRef.current) {
          break;
        }

        await revealCard(newCards[i], i + 1, newCards.length);

        setRevealedCount(i + 1);

        if (skipRevealRef.current) {
          break;
        }
      }

      // Abre a tela com todas as cartas
      sparkleAnimation.stopAnimation();
      setCurrentCard(null);
      setShowSummary(true);

      setMessage(
        `Pacotinho aberto! ${price} PokéCoins foram utilizadas. ✨`
      );

    } catch (error) {
      console.log('Erro ao abrir pacote:', error);
      sparkleAnimation.stopAnimation();
      setCurrentCard(null);
      setShowSummary(false);
      setMessage('Ocorreu um erro ao abrir o pacotinho. Tente novamente!');
    } finally {
      setLoading(false);
    }
  }

  // Fecha o resumo e volta para a loja
  function continueShopping() {
    setShowSummary(false);
    setCurrentCard(null);
  }

  const rotation = packageRotation.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-8deg', '0deg', '8deg'],
  });

  // Valores usados para o tamanho dos brilhinhos
  const sparkleScale = sparkleAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1.3],
  });

  const sparkleScaleReverse = sparkleAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1.2, 0.6],
  });

  return (
    <>
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.smallTitle}>
          ✦ POKÉMON TCG ✦
        </Text>

        <Text style={styles.title}>
          {setName ? `Pacote ${setName} ♡` : 'Pacotinho Pokémon ♡'}
        </Text>

        <Text style={styles.subtitle}>
          {setName
            ? 'Encontre cartas exclusivas desta expansão!'
            : 'Escolha seu pacotinho!'}
        </Text>

        {/* Saldo de PokéCoins */}
        <View style={styles.coinsBox}>
          <Text style={styles.coinsIcon}>🪙</Text>

          <View>
            <Text style={styles.coinsLabel}>SEU SALDO</Text>

            <Text style={styles.coinsValue}>
              {coins} PokéCoins
            </Text>
          </View>

          <Text style={styles.coinsSparkle}>✦</Text>
        </View>

        {/* Pacotinho */}
        <View style={styles.packageContainer}>

          <Text style={styles.decorationTop}>
            ✦ ｡ﾟ☆ ｡ﾟ✦
          </Text>

          <Animated.View
            style={{
              transform: [
                { scale: packageScale },
                { rotate: rotation },
              ],
            }}
          >
            <Image
              source={require('../../assets/pokemon-pack.png')}
              style={styles.packageImage}
              resizeMode="contain"
            />

            {/* Clarão do pacotinho */}
            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                width: 210,
                height: 245,
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                opacity: tearAnimation.interpolate({
                  inputRange: [0, 0.4, 1],
                  outputRange: [0, 0.65, 0],
                }),
              }}
            />

            {/* Rachadura em zigue-zague */}
            <Animated.Text
              pointerEvents="none"
              style={{
                position: 'absolute',
                alignSelf: 'center',
                top: 45,
                fontSize: 115,
                color: '#FFFFFF',
                textShadowColor: '#78B8ED',
                textShadowRadius: 12,
                opacity: tearAnimation,
                transform: [
                  {
                    scaleY: tearAnimation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.1, 1],
                    }),
                  },
                ],
              }}
            >
              ⚡
            </Animated.Text>
          </Animated.View>

          <Text style={styles.packageText}>
            {setName
              ? `Um mundo de cartas de ${setName} espera por você!`
              : 'Um mundinho cheio de cartinhas espera por você!'}
          </Text>

          <Text style={styles.sparkles}>
            ✧ ｡ﾟ♡ ｡ﾟ✧
          </Text>

          <Text style={styles.decorationBottom}>
            ✦ ✧ ✦
          </Text>
        </View>

        {/* Opções de pacotes */}
        <Text style={styles.optionsTitle}>
          Escolha seu pacote!
        </Text>

        <View style={styles.options}>

          <TouchableOpacity
            style={styles.button}
            onPress={() => handleOpenPack(5)}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>
              ♡ PACOTINHO DE 5 ♡
            </Text>

            <Text style={styles.buttonSubtext}>
              5 cartas • 🪙 100 PokéCoins
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.specialButton]}
            onPress={() => handleOpenPack(10)}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>
              ✨ PACOTINHO DE 10 ✨
            </Text>

            <Text style={styles.buttonSubtext}>
              10 cartas • 🪙 180 PokéCoins
            </Text>
          </TouchableOpacity>

        </View>

        {/* Botão do histórico */}
<TouchableOpacity
  style={styles.historyButton}
  onPress={() => navigation.navigate('PackHistory')}
  activeOpacity={0.8}
>
  <Text style={styles.historyButtonText}>
    📖 Histórico de aberturas
  </Text>
</TouchableOpacity>

                {/* Probabilidades das cartas */}
        <View style={styles.probabilityBox}>

          <TouchableOpacity
            style={styles.probabilityHeader}
            onPress={() =>
              setShowProbabilities(!showProbabilities)
            }
            activeOpacity={0.8}
          >
            <Text style={styles.probabilityTitle}>
              🍀 Chances de encontrar
            </Text>

            <Text style={styles.probabilityArrow}>
              {showProbabilities ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>

          {showProbabilities && (
            <View style={styles.probabilityList}>

              {RARITY_CHANCES.map((item) => (
                <View
                  key={item.name}
                  style={styles.probabilityRow}
                >
                  <View style={styles.probabilityNameContainer}>
                    <View
                      style={[
                        styles.probabilityDot,
                        { backgroundColor: item.color },
                      ]}
                    />

                    <Text style={styles.probabilityName}>
                      {item.name}
                    </Text>
                  </View>

                  <Text style={styles.probabilityValue}>
                    {item.chance}
                  </Text>
                </View>
              ))}

              <Text style={styles.probabilityFooter}>
                ✨ Chances individuais por carta • Total: 100%
              </Text>

            </View>
          )}

        </View>

        {/* Mensagens */}
        {!!message && !loading && (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>
              {message}
            </Text>
          </View>
        )}

        {/* Carregamento */}
        {loading && !currentCard && !showSummary && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator
              size="large"
              color="#82B8E5"
            />

            <Text style={styles.loadingText}>
              Preparando suas cartinhas... ♡
            </Text>
          </View>
        )}

      </ScrollView>

      {/* Modal de revelação individual */}
      <Modal
        visible={currentCard !== null && !showSummary}
        transparent
        animationType="fade"
        onRequestClose={skipOpening}
      >
        <View style={styles.revealOverlay}>

          <Text style={styles.revealTitle}>
            ✨ UMA NOVA CARTINHA! ✨
          </Text>

          <Text style={styles.revealCounter}>
            {currentCard
              ? `${currentCard.index} de ${currentCard.total}`
              : ''}
          </Text>

          {currentCard && (
            <Animated.View
              style={[
                styles.revealCard,
                {
                  borderColor: getRarityTheme(currentCard.card.rarity).color,
                  opacity: revealAnimation,
                  transform: [
                    {
                      scale: revealAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.65, 1],
                      }),
                    },
                    {
                      translateY: revealAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [45, 0],
                      }),
                    },
                  ],
                },
              ]}
            >

              {/* Brilhinhos da carta */}
              {getRarityTheme(currentCard.card.rarity).showSparkles && (
                <>
                  <Animated.Text
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      top: -22,
                      left: -15,
                      fontSize: 30,
                      color: getRarityTheme(currentCard.card.rarity).sparkle,
                      opacity: sparkleAnimation,
                      transform: [{ scale: sparkleScale }],
                      zIndex: 10,
                    }}
                  >
                    ✨
                  </Animated.Text>

                  <Animated.Text
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      top: 65,
                      right: -22,
                      fontSize: 25,
                      color: getRarityTheme(currentCard.card.rarity).sparkle,
                      opacity: sparkleAnimation,
                      transform: [{ scale: sparkleScaleReverse }],
                      zIndex: 10,
                    }}
                  >
                    ✦
                  </Animated.Text>

                  <Animated.Text
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      bottom: 75,
                      left: -20,
                      fontSize: 27,
                      color: getRarityTheme(currentCard.card.rarity).sparkle,
                      opacity: sparkleAnimation,
                      transform: [{ scale: sparkleScaleReverse }],
                      zIndex: 10,
                    }}
                  >
                    ✧
                  </Animated.Text>

                  <Animated.Text
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      bottom: 25,
                      right: -15,
                      fontSize: 30,
                      color: getRarityTheme(currentCard.card.rarity).sparkle,
                      opacity: sparkleAnimation,
                      transform: [{ scale: sparkleScale }],
                      zIndex: 10,
                    }}
                  >
                    ✨
                  </Animated.Text>
                </>
              )}

              {currentCard.card.image ? (
                <Image
                  source={{ uri: currentCard.card.image }}
                  style={styles.revealCardImage}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.revealNoImage}>
                  <Text style={{ fontSize: 65 }}>🃏</Text>
                </View>
              )}

              <Text style={styles.revealCardName}>
                {currentCard.card.name}
              </Text>

              <Text
                style={[
                  styles.revealRarity,
                  {
                    color: getRarityTheme(currentCard.card.rarity).color,
                  },
                ]}
              >
                {currentCard.card.rarity}
              </Text>
            </Animated.View>
          )}

          <Text style={styles.revealHint}>
            ♡ Sua coleção está crescendo! ♡
          </Text>

          <TouchableOpacity
            style={styles.skipButton}
            onPress={skipOpening}
            activeOpacity={0.8}
          >
            <Text style={styles.skipButtonText}>
              Pular abertura »
            </Text>
          </TouchableOpacity>

        </View>
      </Modal>

      {/* Modal com todas as cartas */}
      <Modal
        visible={showSummary}
        transparent
        animationType="fade"
        onRequestClose={continueShopping}
      >
        <View style={styles.summaryOverlay}>

          <View style={styles.summaryPanel}>

            <Text style={styles.summaryTitle}>
              ✨ Suas cartinhas! ✨
            </Text>

            <Text style={styles.summarySubtitle}>
              Você encontrou {cards.length} cartas!
            </Text>

            <ScrollView
              style={styles.summaryScroll}
              contentContainerStyle={styles.summaryGrid}
              showsVerticalScrollIndicator={false}
            >
              {cards.map((card, index) => (
                <View
                  key={index}
                  style={[
                    styles.summaryCard,
                    {
                      borderColor: getRarityTheme(card.rarity).color,
                    },
                  ]}
                >
                  {card.image ? (
                    <Image
                      source={{ uri: card.image }}
                      style={styles.summaryCardImage}
                      resizeMode="contain"
                    />
                  ) : (
                    <View style={styles.summaryNoImage}>
                      <Text style={{ fontSize: 35 }}>🃏</Text>
                    </View>
                  )}

                  <Text
                    style={styles.summaryCardName}
                    numberOfLines={2}
                  >
                    {card.name}
                  </Text>

                  <Text
                    style={[
                      styles.summaryRarity,
                      {
                        color: getRarityTheme(card.rarity).color,
                      },
                    ]}
                  >
                    {card.rarity}
                  </Text>
                </View>
              ))}
            </ScrollView>

            <Text style={styles.summaryFooter}>
              ♡ Todas foram adicionadas ao seu fichário!
            </Text>

            <TouchableOpacity
              style={styles.continueButton}
              onPress={continueShopping}
              activeOpacity={0.8}
            >
              <Text style={styles.continueButtonText}>
                CONTINUAR ♡
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({

  container: {
    flexGrow: 1,
    backgroundColor: '#DCEEFF',
    alignItems: 'center',
    padding: 22,
    paddingBottom: 40,
  },

  smallTitle: {
    color: '#79A9D2',
    fontSize: 13,
    letterSpacing: 3,
    marginTop: 20,
    fontWeight: 'bold',
  },

  title: {
    color: '#456B91',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
  },

  subtitle: {
    color: '#7798B8',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },

  coinsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4FAFF',
    borderWidth: 2,
    borderColor: '#B9D8F2',
    borderRadius: 20,
    paddingVertical: 13,
    paddingHorizontal: 22,
    marginBottom: 22,
    width: '100%',
    justifyContent: 'center',
    gap: 12,
    elevation: 3,
  },

  coinsIcon: {
    fontSize: 30,
  },

  coinsLabel: {
    color: '#88A9C8',
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: 'bold',
  },

  coinsValue: {
    color: '#547FA8',
    fontSize: 18,
    fontWeight: 'bold',
  },

  coinsSparkle: {
    color: '#A9CBE9',
    fontSize: 22,
    marginLeft: 8,
  },

  packageContainer: {
    backgroundColor: '#F5FAFF',
    width: '100%',
    padding: 20,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#B9D8F2',
    marginBottom: 25,
    elevation: 4,
  },

  packageImage: {
    width: 210,
    height: 245,
  },

  decorationTop: {
    color: '#9FC6E8',
    fontSize: 22,
    marginBottom: 5,
  },

  packageText: {
    color: '#6D91B3',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 8,
  },

  sparkles: {
    color: '#A88FC6',
    fontSize: 22,
    marginTop: 12,
  },

  decorationBottom: {
    color: '#9FC6E8',
    fontSize: 18,
    marginTop: 5,
  },

  optionsTitle: {
    color: '#547FA8',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 14,
  },

  options: {
    width: '100%',
    gap: 14,
  },

  button: {
    backgroundColor: '#8FB9DF',
    padding: 17,
    borderRadius: 19,
    width: '100%',
    alignItems: 'center',
    elevation: 3,
    borderWidth: 2,
    borderColor: '#B9D8F2',
  },

  specialButton: {
    backgroundColor: '#A995CC',
    borderColor: '#D4C4E8',
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  buttonSubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 5,
  },

  messageBox: {
    backgroundColor: '#F4FAFF',
    borderWidth: 1,
    borderColor: '#B9D8F2',
    borderRadius: 15,
    padding: 13,
    width: '100%',
    marginTop: 18,
  },

  messageText: {
    color: '#547FA8',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  loadingContainer: {
    alignItems: 'center',
    margin: 25,
  },

  loadingText: {
    color: '#6D91B3',
    marginTop: 12,
  },

  // Fundo escuro da revelação
  revealOverlay: {
    flex: 1,
    backgroundColor: 'rgba(35, 53, 75, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  revealTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },

  revealCounter: {
    color: '#DCEEFF',
    fontSize: 14,
    marginBottom: 22,
  },

  revealCard: {
    width: '82%',
    maxWidth: 330,
    backgroundColor: '#F5FAFF',
    borderRadius: 22,
    borderWidth: 4,
    borderColor: '#B9D8F2',
    padding: 12,
    alignItems: 'center',
    elevation: 15,
  },

  revealCardImage: {
    width: '100%',
    height: 390,
  },

  revealNoImage: {
    width: '100%',
    height: 390,
    backgroundColor: '#DCEEFF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  revealCardName: {
    color: '#456B91',
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 8,
  },

  revealRarity: {
    color: '#987DBB',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 8,
  },

  revealHint: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 25,
  },

  skipButton: {
    backgroundColor: '#F5FAFF',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 20,
    marginTop: 22,
    borderWidth: 2,
    borderColor: '#B9D8F2',
  },

  skipButtonText: {
    color: '#547FA8',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Resumo de todas as cartas
  summaryOverlay: {
    flex: 1,
    backgroundColor: 'rgba(35, 53, 75, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },

  summaryPanel: {
    width: '100%',
    maxWidth: 430,
    maxHeight: '90%',
    backgroundColor: '#EAF5FF',
    borderRadius: 25,
    borderWidth: 3,
    borderColor: '#B9D8F2',
    padding: 17,
    alignItems: 'center',
  },

  summaryTitle: {
    color: '#456B91',
    fontSize: 23,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  summarySubtitle: {
    color: '#7798B8',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 15,
  },

  summaryScroll: {
    width: '100%',
    flexGrow: 0,
    flexShrink: 1,
  },

  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  summaryCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    padding: 7,
    marginBottom: 12,
    alignItems: 'center',
  },

  summaryCardImage: {
    width: '100%',
    height: 145,
  },

  summaryNoImage: {
    width: '100%',
    height: 145,
    backgroundColor: '#DCEEFF',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryCardName: {
    color: '#456B91',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 5,
  },

  summaryRarity: {
    color: '#987DBB',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
  },

  summaryFooter: {
    color: '#6D91B3',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 14,
  },

  continueButton: {
    backgroundColor: '#8FB9DF',
    width: '100%',
    padding: 15,
    borderRadius: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#B9D8F2',
    elevation: 3,
  },

  continueButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

    // Probabilidades das cartas
  probabilityBox: {
    backgroundColor: '#F5FAFF',
    width: '100%',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#B9D8F2',
    marginTop: 22,
    padding: 15,
    elevation: 3,
  },

  probabilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  probabilityTitle: {
    color: '#547FA8',
    fontSize: 16,
    fontWeight: 'bold',
  },

  probabilityArrow: {
    color: '#82A9CE',
    fontSize: 14,
  },

  probabilityList: {
    marginTop: 15,
    gap: 12,
  },

  probabilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#E1EDF8',
  },

  probabilityNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  probabilityDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    marginRight: 9,
  },

  probabilityName: {
    color: '#6688A8',
    fontSize: 13,
    flexShrink: 1,
  },

  probabilityValue: {
    color: '#547FA8',
    fontSize: 14,
    fontWeight: 'bold',
  },

  probabilityFooter: {
    color: '#91AFCB',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
  },

  historyButton: {
  backgroundColor: '#F5FAFF',
  width: '100%',
  padding: 15,
  borderRadius: 18,
  alignItems: 'center',
  borderWidth: 2,
  borderColor: '#B9D8F2',
  marginTop: 15,
  elevation: 2,
},

historyButtonText: {
  color: '#547FA8',
  fontSize: 14,
  fontWeight: 'bold',
},

});
