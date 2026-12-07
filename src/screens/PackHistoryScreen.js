
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import { loadPackHistory } from '../services/storage';

export default function PackHistoryScreen() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedPack, setExpandedPack] = useState(null);

  // Carrega o histórico sempre que entrar na tela
  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadHistory() {
        setLoading(true);

        const savedHistory = await loadPackHistory();

        if (active) {
          setHistory(savedHistory);
          setLoading(false);
        }
      }

      loadHistory();

      return () => {
        active = false;
      };
    }, [])
  );

  function togglePack(id) {
    setExpandedPack(current => current === id ? null : id);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.smallTitle}>
        ✦ POKÉMON TCG ✦
      </Text>

      <Text style={styles.title}>
        Histórico de pacotinhos ♡
      </Text>

      <Text style={styles.subtitle}>
        Todas as suas aberturas guardadinhas!
      </Text>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#82B8E5" />
          <Text style={styles.emptyText}>
            Carregando suas cartinhas... ♡
          </Text>
        </View>
      ) : history.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>📦</Text>

          <Text style={styles.emptyTitle}>
            Nenhum pacotinho ainda!
          </Text>

          <Text style={styles.emptyText}>
            Suas próximas aberturas vão aparecer aqui. ♡
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.counterBox}>
            <Text style={styles.counterText}>
              ✨ {history.length} pacotinho(s) aberto(s)
            </Text>
          </View>

          {history.map((pack, index) => {
            const expanded = expandedPack === pack.id;

            return (
              <View
                key={pack.id || index}
                style={styles.packBox}
              >
                <TouchableOpacity
                  style={styles.packHeader}
                  onPress={() => togglePack(pack.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.packInfo}>
                    <Text style={styles.packIcon}>
                      {pack.amount === 10 ? '✨' : '📦'}
                    </Text>

                    <View style={styles.packTexts}>
                      <Text style={styles.packTitle}>
                        Pacotinho de {pack.amount} cartas
                      </Text>

                      <Text style={styles.packCost}>
                        🪙 {pack.cost} PokéCoins
                      </Text>

                      <Text style={styles.packCardCount}>
                        {pack.cards?.length || 0} cartas encontradas
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.arrow}>
                    {expanded ? '▲' : '▼'}
                  </Text>
                </TouchableOpacity>

                {/* Prévia das cartas */}
                <View style={styles.previewRow}>
                  {(pack.cards || []).slice(0, 4).map((card, i) => (
                    <View
                      key={`${card.id}-${i}`}
                      style={styles.previewCard}
                    >
                      {card.image ? (
                        <Image
                          source={{ uri: card.image }}
                          style={styles.previewImage}
                          resizeMode="contain"
                        />
                      ) : (
                        <Text style={styles.noImage}>🃏</Text>
                      )}
                    </View>
                  ))}

                  {pack.cards?.length > 4 && (
                    <View style={styles.moreCards}>
                      <Text style={styles.moreCardsText}>
                        +{pack.cards.length - 4}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Todas as cartas */}
                {expanded && (
                  <View style={styles.expandedContent}>
                    <Text style={styles.cardsTitle}>
                      ♡ Cartas encontradas
                    </Text>

                    <View style={styles.cardsGrid}>
                      {(pack.cards || []).map((card, i) => (
                        <View
                          key={`${card.id}-${i}`}
                          style={styles.cardBox}
                        >
                          {card.image ? (
                            <Image
                              source={{ uri: card.image }}
                              style={styles.cardImage}
                              resizeMode="contain"
                            />
                          ) : (
                            <View style={styles.noCardImage}>
                              <Text style={{ fontSize: 35 }}>🃏</Text>
                            </View>
                          )}

                          <Text
                            style={styles.cardName}
                            numberOfLines={2}
                          >
                            {card.name}
                          </Text>

                          <Text style={styles.cardRarity}>
                            {card.rarity || 'Raridade desconhecida'}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.expandButton}
                  onPress={() => togglePack(pack.id)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.expandButtonText}>
                    {expanded ? 'Fechar detalhes ↑' : 'Ver todas as cartas ↓'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </>
      )}

      <Text style={styles.footer}>
        ✧ Suas aventuras ficam guardadas aqui! ✧
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#DCEEFF',
    alignItems: 'center',
    padding: 20,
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
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
  },

  subtitle: {
    color: '#7798B8',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },

  loadingContainer: {
    marginTop: 70,
    alignItems: 'center',
  },

  emptyBox: {
    backgroundColor: '#F5FAFF',
    width: '100%',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#B9D8F2',
    padding: 25,
    alignItems: 'center',
    marginTop: 20,
  },

  emptyIcon: {
    fontSize: 55,
    marginBottom: 12,
  },

  emptyTitle: {
    color: '#547FA8',
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  emptyText: {
    color: '#7798B8',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
  },

  counterBox: {
    backgroundColor: '#F5FAFF',
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    padding: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },

  counterText: {
    color: '#547FA8',
    fontWeight: 'bold',
    fontSize: 14,
  },

  packBox: {
    backgroundColor: '#F5FAFF',
    width: '100%',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#B9D8F2',
    padding: 14,
    marginBottom: 17,
    elevation: 3,
  },

  packHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  packInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  packIcon: {
    fontSize: 30,
    marginRight: 12,
  },

  packTexts: {
    flex: 1,
  },

  packTitle: {
    color: '#456B91',
    fontSize: 15,
    fontWeight: 'bold',
  },

  packCost: {
    color: '#7798B8',
    fontSize: 12,
    marginTop: 4,
  },

  packCardCount: {
    color: '#91AFCB',
    fontSize: 11,
    marginTop: 3,
  },

  arrow: {
    color: '#82A9CE',
    fontSize: 15,
    marginLeft: 8,
  },

  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 15,
  },

  previewCard: {
    width: 48,
    height: 67,
    backgroundColor: '#EAF5FF',
    borderRadius: 8,
    padding: 3,
  },

  previewImage: {
    width: '100%',
    height: '100%',
  },

  noImage: {
    fontSize: 25,
    textAlign: 'center',
    marginTop: 15,
  },

  moreCards: {
    width: 48,
    height: 67,
    borderRadius: 8,
    backgroundColor: '#DCEEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  moreCardsText: {
    color: '#547FA8',
    fontWeight: 'bold',
    fontSize: 15,
  },

  expandedContent: {
    marginTop: 18,
    borderTopWidth: 1,
    borderTopColor: '#D5E8F8',
    paddingTop: 15,
  },

  cardsTitle: {
    color: '#547FA8',
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 13,
  },

  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  cardBox: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 7,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D5E8F8',
  },

  cardImage: {
    width: '100%',
    height: 145,
  },

  noCardImage: {
    width: '100%',
    height: 145,
    backgroundColor: '#DCEEFF',
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardName: {
    color: '#456B91',
    fontWeight: 'bold',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
  },

  cardRarity: {
    color: '#91AFCB',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 5,
  },

  expandButton: {
    backgroundColor: '#E1F0FF',
    borderRadius: 13,
    padding: 11,
    alignItems: 'center',
    marginTop: 14,
  },

  expandButtonText: {
    color: '#547FA8',
    fontSize: 12,
    fontWeight: 'bold',
  },

  footer: {
    color: '#91AFCB',
    fontSize: 12,
    marginTop: 15,
    textAlign: 'center',
  },
});
