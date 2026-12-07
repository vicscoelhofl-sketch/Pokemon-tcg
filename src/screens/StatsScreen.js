
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import {
  loadCollection,
  loadFavorites,
} from '../services/storage';

import { getCollections, getSetDetails } from '../services/pokemonApi';

export default function StatsScreen() {
  const [cards, setCards] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [sets, setSets] = useState([]);
  const [setProgress, setSetProgress] = useState([]);

  useFocusEffect(
    useCallback(() => {
      async function loadStats() {
        const collection = await loadCollection();
        const favoriteList = await loadFavorites();
        const allSets = await getCollections();

        const collectionCards = Object.values(collection);

        setCards(collectionCards);
        setFavorites(favoriteList);
        setSets(allSets);

        const progressData = await Promise.all(
          allSets.map(async (set) => {
            try {
              const details = await getSetDetails(set.id);

              const owned = details.cards.filter(
                (card) => collection[card.id]
              ).length;

              return {
                id: set.id,
                name: set.name,
                total: details.cards.length,
                owned,
                percentage: details.cards.length
                  ? Math.round((owned / details.cards.length) * 100)
                  : 0,
              };
            } catch (error) {
              return null;
            }
          })
        );

        setSetProgress(progressData.filter(Boolean));
      }

      loadStats();
    }, [])
  );

  const totalCopies = cards.reduce(
    (total, card) => total + (card.quantity || 1),
    0
  );

  const rarities = [
    {
      name: 'Comum',
      match: ['common', 'comum'],
      color: '#A9CDAF',
      background: '#EDF7EF',
    },
    {
      name: 'Incomum',
      match: ['uncommon', 'incomum'],
      color: '#83BDEB',
      background: '#EAF5FF',
    },
    {
      name: 'Rara',
      match: ['rare', 'rara'],
      color: '#D5A2F0',
      background: '#F5EDFC',
    },
    {
      name: 'Ultrarrara',
      match: [
        'double rare',
        'illustration rare',
        'special illustration',
        'hyper rare',
        'ultra rare',
        'ace spec',
        'radiant rare',
        'amazing rare',
        'ultrarrara',
      ],
      color: '#D994B5',
      background: '#FCEEF4',
    },
  ];

  const rarityCounts = rarities.map((rarity) => {
    const count = cards.filter((card) => {
      const value = (card.rarity || '').toLowerCase();

      if (rarity.name === 'Rara') {
        return value === 'rare' || value === 'rara';
      }

      return rarity.match.some((item) =>
        item === value || (
          rarity.name === 'Ultrarrara' && value.includes(item)
        )
      );
    }).length;

    return { ...rarity, count };
  });

  const bestSet = [...setProgress].sort(
    (a, b) => b.percentage - a.percentage
  )[0];

  const totalSetCards = setProgress.reduce(
    (total, set) => total + set.total,
    0
  );

  const ownedSetCards = setProgress.reduce(
    (total, set) => total + set.owned,
    0
  );

  const overallProgress = totalSetCards
    ? Math.round((ownedSetCards / totalSetCards) * 100)
    : 0;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.headerDecoration} />
        <Text style={styles.eyebrow}>POKÉMON TCG ARCHIVE</Text>
        <Text style={styles.title}>Estatísticas</Text>
        <Text style={styles.subtitle}>
          Um pouquinho da sua jornada como colecionador!
        </Text>
      </View>

      <View style={styles.mainCard}>
        <View style={styles.mainCardTop}>
          <Text style={styles.mainLabel}>MINHA COLEÇÃO</Text>
          <View style={styles.mainIcon}>
            <Text style={styles.mainIconText}>TCG</Text>
          </View>
        </View>

        <Text style={styles.mainNumber}>{cards.length}</Text>
        <Text style={styles.mainDescription}>cartas diferentes</Text>

        <View style={styles.mainDivider} />

        <View style={styles.mainBottom}>
          <Text style={styles.mainBottomText}>
            {totalCopies} cópias reunidas até agora
          </Text>
          <Text style={styles.mainStar}>✦</Text>
        </View>
      </View>

      <Text style={styles.sectionHeading}>Visão geral</Text>

      <View style={styles.grid}>
        <View style={[styles.statCard, styles.blueCard]}>
          <View style={styles.statIconCircle}>
            <Text style={styles.statIcon}>✦</Text>
          </View>
          <Text style={styles.statNumber}>{totalCopies}</Text>
          <Text style={styles.statLabel}>Cópias no total</Text>
        </View>

        <View style={[styles.statCard, styles.pinkCard]}>
          <View style={styles.statIconCircle}>
            <Text style={styles.statIcon}>♡</Text>
          </View>
          <Text style={styles.statNumber}>{favorites.length}</Text>
          <Text style={styles.statLabel}>Favoritas</Text>
        </View>

        <View style={[styles.statCard, styles.lilacCard]}>
          <View style={styles.statIconCircle}>
            <Text style={styles.statIcon}>▤</Text>
          </View>
          <Text style={styles.statNumber}>{sets.length}</Text>
          <Text style={styles.statLabel}>Expansões disponíveis</Text>
        </View>

        <View style={[styles.statCard, styles.greenCard]}>
          <View style={styles.statIconCircle}>
            <Text style={styles.statIcon}>✓</Text>
          </View>
          <Text style={styles.statNumber}>{overallProgress}%</Text>
          <Text style={styles.statLabel}>Progresso geral</Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Raridades</Text>
            <Text style={styles.sectionSubtitle}>
              Distribuição das suas cartas
            </Text>
          </View>
          <Text style={styles.sectionDecoration}>✦</Text>
        </View>

        {rarityCounts.map((rarity) => (
          <View key={rarity.name} style={styles.rarityRow}>
            <View style={styles.rarityLeft}>
              <View
                style={[
                  styles.rarityDot,
                  { backgroundColor: rarity.color },
                ]}
              />
              <Text style={styles.rarityName}>{rarity.name}</Text>
            </View>

            <View style={styles.rarityRight}>
              <View
                style={[
                  styles.rarityCountBox,
                  { backgroundColor: rarity.background },
                ]}
              >
                <Text
                  style={[
                    styles.rarityCount,
                    { color: rarity.color },
                  ]}
                >
                  {rarity.count}
                </Text>
              </View>
              <Text style={styles.rarityUnit}>cartas</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Progresso da coleção</Text>
            <Text style={styles.sectionSubtitle}>
              Sua evolução pelas expansões
            </Text>
          </View>
          <Text style={styles.sectionDecoration}>♡</Text>
        </View>

        <View style={styles.overallProgressCard}>
          <View style={styles.overallProgressTop}>
            <Text style={styles.overallProgressLabel}>
              Progresso geral
            </Text>
            <Text style={styles.overallProgressNumber}>
              {overallProgress}%
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${overallProgress}%` },
              ]}
            />
          </View>

          <Text style={styles.progressHint}>
            {ownedSetCards} de {totalSetCards} cartas encontradas
          </Text>
        </View>

        <View style={styles.bestSetHeader}>
          <Text style={styles.bestSetLabel}>EXPANSÃO DESTAQUE</Text>
          <Text style={styles.bestSetDecoration}>✧</Text>
        </View>

        {bestSet ? (
          <>
            <Text style={styles.bestSetName}>{bestSet.name}</Text>

            <Text style={styles.bestSetText}>
              {bestSet.owned} de {bestSet.total} cartas encontradas
            </Text>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.bestSetProgressFill,
                  { width: `${bestSet.percentage}%` },
                ]}
              />
            </View>

            <Text style={styles.percentage}>
              {bestSet.percentage}% completa
            </Text>
          </>
        ) : (
          <Text style={styles.bestSetText}>
            Abra alguns pacotinhos para começar sua coleção!
          </Text>
        )}
      </View>

      <Text style={styles.footer}>
        Cada carta tem seu lugar na sua coleção ♡
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#DCEEFF',
  },

  container: {
    flexGrow: 1,
    padding: 18,
    paddingBottom: 35,
  },

  header: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 22,
  },

  headerDecoration: {
    width: 42,
    height: 5,
    borderRadius: 10,
    backgroundColor: '#E5A9C4',
    marginBottom: 13,
  },

  eyebrow: {
    color: '#91AFCB',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  title: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 5,
  },

  subtitle: {
    color: '#7798B8',
    textAlign: 'center',
    marginTop: 7,
    fontSize: 13,
  },

  mainCard: {
    backgroundColor: '#8FB9DF',
    borderRadius: 23,
    padding: 22,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#A9CBE8',
  },

  mainCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  mainLabel: {
    color: '#F5FAFF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  mainIcon: {
    backgroundColor: '#F5FAFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },

  mainIconText: {
    color: '#7798B8',
    fontWeight: 'bold',
    fontSize: 11,
  },

  mainNumber: {
    color: '#FFFFFF',
    fontSize: 49,
    fontWeight: 'bold',
    marginTop: 12,
  },

  mainDescription: {
    color: '#F5FAFF',
    fontSize: 14,
    marginTop: -3,
  },

  mainDivider: {
    height: 1,
    backgroundColor: '#B9D8F2',
    marginVertical: 17,
  },

  mainBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  mainBottomText: {
    color: '#F5FAFF',
    fontSize: 12,
  },

  mainStar: {
    color: '#FCE5EF',
    fontSize: 20,
  },

  sectionHeading: {
    color: '#456B91',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  statCard: {
    width: '48%',
    borderRadius: 19,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
  },

  blueCard: {
    backgroundColor: '#F5FAFF',
    borderColor: '#B9D8F2',
  },

  pinkCard: {
    backgroundColor: '#FFF7FA',
    borderColor: '#F0C9DB',
  },

  lilacCard: {
    backgroundColor: '#F8F4FC',
    borderColor: '#DCCCED',
  },

  greenCard: {
    backgroundColor: '#F2F9F3',
    borderColor: '#C8E1CC',
  },

  statIconCircle: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 7,
  },

  statIcon: {
    color: '#A995CC',
    fontSize: 19,
    fontWeight: 'bold',
  },

  statNumber: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#456B91',
  },

  statLabel: {
    color: '#7798B8',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
  },

  section: {
    backgroundColor: '#F5FAFF',
    borderRadius: 21,
    padding: 18,
    marginTop: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#B9D8F2',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#456B91',
  },

  sectionSubtitle: {
    color: '#91AFCB',
    fontSize: 11,
    marginTop: 4,
  },

  sectionDecoration: {
    color: '#E5A9C4',
    fontSize: 25,
  },

  rarityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#EAF2FA',
  },

  rarityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rarityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },

  rarityName: {
    color: '#547FA8',
    fontSize: 13,
    fontWeight: '600',
  },

  rarityRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rarityCountBox: {
    minWidth: 30,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    alignItems: 'center',
  },

  rarityCount: {
    fontWeight: 'bold',
    fontSize: 12,
  },

  rarityUnit: {
    color: '#91AFCB',
    fontSize: 11,
    marginLeft: 7,
  },

  overallProgressCard: {
    backgroundColor: '#EAF5FF',
    borderRadius: 15,
    padding: 14,
    marginBottom: 20,
  },

  overallProgressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  overallProgressLabel: {
    color: '#547FA8',
    fontSize: 13,
    fontWeight: '600',
  },

  overallProgressNumber: {
    color: '#456B91',
    fontSize: 19,
    fontWeight: 'bold',
  },

  progressBackground: {
    height: 11,
    backgroundColor: '#DCEAF6',
    borderRadius: 10,
    marginTop: 12,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#8FB9DF',
    borderRadius: 10,
  },

  progressHint: {
    color: '#7798B8',
    fontSize: 11,
    marginTop: 9,
  },

  bestSetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  bestSetLabel: {
    color: '#91AFCB',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },

  bestSetDecoration: {
    color: '#D994B5',
    fontSize: 20,
  },

  bestSetName: {
    color: '#456B91',
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 8,
  },

  bestSetText: {
    color: '#7798B8',
    marginTop: 7,
    fontSize: 12,
  },

  bestSetProgressFill: {
    height: '100%',
    backgroundColor: '#D994B5',
    borderRadius: 10,
  },

  percentage: {
    color: '#D994B5',
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 8,
    fontSize: 12,
  },

  footer: {
    textAlign: 'center',
    color: '#91AFCB',
    fontSize: 11,
    marginTop: 8,
  },
});
