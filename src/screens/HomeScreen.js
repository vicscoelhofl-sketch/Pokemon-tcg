
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import {
  loadCollection,
  loadFavorites,
  loadCoins,
} from '../services/storage';

import { loadAchievements } from '../services/achievementService';

export default function HomeScreen({ navigation }) {
  const [collection, setCollection] = useState({});
  const [favorites, setFavorites] = useState([]);
  const [coins, setCoins] = useState(500);
  const [achievements, setAchievements] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const savedCollection = await loadCollection();
      const savedFavorites = await loadFavorites();
      const savedCoins = await loadCoins();

      setCollection(savedCollection || {});
      setFavorites(savedFavorites || []);
      setCoins(savedCoins ?? 500);

      const savedAchievements = await loadAchievements();
      setAchievements(savedAchievements || []);
    } catch (error) {
      console.log('Erro ao carregar dados da Home:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const cards = Object.values(collection);

  const totalCards = cards.reduce(
    (total, card) => total + (card.quantity || 1),
    0
  );

  const totalSets = new Set(
    cards
      .map((card) => card.set?.id)
      .filter(Boolean)
  ).size;

  const favoriteCards = cards.filter(
    (card) => favorites.includes(card.id)
  );

  const featuredCard =
    favoriteCards.length > 0
      ? favoriteCards[0]
      : cards.length > 0
        ? cards[0]
        : null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >

      {/* CABEÇALHO */}

      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.smallTitle}>
            ✦ POKÉMON TCG ARCHIVE ✦
          </Text>

          <Text style={styles.title}>
            Olá, colecionador! ♡
          </Text>

          <Text style={styles.subtitle}>
            Sua coleção está esperando por você.
          </Text>
        </View>

        <View style={styles.profileDecoration}>
          <Text style={styles.profileEmoji}>🎀</Text>
        </View>
      </View>

      {/* RESUMO DA COLEÇÃO */}

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>
            ✨ Resumo da coleção
          </Text>

          <Text style={styles.sectionCaption}>
            Seu progresso
          </Text>
        </View>

        <View style={styles.statsGrid}>

          <View style={[styles.statCard, styles.blueCard]}>
            <Text style={styles.statIcon}>🃏</Text>
            <Text style={styles.statNumber}>{totalCards}</Text>
            <Text style={styles.statLabel}>Cartas coletadas</Text>
          </View>

          <View style={[styles.statCard, styles.pinkCard]}>
            <Text style={styles.statIcon}>📚</Text>
            <Text style={styles.statNumber}>{totalSets}</Text>
            <Text style={styles.statLabel}>Expansões</Text>
          </View>

          <View style={[styles.statCard, styles.lilacCard]}>
            <Text style={styles.statIcon}>⭐</Text>
            <Text style={styles.statNumber}>{favorites.length}</Text>
            <Text style={styles.statLabel}>Favoritas</Text>
          </View>

          <View style={[styles.statCard, styles.blueCard]}>
            <Text style={styles.statIcon}>🪙</Text>
            <Text style={styles.statNumber}>{coins}</Text>
            <Text style={styles.statLabel}>PokéCoins</Text>
          </View>

        </View>
      </View>

      {/* CARTA EM DESTAQUE */}

      <View style={styles.featuredBox}>
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>
            💗 Carta em destaque
          </Text>

          <Text style={styles.sectionCaption}>
            ✧ especial
          </Text>
        </View>

        {featuredCard ? (
          <TouchableOpacity
            style={styles.featuredContent}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('CardDetails', {
                card: featuredCard,
              })
            }
          >
            {featuredCard.image ? (
              <Image
                source={{ uri: featuredCard.image }}
                style={styles.featuredImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.featuredPlaceholder}>
                <Text style={styles.placeholderEmoji}>🃏</Text>
              </View>
            )}

            <View style={styles.featuredInfo}>
              <Text style={styles.featuredName}>
                {featuredCard.name}
              </Text>

              <Text style={styles.featuredDescription}>
                {favorites.includes(featuredCard.id)
                  ? 'Uma das estrelas da sua coleção!'
                  : 'Sua coleção está crescendo!'}
              </Text>

              <Text style={styles.featuredRarity}>
                ✧ {featuredCard.rarity || 'Carta especial'}
              </Text>

              <Text style={styles.featuredLink}>
                Ver detalhes →
              </Text>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.emptyFeatured}>
            <Text style={styles.emptyEmoji}>🌸</Text>

            <Text style={styles.emptyTitle}>
              Sua primeira carta espera por você!
            </Text>

            <Text style={styles.emptyText}>
              Abra um pacotinho para começar sua coleção.
            </Text>

            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => navigation.navigate('Pack')}
            >
              <Text style={styles.emptyButtonText}>
                Explorar pacotes ♡
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* MEUS ESPAÇOS */}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          ✧ Seus espaços
        </Text>

        <Text style={styles.sectionSubtitle}>
          Organize suas cartas do seu jeito!
        </Text>

        <View style={styles.quickGrid}>

          {/* MINHA COLEÇÃO */}

          <TouchableOpacity
            style={[styles.quickCard, styles.blueCard]}
            onPress={() => navigation.navigate('Cards')}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconContainer}>
              <Text style={styles.quickIcon}>🗂️</Text>
            </View>

            <Text style={styles.quickTitle}>
              Minha coleção
            </Text>

            <Text style={styles.quickDescription}>
              Todas as cartas obtidas
            </Text>

            <Text style={styles.quickArrow}>
              Explorar →
            </Text>
          </TouchableOpacity>

          {/* MEUS FICHÁRIOS */}

          <TouchableOpacity
            style={[styles.quickCard, styles.pinkCard]}
            onPress={() => navigation.navigate('MyBinders')}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconContainer}>
              <Text style={styles.quickIcon}>📔</Text>
            </View>

            <Text style={styles.quickTitle}>
              Meus fichários
            </Text>

            <Text style={styles.quickDescription}>
              Crie e decore seus próprios fichários
            </Text>

            <Text style={styles.quickArrow}>
              Personalizar →
            </Text>
          </TouchableOpacity>

        </View>
      </View>

      {/* CONQUISTAS */}

      <TouchableOpacity
        style={styles.achievementsBox}
        onPress={() => navigation.navigate('Achievements')}
        activeOpacity={0.85}
      >
        <View style={styles.achievementHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              🏅 Suas conquistas
            </Text>

            <Text style={styles.achievementSubtitle}>
              Continue completando desafios!
            </Text>
          </View>

          <Text style={styles.arrow}>→</Text>
        </View>

        <View style={styles.medalsRow}>
          {achievements.length > 0 ? (
            achievements.slice(0, 4).map((achievement, index) => (
              <View
                key={achievement.id || index}
                style={styles.medal}
              >
                <Text style={styles.medalEmoji}>
                  {achievement.emoji || '🏅'}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.noMedals}>
              ✧ Suas primeiras medalhas estão esperando!
            </Text>
          )}
        </View>
      </TouchableOpacity>

      {/* OUTRAS PÁGINAS */}

      <View style={styles.otherButtons}>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Pack')}
        >
          <Text style={styles.secondaryButtonText}>
            🎁 Pacotinhos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Favorites')}
        >
          <Text style={styles.secondaryButtonText}>
            ★ Meus Favoritos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Stats')}
        >
          <Text style={styles.secondaryButtonText}>
            📊 Minhas Estatísticas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.arcadeButton}
          onPress={() => navigation.navigate('Arcade')}
        >
          <Text style={styles.arcadeButtonText}>
            🎮 Arcade Pokémon
          </Text>
        </TouchableOpacity>

      </View>

      <Text style={styles.footer}>
        ✧ Continue colecionando! ♡
      </Text>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  screen: {
    flex: 1,
    backgroundColor: '#DCEEFF',
  },

  container: {
    padding: 16,
    paddingBottom: 40,
  },

  // CABEÇALHO

  header: {
    backgroundColor: '#F5FAFF',
    borderRadius: 22,
    padding: 20,
    marginTop: 8,
    marginBottom: 22,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerText: {
    flex: 1,
  },

  smallTitle: {
    color: '#A995CC',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  title: {
    color: '#456B91',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 10,
  },

  subtitle: {
    color: '#91AFCB',
    fontSize: 12,
    marginTop: 7,
  },

  profileDecoration: {
    backgroundColor: '#F9E5EF',
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },

  profileEmoji: {
    fontSize: 29,
  },

  // SEÇÕES

  section: {
    marginBottom: 22,
  },

  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  sectionTitle: {
    color: '#547FA8',
    fontSize: 17,
    fontWeight: 'bold',
  },

  sectionCaption: {
    color: '#A995CC',
    fontSize: 11,
    fontWeight: 'bold',
  },

  sectionSubtitle: {
    color: '#91AFCB',
    fontSize: 11,
    marginTop: 5,
    marginBottom: 12,
  },

  // ESTATÍSTICAS

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  statCard: {
    width: '48.5%',
    borderRadius: 17,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#B9D8F2',
  },

  blueCard: {
    backgroundColor: '#F5FAFF',
    borderColor: '#B9D8F2',
  },

  pinkCard: {
    backgroundColor: '#F9E5EF',
    borderColor: '#E5B5CC',
  },

  lilacCard: {
    backgroundColor: '#F0EBFA',
    borderColor: '#D5C6EA',
  },

  statIcon: {
    fontSize: 22,
  },

  statNumber: {
    color: '#456B91',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 7,
  },

  statLabel: {
    color: '#7798B8',
    fontSize: 11,
    marginTop: 3,
  },

  // CARTA EM DESTAQUE

  featuredBox: {
    backgroundColor: '#F5FAFF',
    borderRadius: 20,
    padding: 15,
    marginBottom: 22,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
  },

  featuredContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF5FF',
    borderRadius: 15,
    padding: 10,
  },

  featuredImage: {
    width: 112,
    height: 150,
  },

  featuredPlaceholder: {
    width: 112,
    height: 150,
    backgroundColor: '#F9E5EF',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  placeholderEmoji: {
    fontSize: 35,
  },

  featuredInfo: {
    flex: 1,
    paddingLeft: 12,
  },

  featuredName: {
    color: '#456B91',
    fontSize: 18,
    fontWeight: 'bold',
  },

  featuredDescription: {
    color: '#7798B8',
    fontSize: 11,
    marginTop: 7,
  },

  featuredRarity: {
    color: '#A995CC',
    fontSize: 11,
    marginTop: 12,
    fontWeight: 'bold',
  },

  featuredLink: {
    color: '#D994B5',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 15,
  },

  emptyFeatured: {
    backgroundColor: '#EAF5FF',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },

  emptyEmoji: {
    fontSize: 35,
  },

  emptyTitle: {
    color: '#456B91',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
  },

  emptyText: {
    color: '#7798B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },

  emptyButton: {
    backgroundColor: '#D994B5',
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 15,
  },

  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  // MEUS ESPAÇOS

  quickGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  quickCard: {
    width: '48.5%',
    padding: 14,
    borderRadius: 17,
    borderWidth: 1,
    minHeight: 175,
  },

  quickIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  quickIcon: {
    fontSize: 26,
  },

  quickTitle: {
    color: '#456B91',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 11,
  },

  quickDescription: {
    color: '#7798B8',
    fontSize: 10,
    marginTop: 5,
    lineHeight: 15,
  },

  quickArrow: {
    color: '#A995CC',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 12,
  },

  // CONQUISTAS

  achievementsBox: {
    backgroundColor: '#F5FAFF',
    borderRadius: 20,
    padding: 17,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    marginBottom: 20,
  },

  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  achievementSubtitle: {
    color: '#91AFCB',
    fontSize: 11,
    marginTop: 5,
  },

  arrow: {
    color: '#D994B5',
    fontSize: 24,
    fontWeight: 'bold',
  },

  medalsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    flexWrap: 'wrap',
  },

  medal: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#F9E5EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },

  medalEmoji: {
    fontSize: 24,
  },

  noMedals: {
    color: '#91AFCB',
    fontSize: 11,
  },

  // OUTROS BOTÕES

  otherButtons: {
    gap: 10,
  },

  secondaryButton: {
    backgroundColor: '#F5FAFF',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#B9D8F2',
  },

  secondaryButtonText: {
    color: '#547FA8',
    fontSize: 13,
    fontWeight: 'bold',
  },

  arcadeButton: {
    backgroundColor: '#A995CC',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },

  arcadeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  footer: {
    color: '#A995CC',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 25,
  },

});
