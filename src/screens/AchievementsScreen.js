
import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Easing,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import {
  loadCollection,
  loadFavorites,
} from '../services/storage';

import {
  getCollections,
  getSetDetails,
} from '../services/pokemonApi';

import {
  loadArcadeStats,
  getArcadeAchievements,
} from '../services/achievementService';

export default function AchievementsScreen() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  const progressAnimation = useRef(
    new Animated.Value(0)
  ).current;

  // As animações acompanham a quantidade de medalhas
  const medalAnimations = useRef([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadAchievements() {
        setLoading(true);

        try {
          const collection = await loadCollection();
          const favorites = await loadFavorites();
          const arcadeStats = await loadArcadeStats();

          const cards = Object.values(collection);
          const sets = await getCollections();

          let completedSets = 0;

          for (const set of sets) {
            const details = await getSetDetails(set.id);

            if (!details?.cards?.length) continue;

            const ownedCount = details.cards.filter(
              (card) => collection[card.id]
            ).length;

            if (ownedCount === details.cards.length) {
              completedSets++;
            }
          }

          const totalCards = cards.length;

          const ultraRare = cards.some((card) =>
            /double rare|ultra|secret|special|hyper|illustration|black white rare|ace spec|radiant rare|amazing rare/i.test(
              card.rarity || ''
            )
          );

          const collectionAchievements = [
            {
              id: 'first',
              icon: '🌱',
              title: 'Primeira captura',
              description: 'Consiga sua primeira carta.',
              unlocked: totalCards >= 1,
            },
            {
              id: 'collector',
              icon: '⭐',
              title: 'Colecionador',
              description: 'Consiga 10 cartas diferentes.',
              unlocked: totalCards >= 10,
            },
            {
              id: 'rare',
              icon: '💎',
              title: 'Caçador de raridades',
              description: 'Consiga uma carta ultrarrara.',
              unlocked: ultraRare,
            },
            {
              id: 'complete',
              icon: '📚',
              title: 'Complecionista',
              description: 'Complete uma expansão.',
              unlocked: completedSets >= 1,
            },
            {
              id: 'favorite',
              icon: '💖',
              title: 'Coração de ouro',
              description: 'Favorite 5 cartas.',
              unlocked: favorites.length >= 5,
            },
          ];

          const arcadeAchievements = getArcadeAchievements(
            arcadeStats
          );

          const list = [
            ...collectionAchievements,
            ...arcadeAchievements,
          ];

          if (!active) return;

          medalAnimations.current = list.map(
            () => new Animated.Value(0)
          );

          setAchievements(list);
        } catch (error) {
          console.log('Erro ao carregar conquistas:', error);
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadAchievements();

      return () => {
        active = false;
      };
    }, [])
  );

  const unlockedCount = achievements.filter(
    (item) => item.unlocked
  ).length;

  const progress = achievements.length > 0
    ? unlockedCount / achievements.length
    : 0;

  // Animação da barra e das medalhas
  useEffect(() => {
    if (loading) return;

    progressAnimation.setValue(0);

    Animated.timing(progressAnimation, {
      toValue: progress,
      duration: 1000,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();

    achievements.forEach((item, index) => {
      const animation = medalAnimations.current[index];

      if (!animation) return;

      animation.stopAnimation();
      animation.setValue(0);

      if (item.unlocked) {
        Animated.sequence([
          Animated.delay(index * 80),
          Animated.spring(animation, {
            toValue: 1,
            friction: 5,
            tension: 70,
            useNativeDriver: true,
          }),
        ]).start();
      }
    });
  }, [loading, progress, achievements]);

  const progressWidth = progressAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const collectionAchievements = achievements.filter(
    (item) => [
      'first',
      'collector',
      'rare',
      'complete',
      'favorite',
    ].includes(item.id)
  );

  const arcadeAchievements = achievements.filter(
    (item) => ![
      'first',
      'collector',
      'rare',
      'complete',
      'favorite',
    ].includes(item.id)
  );

  function renderAchievement(item, index) {
    const animation = medalAnimations.current[index];

    return (
      <Animated.View
        key={item.id}
        style={[
          styles.achievement,
          !item.unlocked && styles.locked,
          item.unlocked && animation && {
            transform: [
              {
                scale: animation,
              },
            ],
          },
        ]}
      >
        <View
          style={[
            styles.iconBox,
            item.unlocked && styles.unlockedIconBox,
          ]}
        >
          <Text style={styles.icon}>
            {item.icon}
          </Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.achievementTitle}>
            {item.title}
          </Text>

          <Text style={styles.description}>
            {item.description}
          </Text>

          <Text
            style={[
              styles.status,
              item.unlocked
                ? styles.unlockedText
                : styles.lockedText,
            ]}
          >
            {item.unlocked
              ? '✓ Desbloqueada!'
              : '🔒 Ainda não desbloqueada'}
          </Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >

        {/* CAPA */}
        <View style={styles.cover}>
          <Text style={styles.decoration}>
            ✦ ♡ ✦
          </Text>

          <Text style={styles.miniTitle}>
            POKÉMON TCG ARCHIVE
          </Text>

          <Text style={styles.title}>
            Minhas Conquistas
          </Text>

          <Text style={styles.subtitle}>
            Cada conquista conta uma história!
          </Text>

          <View style={styles.counterBox}>
            <Text style={styles.counterNumber}>
              {unlockedCount}/{achievements.length}
            </Text>

            <Text style={styles.counterLabel}>
              medalhas desbloqueadas
            </Text>
          </View>

          {/* BARRA DE PROGRESSO */}
          <View style={styles.progressSection}>
            <View style={styles.progressLabels}>
              <Text style={styles.progressTitle}>
                Meu progresso
              </Text>

              <Text style={styles.progressPercent}>
                {Math.round(progress * 100)}%
              </Text>
            </View>

            <View style={styles.progressBackground}>
              <Animated.View
                style={[
                  styles.progressFill,
                  { width: progressWidth },
                ]}
              />
            </View>
          </View>
        </View>

        {loading ? (
          <Text style={styles.message}>
            Preparando suas medalhas... ♡
          </Text>
        ) : (
          <>
            {/* CONQUISTAS DA COLEÇÃO */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                ✦ Coleção
              </Text>

              <Text style={styles.sectionSubtitle}>
                Suas aventuras como colecionador
              </Text>
            </View>

            {collectionAchievements.map((item) => {
              const index = achievements.findIndex(
                (achievement) => achievement.id === item.id
              );

              return renderAchievement(item, index);
            })}

            {/* CONQUISTAS DO ARCADE */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                ✦ Arcade
              </Text>

              <Text style={styles.sectionSubtitle}>
                Desafios e recordes dos minigames
              </Text>
            </View>

            {arcadeAchievements.map((item) => {
              const index = achievements.findIndex(
                (achievement) => achievement.id === item.id
              );

              return renderAchievement(item, index);
            })}
          </>
        )}

        <Text style={styles.footer}>
          Continue jogando e colecionando para conquistar todas! ♡
        </Text>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#DCEEFF',
  },

  container: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 30,
  },

  cover: {
    backgroundColor: '#F5FAFF',
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#B9D8F2',
    marginBottom: 25,
  },

  decoration: {
    fontSize: 22,
    color: '#D994B5',
    marginBottom: 12,
  },

  miniTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 3,
    color: '#7798B8',
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 12,
    textAlign: 'center',
  },

  subtitle: {
    color: '#7798B8',
    marginTop: 8,
    textAlign: 'center',
  },

  counterBox: {
    backgroundColor: '#EAF5FF',
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 18,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D2E6F8',
  },

  counterNumber: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#8FB9DF',
  },

  counterLabel: {
    color: '#7798B8',
    fontSize: 12,
  },

  progressSection: {
    width: '100%',
    marginTop: 22,
  },

  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 9,
  },

  progressTitle: {
    color: '#456B91',
    fontSize: 13,
    fontWeight: 'bold',
  },

  progressPercent: {
    color: '#D994B5',
    fontWeight: 'bold',
    fontSize: 13,
  },

  progressBackground: {
    width: '100%',
    height: 13,
    backgroundColor: '#EAF5FF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D2E6F8',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#D994B5',
    borderRadius: 20,
  },

  sectionHeader: {
    marginBottom: 13,
    marginTop: 5,
    paddingHorizontal: 4,
  },

  sectionTitle: {
    color: '#456B91',
    fontSize: 19,
    fontWeight: 'bold',
  },

  sectionSubtitle: {
    color: '#7798B8',
    fontSize: 12,
    marginTop: 4,
  },

  achievement: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5FAFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#B9D8F2',
  },

  locked: {
    opacity: 0.55,
  },

  iconBox: {
    width: 62,
    height: 62,
    backgroundColor: '#EAF5FF',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#D2E6F8',
  },

  unlockedIconBox: {
    backgroundColor: '#F5DCE8',
    borderColor: '#E5B5CC',
  },

  icon: {
    fontSize: 30,
  },

  info: {
    flex: 1,
  },

  achievementTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#456B91',
  },

  description: {
    color: '#7798B8',
    fontSize: 12,
    marginTop: 5,
  },

  status: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 8,
  },

  unlockedText: {
    color: '#78A88D',
  },

  lockedText: {
    color: '#91AFCB',
  },

  message: {
    color: '#7798B8',
    textAlign: 'center',
    marginTop: 30,
  },

  footer: {
    color: '#7798B8',
    textAlign: 'center',
    marginVertical: 20,
    fontSize: 12,
  },
});
