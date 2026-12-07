
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';

import {
  loadFavorites,
  toggleFavorite,
} from '../services/storage';

export default function CardDetailsScreen({ route }) {
  const { card } = route.params;

  const [isFavorite, setIsFavorite] = useState(false);

  // Carrega o estado de favorito
  useEffect(() => {
    async function checkFavorite() {
      const favorites = await loadFavorites();
      setIsFavorite(favorites.includes(card.id));
    }

    checkFavorite();
  }, [card.id]);

  // Adiciona ou remove dos favoritos
  async function handleFavorite() {
    const favorites = await toggleFavorite(card.id);
    setIsFavorite(favorites.includes(card.id));
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >

      {/* CABEÇALHO */}
      <View style={styles.header}>
        <Text style={styles.headerDecoration}>✦ ♡ ✦</Text>

        <Text style={styles.title}>
          Detalhes da carta
        </Text>

        <Text style={styles.subtitle}>
          Um pouquinho mais sobre sua coleção!
        </Text>
      </View>

      {/* CARTA */}
      <View style={styles.cardContainer}>
        <View style={styles.cardFrame}>
          {card.image ? (
            <Image
              source={{ uri: card.image }}
              style={styles.cardImage}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.noImage}>🃏</Text>
          )}
        </View>

        <Text style={styles.cardDecoration}>
          ♡ ✧ ♡
        </Text>
      </View>

      {/* NOME */}
      <Text style={styles.name}>
        {card.name}
      </Text>

      <Text style={styles.setSubtitle}>
        {card.set?.name || 'Expansão desconhecida'}
      </Text>

      {/* FAVORITOS */}
      <TouchableOpacity
        style={[
          styles.favoriteButton,
          isFavorite && styles.favoriteActive,
        ]}
        onPress={handleFavorite}
        activeOpacity={0.8}
      >
        <Text style={styles.favoriteText}>
          {isFavorite
            ? '♥ Remover dos favoritos'
            : '♡ Adicionar aos favoritos'}
        </Text>
      </TouchableOpacity>

      {/* INFORMAÇÕES */}
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>
          ✨ Informações da carta
        </Text>

        <View style={styles.infoBox}>
          <View style={styles.infoIcon}>
            <Text>🌟</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Raridade</Text>

            <Text style={styles.value}>
              {card.rarity || 'Desconhecida'}
            </Text>
          </View>
        </View>

        <View style={styles.infoBox}>
          <View style={styles.infoIcon}>
            <Text>📚</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Expansão</Text>

            <Text style={styles.value}>
              {card.set?.name || 'Desconhecida'}
            </Text>
          </View>
        </View>

        <View style={styles.infoBox}>
          <View style={styles.infoIcon}>
            <Text>🔖</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Código da expansão</Text>

            <Text style={styles.value}>
              {card.set?.id || 'Não disponível'}
            </Text>
          </View>
        </View>

        <View style={styles.infoBox}>
          <View style={styles.infoIcon}>
            <Text>🃏</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Quantidade no fichário
            </Text>

            <Text style={styles.value}>
              x{card.quantity || 1}
            </Text>
          </View>
        </View>
      </View>

      {/* RODAPÉ */}
      <Text style={styles.footer}>
        ✧ Uma carta especial da sua coleção ✧
      </Text>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  // FUNDO
  container: {
    flexGrow: 1,
    backgroundColor: '#DCEEFF',
    padding: 20,
    alignItems: 'center',
    paddingBottom: 40,
  },

  // CABEÇALHO
  header: {
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 20,
  },

  headerDecoration: {
    color: '#E5A9C4',
    fontSize: 20,
    letterSpacing: 5,
    marginBottom: 8,
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#456B91',
  },

  subtitle: {
    fontSize: 12,
    color: '#91AFCB',
    marginTop: 6,
    textAlign: 'center',
  },

  // CARTA
  cardContainer: {
    width: '85%',
    backgroundColor: '#F5FAFF',
    padding: 12,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#B9D8F2',
    alignItems: 'center',
    elevation: 4,
  },

  cardFrame: {
    width: '100%',
    backgroundColor: '#EAF5FF',
    borderRadius: 17,
    padding: 5,
    alignItems: 'center',
  },

  cardImage: {
    width: '100%',
    height: 340,
  },

  noImage: {
    fontSize: 80,
    padding: 100,
  },

  cardDecoration: {
    color: '#E5A9C4',
    fontSize: 19,
    marginTop: 8,
    letterSpacing: 5,
  },

  // NOME
  name: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 20,
    textAlign: 'center',
  },

  setSubtitle: {
    fontSize: 13,
    color: '#91AFCB',
    marginTop: 5,
    textAlign: 'center',
  },

  // FAVORITOS
  favoriteButton: {
    backgroundColor: '#F9E5EF',
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: '#E5B5CC',
    marginTop: 20,
    marginBottom: 25,
  },

  favoriteActive: {
    backgroundColor: '#E5B5CC',
    borderColor: '#D994B5',
  },

  favoriteText: {
    color: '#A66F8A',
    fontWeight: 'bold',
    fontSize: 14,
  },

  // INFORMAÇÕES
  infoSection: {
    width: '100%',
  },

  sectionTitle: {
    color: '#547FA8',
    fontWeight: 'bold',
    fontSize: 17,
    marginBottom: 12,
  },

  infoBox: {
    width: '100%',
    backgroundColor: '#F5FAFF',
    padding: 15,
    borderRadius: 17,
    marginBottom: 11,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    flexDirection: 'row',
    alignItems: 'center',
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F9E5EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  infoContent: {
    flex: 1,
  },

  label: {
    color: '#91AFCB',
    fontSize: 12,
  },

  value: {
    color: '#456B91',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 5,
  },

  // RODAPÉ
  footer: {
    color: '#A995CC',
    fontSize: 12,
    marginTop: 20,
    textAlign: 'center',
  },

});
