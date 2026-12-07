
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import {
  loadCollection,
  loadFavorites,
  toggleFavorite,
} from '../services/storage';

export default function FavoritesScreen({ navigation }) {
  const [favoriteCards, setFavoriteCards] = useState([]);

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        const collection = await loadCollection();
        const favorites = await loadFavorites();

        const cards = favorites
          .map((id) => collection[id])
          .filter((card) => card);

        setFavoriteCards(cards);
      }

      loadData();
    }, [])
  );

  async function handleRemoveFavorite(cardId) {
    await toggleFavorite(cardId);

    setFavoriteCards((currentCards) =>
      currentCards.filter((card) => card.id !== cardId)
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* CAPA */}
      <View style={styles.cover}>
        <View style={styles.coverTopLine} />

        <Text style={styles.decoration}>✦　✧　✦</Text>

        <Text style={styles.miniTitle}>
          POKÉMON TCG ARCHIVE
        </Text>

        <Text style={styles.title}>
          Cartas Especiais
        </Text>

        <Text style={styles.heartDecoration}>♡</Text>

        <Text style={styles.subtitle}>
          Um cantinho reservado para suas favoritas
        </Text>

        <View style={styles.counterBox}>
          <Text style={styles.counterNumber}>
            {favoriteCards.length}
          </Text>

          <Text style={styles.counterLabel}>
            CARTAS FAVORITAS
          </Text>
        </View>

        <View style={styles.coverBottom}>
          <Text style={styles.coverBottomText}>
            MINHA COLEÇÃO ESPECIAL
          </Text>
          <Text style={styles.coverBottomStar}>✧</Text>
        </View>
      </View>

      {/* TÍTULO DA GALERIA */}
      <View style={styles.galleryHeader}>
        <View>
          <Text style={styles.galleryTitle}>
            Minha galeria
          </Text>

          <Text style={styles.gallerySubtitle}>
            Suas cartas mais queridinhas
          </Text>
        </View>

        <View style={styles.galleryDecoration}>
          <Text style={styles.galleryDecorationText}>♡</Text>
        </View>
      </View>

      {/* CARTAS */}
      {favoriteCards.length === 0 ? (
        <View style={styles.emptyBox}>
          <View style={styles.emptyIconCircle}>
            <Text style={styles.emptyIcon}>☆</Text>
          </View>

          <Text style={styles.emptyTitle}>
            Seu cantinho está vazio!
          </Text>

          <Text style={styles.empty}>
            Escolha suas cartas favoritas e marque
            a estrelinha na tela de detalhes.
          </Text>

          <Text style={styles.emptyDecoration}>
            ✧　♡　✧
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {favoriteCards.map((card, index) => (
            <TouchableOpacity
              key={card.id}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() =>
                navigation.navigate('CardDetails', { card })
              }
            >
              {/* DETALHES DECORATIVOS */}
              <View style={styles.cardTop}>
                <Text style={styles.cardNumber}>
                  #{String(index + 1).padStart(2, '0')}
                </Text>

                <TouchableOpacity
                  style={styles.starBadge}
                  onPress={() => handleRemoveFavorite(card.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.star}>★</Text>
                </TouchableOpacity>
              </View>

              {/* IMAGEM */}
              <View style={styles.imageFrame}>
                {card.image ? (
                  <Image
                    source={{ uri: card.image }}
                    style={styles.image}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.noImage}>
                    <Text style={styles.noImageText}>TCG</Text>
                  </View>
                )}
              </View>

              {/* INFORMAÇÕES */}
              <Text
                style={styles.cardName}
                numberOfLines={2}
              >
                {card.name}
              </Text>

              <View style={styles.rarityBadge}>
                <Text
                  style={styles.rarity}
                  numberOfLines={1}
                >
                  {card.rarity || 'Raridade desconhecida'}
                </Text>
              </View>

              <View style={styles.cardBottom}>
                <Text style={styles.quantity}>
                  x{card.quantity || 1}
                </Text>

                <Text style={styles.cardBottomText}>
                  MINHA CARTA
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.footer}>
        Feita com carinho, carta por carta ♡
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
    padding: 16,
    paddingBottom: 35,
  },

  cover: {
    backgroundColor: '#F5FAFF',
    borderRadius: 24,
    padding: 21,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    marginBottom: 25,
    overflow: 'hidden',
  },

  coverTopLine: {
    width: 45,
    height: 5,
    borderRadius: 10,
    backgroundColor: '#E5A9C4',
    marginBottom: 15,
  },

  decoration: {
    color: '#A995CC',
    fontSize: 19,
    marginBottom: 12,
  },

  miniTitle: {
    color: '#91AFCB',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2.5,
  },

  title: {
    color: '#456B91',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
  },

  heartDecoration: {
    color: '#D994B5',
    fontSize: 25,
    marginTop: 3,
  },

  subtitle: {
    color: '#7798B8',
    marginTop: 5,
    fontSize: 12,
    textAlign: 'center',
  },

  counterBox: {
    backgroundColor: '#EAF5FF',
    paddingVertical: 13,
    paddingHorizontal: 38,
    borderRadius: 17,
    marginTop: 19,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#B9D8F2',
  },

  counterNumber: {
    color: '#456B91',
    fontSize: 31,
    fontWeight: 'bold',
  },

  counterLabel: {
    color: '#91AFCB',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginTop: 2,
  },

  coverBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 17,
    gap: 8,
  },

  coverBottomText: {
    color: '#D994B5',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  coverBottomStar: {
    color: '#A995CC',
    fontSize: 15,
  },

  galleryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 3,
  },

  galleryTitle: {
    color: '#456B91',
    fontSize: 19,
    fontWeight: 'bold',
  },

  gallerySubtitle: {
    color: '#91AFCB',
    fontSize: 11,
    marginTop: 4,
  },

  galleryDecoration: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: '#FCEEF4',
    borderWidth: 1,
    borderColor: '#F0C9DB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  galleryDecorationText: {
    color: '#D994B5',
    fontSize: 23,
  },

  emptyBox: {
    backgroundColor: '#F5FAFF',
    borderRadius: 21,
    padding: 27,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#B9D8F2',
    marginTop: 5,
  },

  emptyIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FCEEF4',
    borderWidth: 1,
    borderColor: '#F0C9DB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyIcon: {
    color: '#D994B5',
    fontSize: 43,
  },

  emptyTitle: {
    color: '#456B91',
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 15,
    textAlign: 'center',
  },

  empty: {
    color: '#7798B8',
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 22,
    fontSize: 12,
  },

  emptyDecoration: {
    color: '#D994B5',
    fontSize: 19,
    marginTop: 17,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  card: {
    backgroundColor: '#F5FAFF',
    width: '48%',
    padding: 10,
    borderRadius: 19,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#B9D8F2',
    alignItems: 'center',
  },

  cardTop: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },

  cardNumber: {
    color: '#91AFCB',
    fontSize: 10,
    fontWeight: 'bold',
  },

  starBadge: {
    backgroundColor: '#FCEEF4',
    borderRadius: 15,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F0C9DB',
  },

  star: {
    color: '#D994B5',
    fontSize: 16,
  },

  imageFrame: {
    width: '100%',
    height: 170,
    backgroundColor: '#EAF5FF',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#D2E6F8',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: '100%',
  },

  noImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCEEF4',
  },

  noImageText: {
    color: '#D994B5',
    fontSize: 23,
    fontWeight: 'bold',
    letterSpacing: 3,
  },

  cardName: {
    color: '#456B91',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
    minHeight: 35,
  },

  rarityBadge: {
    backgroundColor: '#F5EDFC',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    marginTop: 5,
    maxWidth: '100%',
  },

  rarity: {
    color: '#A995CC',
    fontSize: 10,
    textAlign: 'center',
  },

  cardBottom: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E1EDF8',
    marginTop: 11,
    paddingTop: 9,
  },

  quantity: {
    color: '#D994B5',
    fontWeight: 'bold',
    fontSize: 12,
  },

  cardBottomText: {
    color: '#91AFCB',
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 0.7,
  },

  footer: {
    textAlign: 'center',
    color: '#91AFCB',
    fontSize: 11,
    marginTop: 10,
  },
});
