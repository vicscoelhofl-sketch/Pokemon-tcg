
import React, { useEffect, useState, useRef } from 'react';

import { Animated, Easing } from 'react-native';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';

import { getSetDetails } from '../services/pokemonApi';
import { loadCollection } from '../services/storage';

export default function SetDetailsScreen({ route, navigation }) {
  const { setId, setName } = route.params;

  const [setCards, setSetCards] = useState([]);
  const [collection, setCollection] = useState({});
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);

  const cardsPerPage = 9;

  // ANIMAÇÃO DAS PÁGINAS
  const pageAnimation = useRef(new Animated.Value(1)).current;

  // ANIMAÇÃO DAS CARTAS
  const cardAnimations = useRef({}).current;
  const [animatingCard, setAnimatingCard] = useState(null);

  function getCardAnimation(cardId) {
    if (!cardAnimations[cardId]) {
      cardAnimations[cardId] = {
        scale: new Animated.Value(1),
        translateY: new Animated.Value(0),
        glow: new Animated.Value(0),
      };
    }

    return cardAnimations[cardId];
  }

  function openCard(owned, cardId) {
    if (!owned || animatingCard) return;

    setAnimatingCard(cardId);

    const animation = getCardAnimation(cardId);

    Animated.parallel([
      Animated.sequence([
        Animated.timing(animation.scale, {
          toValue: 1.08,
          duration: 180,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(animation.scale, {
          toValue: 1.13,
          duration: 180,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),

      Animated.timing(animation.translateY, {
        toValue: -12,
        duration: 360,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),

      Animated.sequence([
        Animated.timing(animation.glow, {
  toValue: 1,
  duration: 180,
  useNativeDriver: true,
}),
Animated.timing(animation.glow, {
  toValue: 0.7,
  duration: 180,
  useNativeDriver: true,
}),
      ]),
    ]).start(() => {
      navigation.navigate('CardDetails', {
        card: owned,
      });

      animation.scale.setValue(1);
      animation.translateY.setValue(0);
      animation.glow.setValue(0);

      setAnimatingCard(null);
    });
  }

  function changePage(nextPage) {
    Animated.timing(pageAnimation, {
      toValue: 0,
      duration: 130,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start(() => {
      setCurrentPage(nextPage);

      pageAnimation.setValue(0);

      Animated.timing(pageAnimation, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  }

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      try {
        const details = await getSetDetails(setId);
        const saved = await loadCollection();

        setSetCards(details?.cards || []);
        setCollection(saved || {});
        setCurrentPage(0);
      } catch (error) {
        console.log('Erro ao carregar expansão:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [setId]);

  const getOwnedCard = (card) => {
    return collection[card.id] || null;
  };

  const ownedCards = setCards.filter(
    (card) => getOwnedCard(card)
  );

  const totalCards = setCards.length;
  const foundCards = ownedCards.length;
  const missingCards = totalCards - foundCards;

  const progress = totalCards
    ? Math.round((foundCards / totalCards) * 100)
    : 0;

  const totalPages = Math.ceil(totalCards / cardsPerPage);

  const currentCards = setCards.slice(
    currentPage * cardsPerPage,
    (currentPage + 1) * cardsPerPage
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#8FB9DF" />
        <Text style={styles.subtitle}>
          Preparando seu fichário... ♡
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >

      {/* CABEÇALHO */}
      <View style={styles.header}>
        <Text style={styles.miniTitle}>
          ✦ POKÉMON TCG ARCHIVE ✦
        </Text>

        <Text style={styles.title}>
          {setName}
        </Text>

        <Text style={styles.subtitle}>
          Minha coleção especial ♡
        </Text>

        <View style={styles.headerDecoration}>
          <Text style={styles.decorationText}>
            ♡ ⚡ ✧ ⚡ ♡
          </Text>
        </View>
      </View>

      {/* PROGRESSO */}
      <View style={styles.progressBox}>
        <Text style={styles.progressTitle}>
          ✨ Progresso da expansão
        </Text>

        <Text style={styles.progressNumber}>
          {foundCards} / {totalCards}
        </Text>

        <Text style={styles.progressLabel}>
          cartas encontradas
        </Text>

        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress}%` },
            ]}
          />
        </View>

        <Text style={styles.percentage}>
          {progress}% completo ✨
        </Text>

        {progress === 100 && totalCards > 0 ? (
          <Text style={styles.completeMessage}>
            🏆 Expansão completa! Parabéns!
          </Text>
        ) : (
          <Text style={styles.missing}>
            Faltam {missingCards} cartas! ♡
          </Text>
        )}
      </View>

      {/* PACOTINHO */}
      <View style={styles.packBox}>
        <Text style={styles.packDecoration}>
          ♡ ✧ ♡
        </Text>

        <Text style={styles.packTitle}>
          Seu pacote especial
        </Text>

        <Text style={styles.packDescription}>
          Encontre novas cartas de {setName}!
        </Text>

        <TouchableOpacity
          style={styles.packButton}
          onPress={() =>
            navigation.navigate('Pack', {
              setId,
              setName,
            })
          }
          activeOpacity={0.8}
        >
          <Text style={styles.packButtonText}>
            ✨ Abrir pacote desta expansão
          </Text>
        </TouchableOpacity>
      </View>

      {/* PÁGINAS DO FICHÁRIO */}
      <View style={styles.pageHeading}>
        <Text style={styles.sectionTitle}>
          📚 Meu álbum de cartas
        </Text>

        <Text style={styles.pageSubtitle}>
          Cada espaço guarda uma descoberta ♡
        </Text>
      </View>

      <Animated.View
        style={[
          styles.binderPage,
          {
            opacity: pageAnimation,
            transform: [
              {
                translateX: pageAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.ringColumn}>
          <View style={styles.ring} />
          <View style={styles.ring} />
          <View style={styles.ring} />
          <View style={styles.ring} />
          <View style={styles.ring} />
        </View>

        <View style={styles.cardsGrid}>
          {currentCards.map((card, index) => {
            const owned = getOwnedCard(card);

            const localNumber =
              card.localId ||
              String(currentPage * cardsPerPage + index + 1);

            const animation = getCardAnimation(card.id);

           const glowOpacity = animation.glow;

            return (
              <Animated.View
                key={card.id || index}
                style={{
                  width: '31.5%',
                  marginBottom: 10,
                  zIndex: animatingCard === card.id ? 10 : 1,
                  transform: [
                    { scale: animation.scale },
                    { translateY: animation.translateY },
                  ],
                }}
              >
                <TouchableOpacity
                  activeOpacity={1}
                  style={[
                    styles.cardSlot,
                    owned && styles.ownedSlot,
                    {
                      width: '100%',
                      marginBottom: 0,
                     borderColor: owned ? '#E5A9C4' : '#D2E6F8',
                      shadowColor: '#E5A9C4',
                      shadowOpacity: animatingCard === card.id ? 0.45 : 0,
                      shadowRadius: 12,
                      elevation: animatingCard === card.id ? 8 : 0,
                    },
                  ]}
                  disabled={!owned || !!animatingCard}
                  onPress={() => openCard(owned, card.id)}
                >
                  <Text style={styles.cardNumber}>
                    #{localNumber}
                  </Text>

                  {owned && owned.image ? (
                    <Image
                      source={{ uri: owned.image }}
                      style={styles.cardImage}
                      resizeMode="contain"
                    />
                  ) : (
                    <View style={styles.emptyCard}>
                      <Text style={styles.emptySymbol}>
                        {owned ? '🃏' : '✧'}
                      </Text>

                      <Text style={styles.emptyLabel}>
                        {owned ? 'Sem imagem' : 'Faltando'}
                      </Text>
                    </View>
                  )}

                  <Text
                    style={styles.cardName}
                    numberOfLines={2}
                  >
                    {owned ? owned.name : '???'}
                  </Text>

                  {owned ? (
                    <Text style={styles.quantity}>
                      x{owned.quantity || 1}
                    </Text>
                  ) : (
                    <Text style={styles.notFound}>
                      Ainda não tenho
                    </Text>
                  )}
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>
      </Animated.View>

      {/* NAVEGAÇÃO */}
      <View style={styles.pageNavigation}>
        <TouchableOpacity
          style={[
            styles.pageButton,
            currentPage === 0 && styles.disabledButton,
          ]}
          disabled={currentPage === 0}
          onPress={() => changePage(currentPage - 1)}
        >
          <Text style={styles.pageButtonText}>
            ‹ Anterior
          </Text>
        </TouchableOpacity>

        <Text style={styles.pageNumber}>
          {totalPages === 0 ? 0 : currentPage + 1} / {totalPages}
        </Text>

        <TouchableOpacity
          style={[
            styles.pageButton,
            currentPage >= totalPages - 1 && styles.disabledButton,
          ]}
          disabled={currentPage >= totalPages - 1}
          onPress={() => changePage(currentPage + 1)}
        >
          <Text style={styles.pageButtonText}>
            Próxima ›
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        ✧ Continue colecionando! ✧
      </Text>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  // FUNDO
  container: {
    flexGrow: 1,
    backgroundColor: '#DCEEFF',
    padding: 15,
    paddingBottom: 40,
  },

  loading: {
    flex: 1,
    backgroundColor: '#DCEEFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // CABEÇALHO
  header: {
    backgroundColor: '#F5FAFF',
    borderRadius: 22,
    padding: 22,
    marginTop: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#B9D8F2',
  },

  miniTitle: {
    color: '#A995CC',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#456B91',
    textAlign: 'center',
    marginTop: 12,
  },

  subtitle: {
    color: '#91AFCB',
    textAlign: 'center',
    marginTop: 8,
  },

  headerDecoration: {
    marginTop: 12,
  },

  decorationText: {
    color: '#E5A9C4',
    fontSize: 19,
    letterSpacing: 4,
  },

  // PROGRESSO
  progressBox: {
    backgroundColor: '#F5FAFF',
    padding: 20,
    borderRadius: 20,
    marginTop: 20,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    alignItems: 'center',
  },

  progressTitle: {
    color: '#547FA8',
    fontWeight: 'bold',
    fontSize: 15,
  },

  progressNumber: {
    color: '#A995CC',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 12,
  },

  progressLabel: {
    color: '#91AFCB',
    marginTop: 3,
  },

  progressBackground: {
    width: '100%',
    height: 15,
    backgroundColor: '#E1EDF8',
    borderRadius: 10,
    marginTop: 20,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#8FB9DF',
    borderRadius: 10,
  },

  percentage: {
    color: '#8FB9DF',
    fontWeight: 'bold',
    marginTop: 12,
  },

  missing: {
    color: '#D994B5',
    fontSize: 13,
    marginTop: 8,
  },

  completeMessage: {
    color: '#A995CC',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
  },

  // PACOTINHO
  packBox: {
    backgroundColor: '#F9E5EF',
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    borderWidth: 1.5,
    borderColor: '#E5B5CC',
    alignItems: 'center',
  },

  packDecoration: {
    color: '#D994B5',
    fontSize: 20,
    marginBottom: 5,
  },

  packTitle: {
    color: '#547FA8',
    fontSize: 19,
    fontWeight: 'bold',
  },

  packDescription: {
    color: '#A77F98',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 15,
  },

  packButton: {
    backgroundColor: '#D994B5',
    paddingVertical: 14,
    paddingHorizontal: 15,
    borderRadius: 15,
    width: '100%',
    alignItems: 'center',
  },

  packButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  // PÁGINAS
  pageHeading: {
    marginTop: 28,
    marginBottom: 15,
  },

  sectionTitle: {
    color: '#547FA8',
    fontWeight: 'bold',
    fontSize: 20,
  },

  pageSubtitle: {
    color: '#91AFCB',
    marginTop: 5,
    fontSize: 12,
  },

  binderPage: {
    backgroundColor: '#F5FAFF',
    borderRadius: 18,
    padding: 12,
    paddingLeft: 25,
    borderWidth: 2,
    borderColor: '#B9D8F2',
    flexDirection: 'row',
  },

  ringColumn: {
    position: 'absolute',
    left: 5,
    top: 20,
    bottom: 20,
    justifyContent: 'space-around',
    zIndex: 2,
  },

  ring: {
    width: 13,
    height: 13,
    borderRadius: 10,
    backgroundColor: '#E5A9C4',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  cardsGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  cardSlot: {
    backgroundColor: '#EAF5FF',
    borderRadius: 10,
    padding: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D2E6F8',
    minHeight: 145,
  },

  ownedSlot: {
    borderColor: '#B9D8F2',
    backgroundColor: '#FFFFFF',
  },

  cardNumber: {
    color: '#91AFCB',
    fontSize: 10,
    fontWeight: 'bold',
    alignSelf: 'flex-start',
    marginBottom: 3,
  },

  cardImage: {
    width: '100%',
    height: 105,
  },

  emptyCard: {
    width: '100%',
    height: 105,
    backgroundColor: '#F9E5EF',
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#E5B5CC',
  },

  emptySymbol: {
    color: '#D994B5',
    fontSize: 27,
  },

  emptyLabel: {
    color: '#A77F98',
    fontSize: 9,
    marginTop: 5,
  },

  cardName: {
    color: '#456B91',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 5,
  },

  quantity: {
    color: '#A995CC',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 3,
  },

  notFound: {
    color: '#D994B5',
    fontSize: 9,
    marginTop: 3,
    textAlign: 'center',
  },

  // NAVEGAÇÃO
  pageNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 10,
  },

  pageButton: {
    backgroundColor: '#8FB9DF',
    paddingVertical: 11,
    paddingHorizontal: 15,
    borderRadius: 12,
  },

  disabledButton: {
    backgroundColor: '#B9D8F2',
  },

  pageButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  pageNumber: {
    color: '#456B91',
    fontWeight: 'bold',
    fontSize: 15,
  },

  footer: {
    color: '#A995CC',
    textAlign: 'center',
    marginTop: 25,
    marginBottom: 20,
    fontWeight: 'bold',
  },

});
