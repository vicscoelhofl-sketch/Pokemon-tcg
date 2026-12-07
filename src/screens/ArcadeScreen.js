
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { loadCoins } from '../services/storage';

const GAMES = [
  {
    id: 'memory',
    route: 'MemoryGame',
    icon: '🃏',
    title: 'Jogo da Memória',
    description: 'Encontre os pares de cartas Pokémon!',
    reward: '20 a 80 moedas',
    category: 'MEMÓRIA',
    color: '#E8DFF7',
    accent: '#A995CC',
    available: true,
  },
  {
    id: 'run',
    route: 'PokemonRun',
    icon: '🏃',
    title: 'Pokémon Run',
    description: 'Desvie dos obstáculos e corra!',
    reward: 'Conforme sua pontuação',
    category: 'AVENTURA',
    color: '#DCEEFF',
    accent: '#83B5DF',
    available: true,
  },
  {
    id: 'quiz',
    route: 'PokemonQuiz',
    icon: '🧠',
    title: 'Quiz Pokémon',
    description: 'Teste seus conhecimentos Pokémon!',
    reward: '15 moedas por acerto',
    category: 'CONHECIMENTO',
    color: '#F9E2ED',
    accent: '#D994B5',
    available: true,
  },
  {
    id: 'berry',
    route: 'BerryCatch',
    icon: '🍓',
    title: 'Berry Catch',
    description: 'Pegue as frutinhas que caem!',
    reward: 'Por frutinhas coletadas',
    category: 'DIVERSÃO',
    color: '#E4F0DF',
    accent: '#91B78B',
    available: true,
  },
  {
    id: 'garden',
    icon: '🌱',
    title: 'Pokémon Garden',
    description: 'Cuide de um jardim cheio de vida!',
    category: 'JARDINAGEM',
    color: '#E4F0DF',
    accent: '#91B78B',
    available: false,
  },
  {
    id: 'tamagotchi',
    icon: '🥚',
    title: 'Pokémon Tamagotchi',
    description: 'Cuide do seu próprio companheirinho!',
    category: 'COMPANHEIRO VIRTUAL',
    color: '#F9E2ED',
    accent: '#D994B5',
    available: false,
  },
];

export default function ArcadeScreen({ navigation }) {
  const [coins, setCoins] = useState(500);

  useFocusEffect(
    useCallback(() => {
      async function updateCoins() {
        try {
          const savedCoins = await loadCoins();
          setCoins(savedCoins);
        } catch (error) {
          console.log('Erro ao carregar PokéCoins:', error);
        }
      }

      updateCoins();
    }, [])
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >

      {/* CABEÇALHO */}

      <View style={styles.header}>
        <Text style={styles.decorTop}>
          ✦ ･ﾟ✧ ･ﾟ✦
        </Text>

        <Text style={styles.miniTitle}>
          POKÉMON TCG ARCHIVE
        </Text>

        <Text style={styles.title}>
          Pokémon Arcade
        </Text>

        <Text style={styles.subtitle}>
          Seu cantinho de diversão e aventuras!
        </Text>

        <View style={styles.headerDecoration}>
          <View style={styles.decorationLine} />
          <Text style={styles.decorationStar}>✦</Text>
          <View style={styles.decorationLine} />
        </View>
      </View>

      {/* POKÉCOINS */}

      <View style={styles.coinsCard}>
        <View style={styles.coinIconContainer}>
          <Text style={styles.coinIcon}>🪙</Text>
        </View>

        <View style={styles.coinInfo}>
          <Text style={styles.coinLabel}>
            SEU SALDO
          </Text>

          <Text style={styles.coinAmount}>
            {coins}
          </Text>

          <Text style={styles.coinDescription}>
            PokéCoins disponíveis
          </Text>
        </View>

        <View style={styles.coinDecoration}>
          <Text style={styles.coinStar}>✦</Text>
          <Text style={styles.coinSmallStar}>✧</Text>
        </View>
      </View>

      {/* TÍTULO DOS JOGOS */}

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>
            Escolha seu jogo!
          </Text>

          <Text style={styles.sectionSubtitle}>
            Qual vai ser a aventura de hoje?
          </Text>
        </View>

        <View style={styles.gameCount}>
          <Text style={styles.gameCountText}>
            04 JOGOS
          </Text>
        </View>
      </View>

      {/* GRADE DE JOGOS */}

      <View style={styles.gamesGrid}>
        {GAMES.map((game) => {

          const GameCard = (
            <View
              style={[
                styles.gameCard,
                !game.available && styles.comingSoonCard,
              ]}
            >
              <View
                style={[
                  styles.gameIconContainer,
                  { backgroundColor: game.color },
                  !game.available && styles.comingSoonIcon,
                ]}
              >
                <Text style={styles.gameIcon}>
                  {game.icon}
                </Text>

                <View
                  style={[
                    styles.gameIconDecoration,
                    { backgroundColor: game.accent },
                  ]}
                />
              </View>

              <Text
                style={[
                  styles.gameCategory,
                  { color: game.accent },
                ]}
                numberOfLines={1}
              >
                {game.category}
              </Text>

              <Text
                style={[
                  styles.gameTitle,
                  !game.available && styles.comingSoonTitle,
                ]}
              >
                {game.title}
              </Text>

              <Text
                style={styles.gameDescription}
                numberOfLines={3}
              >
                {game.description}
              </Text>

              {game.available ? (
                <View style={styles.rewardContainer}>
                  <Text style={styles.rewardIcon}>🪙</Text>
                  <Text style={styles.gameReward}>
                    {game.reward}
                  </Text>
                </View>
              ) : (
                <View style={styles.comingSoonLabel}>
                  <Text style={styles.comingSoonText}>
                    ✧ EM BREVE ✧
                  </Text>
                </View>
              )}

              {game.available && (
                <View style={styles.playButton}>
                  <Text style={styles.playButtonText}>
                    JOGAR
                  </Text>
                  <Text style={styles.playArrow}>›</Text>
                </View>
              )}
            </View>
          );

          return game.available ? (
            <TouchableOpacity
              key={game.id}
              style={styles.gridItem}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(game.route)}
            >
              {GameCard}
            </TouchableOpacity>
          ) : (
            <View key={game.id} style={styles.gridItem}>
              {GameCard}
            </View>
          );
        })}
      </View>

      {/* RODAPÉ */}

      <View style={styles.footerCard}>
        <Text style={styles.footerIcon}>🌷</Text>

        <Text style={styles.footerTitle}>
          Boa diversão, treinador!
        </Text>

        <Text style={styles.footerText}>
          Cada partida é uma nova aventura.
        </Text>

        <Text style={styles.footerDecoration}>
          ✧ ･ﾟ✦ ･ﾟ✧
        </Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#DCEEFF',
  },

  content: {
    padding: 20,
    paddingBottom: 35,
  },

  // CABEÇALHO

  header: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 25,
  },

  decorTop: {
    color: '#A995CC',
    fontSize: 17,
    marginBottom: 9,
  },

  miniTitle: {
    fontSize: 10,
    letterSpacing: 2.5,
    color: '#7798B8',
    fontWeight: 'bold',
  },

  title: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 9,
  },

  subtitle: {
    fontSize: 12,
    color: '#7798B8',
    marginTop: 7,
    textAlign: 'center',
  },

  headerDecoration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 17,
  },

  decorationLine: {
    width: 55,
    height: 1.5,
    backgroundColor: '#B9D8F2',
  },

  decorationStar: {
    color: '#D994B5',
    fontSize: 13,
  },

  // POKÉCOINS

  coinsCard: {
    backgroundColor: '#F5FAFF',
    borderRadius: 23,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    marginBottom: 29,
    elevation: 3,
  },

  coinIconContainer: {
    width: 65,
    height: 65,
    backgroundColor: '#FFF0D0',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#F0D9A8',
  },

  coinIcon: {
    fontSize: 36,
  },

  coinInfo: {
    flex: 1,
  },

  coinLabel: {
    fontSize: 10,
    color: '#A995CC',
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  coinAmount: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 2,
  },

  coinDescription: {
    fontSize: 11,
    color: '#7798B8',
    marginTop: 2,
  },

  coinDecoration: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 30,
  },

  coinStar: {
    fontSize: 23,
    color: '#E6B95C',
  },

  coinSmallStar: {
    fontSize: 13,
    color: '#D994B5',
    marginTop: 3,
  },

  // SEÇÃO DOS JOGOS

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#456B91',
  },

  sectionSubtitle: {
    fontSize: 11,
    color: '#7798B8',
    marginTop: 5,
  },

  gameCount: {
    backgroundColor: '#F5DCE8',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5B5CC',
  },

  gameCountText: {
    color: '#C17D9E',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  // GRADE

  gamesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  gridItem: {
    width: '48%',
    marginBottom: 14,
  },

  // CARDS

  gameCard: {
    backgroundColor: '#F5FAFF',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    minHeight: 245,
    elevation: 3,
  },

  gameIconContainer: {
    height: 100,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 12,
  },

  gameIcon: {
    fontSize: 43,
    zIndex: 1,
  },

  gameIconDecoration: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    right: 12,
    top: 12,
    opacity: 0.7,
  },

  gameCategory: {
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    marginBottom: 5,
  },

  gameTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#456B91',
    minHeight: 34,
  },

  gameDescription: {
    fontSize: 10,
    color: '#7798B8',
    marginTop: 5,
    lineHeight: 14,
    minHeight: 42,
  },

  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 9,
    backgroundColor: '#FFF6E5',
    alignSelf: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: 7,
    borderRadius: 9,
  },

  rewardIcon: {
    fontSize: 9,
    marginRight: 4,
  },

  gameReward: {
    fontSize: 8,
    color: '#A9854B',
    fontWeight: 'bold',
    flexShrink: 1,
  },

  playButton: {
    backgroundColor: '#8FB9DF',
    borderRadius: 11,
    paddingVertical: 9,
    paddingHorizontal: 10,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#A9CBE8',
  },

  playButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 1,
  },

  playArrow: {
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 5,
    lineHeight: 16,
  },

  // EM BREVE

  comingSoonCard: {
    backgroundColor: '#EDF3F9',
    borderColor: '#C8D7E6',
    borderStyle: 'dashed',
  },

  comingSoonIcon: {
    opacity: 0.75,
  },

  comingSoonTitle: {
    color: '#7890A8',
  },

  comingSoonLabel: {
    backgroundColor: '#E2EAF3',
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#C8D7E6',
  },

  comingSoonText: {
    color: '#829BB3',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  // RODAPÉ

  footerCard: {
    backgroundColor: '#F5FAFF',
    borderRadius: 22,
    padding: 19,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
  },

  footerIcon: {
    fontSize: 27,
    marginBottom: 7,
  },

  footerTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#456B91',
  },

  footerText: {
    fontSize: 11,
    color: '#7798B8',
    marginTop: 5,
  },

  footerDecoration: {
    fontSize: 13,
    color: '#D994B5',
    marginTop: 12,
  },

});
