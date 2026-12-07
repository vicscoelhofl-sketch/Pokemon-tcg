
import React, { useState, useCallback, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import {
  loadCollection,
  saveCollection,
} from '../services/storage';

import {
  getCollections,
  getCardDetails,
} from '../services/pokemonApi';

export default function CardsScreen({ navigation }) {
  const [cards, setCards] = useState([]);
  const [collections, setCollections] = useState([]);

  const [selectedRarity, setSelectedRarity] = useState('Todas');
  const [selectedSet, setSelectedSet] = useState('Todas');
  const [search, setSearch] = useState('');
  const [setSearchTerm, setSetSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [failedImages, setFailedImages] = useState({});

  // Atualiza cartas antigas sem apagar a coleção
  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function getCards() {
        const collection = await loadCollection();

        const cardsToUpdate = Object.entries(collection).filter(
          ([key, card]) => !card.image || !card.set?.id
        );

        for (const [key, oldCard] of cardsToUpdate) {
          try {
            let lookupId = oldCard.id || key;

            if (
              oldCard.set?.id &&
              !lookupId.startsWith(`${oldCard.set.id}-`)
            ) {
              const localId =
                oldCard.localId ||
                lookupId.split('-').pop();

              lookupId = `${oldCard.set.id}-${localId}`;
            }

            if (!lookupId.includes('-')) {
              console.log(
                'ID incompleto, expansão necessária:',
                oldCard.name,
                lookupId
              );
              continue;
            }

            const details = await getCardDetails(lookupId);

            if (details) {
              collection[key] = {
                ...oldCard,
                ...details,
                id: details.id || lookupId,
                image: details.image || oldCard.image || null,
                set: details.set || oldCard.set || null,
                quantity: oldCard.quantity || 1,
                detailsChecked: Boolean(
                  details.image || oldCard.image
                ),
              };
            }
          } catch (error) {
            console.log(
              'Erro ao atualizar carta:',
              oldCard.name,
              error
            );
          }
        }

        await saveCollection(collection);

        if (active) {
          setCards(Object.values(collection));
          setFailedImages({});
        }
      }

      getCards();

      return () => {
        active = false;
      };
    }, [])
  );

  // Carrega as expansões
  useEffect(() => {
    async function loadSets() {
      const data = await getCollections();
      setCollections(data);
    }

    loadSets();
  }, []);

  // Prepara o endereço da imagem
  const getImageUrl = (image) => {
    if (!image) return null;

    const cleanUrl = image.replace(/\/$/, '');

    if (/\.(webp|png|jpg|jpeg)(\?.*)?$/i.test(cleanUrl)) {
      return cleanUrl;
    }

    return `${cleanUrl}/high.webp`;
  };

  const rarities = [
    'Todas',
    'Comum',
    'Incomum',
    'Rara',
    'Ultrarrara',
  ];

  // Filtro de raridade
  const rarityFilteredCards = cards.filter((card) => {
    if (selectedRarity === 'Todas') return true;

    const rarity = (card.rarity || '').toLowerCase();

    if (selectedRarity === 'Comum') {
      return rarity === 'common' || rarity === 'comum';
    }

    if (selectedRarity === 'Incomum') {
      return rarity === 'uncommon' || rarity === 'incomum';
    }

    if (selectedRarity === 'Rara') {
      return rarity === 'rare' || rarity === 'rara';
    }

    if (selectedRarity === 'Ultrarrara') {
      return (
        rarity.includes('double rare') ||
        rarity.includes('illustration rare') ||
        rarity.includes('special illustration') ||
        rarity.includes('hyper rare') ||
        rarity.includes('ultra rare') ||
        rarity.includes('ace spec') ||
        rarity.includes('radiant rare') ||
        rarity.includes('amazing rare') ||
        rarity === 'ultrarrara'
      );
    }

    return false;
  });

  // Pesquisa de expansões
  const filteredCollections = collections.filter((set) =>
    (set.name || '')
      .toLowerCase()
      .includes(setSearchTerm.trim().toLowerCase())
  );

  // Filtro de expansão
  const setFilteredCards = rarityFilteredCards.filter((card) => {
    if (selectedSet === 'Todas') return true;
    return card.set?.id === selectedSet;
  });

  // Pesquisa de cartas
  const searchFilteredCards = setFilteredCards.filter((card) => {
    const term = search.trim().toLowerCase();

    if (!term) return true;

    return (
      (card.name || '').toLowerCase().includes(term) ||
      (card.set?.name || '').toLowerCase().includes(term)
    );
  });

  // Ordem das raridades
  const rarityOrder = {
    common: 1,
    comum: 1,
    uncommon: 2,
    incomum: 2,
    rare: 3,
    rara: 3,
    'double rare': 4,
    'ultra rare': 5,
    'illustration rare': 6,
    'special illustration rare': 7,
    'hyper rare': 8,
  };

  // Organização das cartas
  const filteredCards = [...searchFilteredCards].sort((a, b) => {
    if (sortBy === 'name') {
      return (a.name || '').localeCompare(b.name || '');
    }

    if (sortBy === 'quantity') {
      return (b.quantity || 1) - (a.quantity || 1);
    }

    if (sortBy === 'rarity') {
      const rarityA = (a.rarity || '').toLowerCase();
      const rarityB = (b.rarity || '').toLowerCase();

      return (
        (rarityOrder[rarityB] || 0) -
        (rarityOrder[rarityA] || 0)
      );
    }

    return 0;
  });

  const totalCopies = cards.reduce(
    (total, card) => total + (card.quantity || 1),
    0
  );

  const sortOptions = [
    { label: 'Recentes', value: 'recent' },
    { label: 'Nome A-Z', value: 'name' },
    { label: 'Raridade', value: 'rarity' },
    { label: 'Quantidade', value: 'quantity' },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* CAPA DO FICHÁRIO */}
      <View style={styles.binderCover}>
        <Text style={styles.coverMiniTitle}>
          ✦ POKÉMON TCG ARCHIVE ✦
        </Text>

        <Text style={styles.coverTitle}>
          Meu Fichário ♡
        </Text>

        <Text style={styles.coverSubtitle}>
          Minha coleção especial de Pokémon!
        </Text>

        <View style={styles.coverStats}>
          <View style={styles.coverStat}>
            <Text style={styles.coverNumber}>
              {cards.length}
            </Text>
            <Text style={styles.coverLabel}>
              Cartas diferentes
            </Text>
          </View>

          <View style={styles.coverDivider} />

          <View style={styles.coverStat}>
            <Text style={styles.coverNumber}>
              {collections.length}
            </Text>
            <Text style={styles.coverLabel}>
              Expansões
            </Text>
          </View>
        </View>

        <Text style={styles.coverDecoration}>
          ♡ ⚡ ✦ ⚡ ♡
        </Text>
      </View>

      {/* PESQUISA DE CARTAS */}
      <Text style={styles.sectionTitle}>
        ♡ Pesquisar cartas
      </Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Digite o nome de um Pokémon..."
        placeholderTextColor="#91AFCB"
        value={search}
        onChangeText={setSearch}
      />

      {/* FILTRO DE RARIDADE */}
      <Text style={styles.sectionTitle}>
        ✨ Raridade
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
      >
        {rarities.map((rarity) => (
          <TouchableOpacity
            key={rarity}
            onPress={() => setSelectedRarity(rarity)}
            style={[
              styles.filterButton,
              selectedRarity === rarity && styles.activeFilter,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                selectedRarity === rarity && styles.activeFilterText,
              ]}
            >
              {rarity}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* DIVISÓRIAS DAS EXPANSÕES */}
      <Text style={styles.sectionTitle}>
        📚 Minhas expansões
      </Text>

      {/* PESQUISA DE EXPANSÕES */}
      <TextInput
        style={styles.searchInput}
        placeholder="Pesquisar uma expansão..."
        placeholderTextColor="#91AFCB"
        value={setSearchTerm}
        onChangeText={setSetSearchTerm}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
      >
        <TouchableOpacity
          onPress={() => setSelectedSet('Todas')}
          style={[
            styles.setFolder,
            selectedSet === 'Todas' && styles.selectedFolder,
          ]}
        >
          <Text style={styles.folderEmoji}>📚</Text>

          <Text style={styles.folderTitle}>
            Todas
          </Text>

          <Text style={styles.folderSubtitle}>
            Minha coleção
          </Text>
        </TouchableOpacity>

        {filteredCollections.map((set, index) => (
          <TouchableOpacity
            key={set.id}
            onPress={() =>
              navigation.navigate('SetDetails', {
                setId: set.id,
                setName: set.name,
              })
            }
            style={[
              styles.setFolder,
              {
                backgroundColor:
                  index % 3 === 0
                    ? '#E5F1FF'
                    : index % 3 === 1
                    ? '#F9E5EF'
                    : '#EEE8FA',
              },
            ]}
          >
            <Text style={styles.folderEmoji}>
              {index % 3 === 0 ? '💙' : index % 3 === 1 ? '🌸' : '✨'}
            </Text>

            <Text
              style={styles.folderTitle}
              numberOfLines={2}
            >
              {set.name}
            </Text>

            <Text style={styles.folderSubtitle}>
              Abrir expansão →
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ORGANIZAÇÃO */}
      <Text style={styles.sectionTitle}>
        ✦ Organizar por
      </Text>

      <View style={styles.sortContainer}>
        {sortOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            onPress={() => setSortBy(option.value)}
            style={[
              styles.sortButton,
              sortBy === option.value && styles.activeSort,
            ]}
          >
            <Text
              style={[
                styles.sortText,
                sortBy === option.value && styles.activeSortText,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.results}>
        ♡ {filteredCards.length} resultado(s)
      </Text>

      {/* CARTAS */}
      {cards.length === 0 ? (
        <Text style={styles.empty}>
          Seu fichário está vazio... abra um pacotinho! ♡
        </Text>
      ) : filteredCards.length === 0 ? (
        <Text style={styles.empty}>
          Nenhuma carta encontrada ♡
        </Text>
      ) : (
        <View style={styles.grid}>
          {filteredCards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={styles.card}
              activeOpacity={0.75}
              onPress={() =>
                navigation.navigate('CardDetails', { card })
              }
            >
              {card.image && !failedImages[card.id] ? (
                <Image
                  source={{ uri: getImageUrl(card.image) }}
                  style={styles.image}
                  resizeMode="contain"
                  onLoad={() =>
                    console.log('IMAGEM CARREGADA:', card.name)
                  }
                  onError={(error) => {
                    console.log(
                      'ERRO NA IMAGEM:',
                      card.name,
                      error.nativeEvent
                    );

                    setFailedImages((previous) => ({
                      ...previous,
                      [card.id]: true,
                    }));
                  }}
                />
              ) : (
                <View style={styles.noImage}>
                  <Text style={styles.noImageText}>🃏</Text>
                </View>
              )}

              <Text style={styles.cardName}>
                {card.name}
              </Text>

              <Text style={styles.rarity}>
                {card.rarity}
              </Text>

              <Text style={styles.setName}>
                {card.set?.name || 'Expansão desconhecida'}
              </Text>

              <Text style={styles.quantity}>
                x{card.quantity}
              </Text>

              <Text style={styles.tapHint}>
                Toque para ver ♡
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  // FUNDO PRINCIPAL
  container: {
    flexGrow: 1,
    backgroundColor: '#DCEEFF',
    padding: 15,
    paddingBottom: 40,
  },

  // CAPA DO FICHÁRIO
  binderCover: {
    backgroundColor: '#F5FAFF',
    borderRadius: 25,
    padding: 22,
    marginTop: 10,
    marginBottom: 25,
    borderWidth: 2,
    borderColor: '#B9D8F2',
    alignItems: 'center',
    elevation: 4,
  },

  coverMiniTitle: {
    color: '#A995CC',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  coverTitle: {
    color: '#547FA8',
    fontSize: 29,
    fontWeight: 'bold',
    marginTop: 12,
  },

  coverSubtitle: {
    color: '#91AFCB',
    fontSize: 13,
    marginTop: 5,
  },

  coverStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#EAF5FF',
    borderRadius: 18,
    padding: 15,
    width: '100%',
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#D2E6F8',
  },

  coverStat: {
    alignItems: 'center',
    flex: 1,
  },

  coverNumber: {
    color: '#E5A9C4',
    fontSize: 25,
    fontWeight: 'bold',
  },

  coverLabel: {
    color: '#7798B8',
    fontSize: 11,
    marginTop: 4,
  },

  coverDivider: {
    width: 1,
    height: 35,
    backgroundColor: '#D4E4F3',
  },

  coverDecoration: {
    color: '#A995CC',
    fontSize: 19,
    marginTop: 15,
    letterSpacing: 5,
  },

  // TÍTULOS
  sectionTitle: {
    color: '#547FA8',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 10,
    marginTop: 8,
  },

  // PESQUISA
  searchInput: {
    backgroundColor: '#F5FAFF',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    borderRadius: 16,
    padding: 13,
    color: '#456B91',
    marginBottom: 18,
    fontSize: 14,
  },

  // FILTROS
  filters: {
    flexGrow: 0,
    marginBottom: 20,
  },

  filterButton: {
    backgroundColor: '#F5FAFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#B9D8F2',
  },

  filterText: {
    color: '#7798B8',
    fontWeight: 'bold',
  },

  activeFilter: {
    backgroundColor: '#E5B5CC',
    borderColor: '#E5B5CC',
  },

  activeFilterText: {
    color: '#FFFFFF',
  },

  // DIVISÓRIAS
  setFolder: {
    width: 145,
    minHeight: 125,
    backgroundColor: '#E5F1FF',
    borderRadius: 18,
    padding: 13,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    justifyContent: 'center',
  },

  selectedFolder: {
    borderWidth: 2,
    borderColor: '#E5A9C4',
    backgroundColor: '#F9E5EF',
  },

  folderEmoji: {
    fontSize: 23,
    marginBottom: 8,
  },

  folderTitle: {
    color: '#547FA8',
    fontSize: 13,
    fontWeight: 'bold',
  },

  folderSubtitle: {
    color: '#91AFCB',
    fontSize: 10,
    marginTop: 7,
  },

  // ORGANIZAÇÃO
  sortContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },

  sortButton: {
    backgroundColor: '#F5FAFF',
    borderWidth: 1,
    borderColor: '#B9D8F2',
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 18,
  },

  activeSort: {
    backgroundColor: '#8FB9DF',
    borderColor: '#8FB9DF',
  },

  sortText: {
    color: '#7798B8',
    fontWeight: 'bold',
    fontSize: 12,
  },

  activeSortText: {
    color: '#FFFFFF',
  },

  results: {
    color: '#91AFCB',
    marginBottom: 12,
    fontSize: 12,
  },

  // CARTAS
  empty: {
    color: '#7798B8',
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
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
    borderRadius: 17,
    marginBottom: 15,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    alignItems: 'center',
    elevation: 2,
  },

  image: {
    width: '100%',
    height: 190,
  },

  noImage: {
    width: '100%',
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF5FF',
    borderRadius: 12,
  },

  noImageText: {
    fontSize: 45,
  },

  cardName: {
    color: '#456B91',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 8,
  },

  rarity: {
    color: '#A995CC',
    marginTop: 5,
    fontSize: 12,
    textAlign: 'center',
  },

  setName: {
    color: '#91AFCB',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
  },

  quantity: {
    color: '#E5A9C4',
    fontWeight: 'bold',
    marginTop: 8,
  },

  tapHint: {
    color: '#D69BB7',
    fontSize: 11,
    marginTop: 5,
  },
});
