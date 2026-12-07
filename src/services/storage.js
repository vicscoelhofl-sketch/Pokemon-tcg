import AsyncStorage from '@react-native-async-storage/async-storage';

import { checkAchievements } from './achievementService';

const COLLECTION_KEY = '@pokemon_tcg_collection';
const FAVORITES_KEY = '@pokemon_tcg_favorites';
const COINS_KEY = '@pokemon_tcg_coins';
const PACK_HISTORY_KEY = '@pokemon_tcg_pack_history';
const BINDERS_KEY = '@pokemon_tcg_binders';

// Carrega as PokéCoins
export async function loadCoins() {
  try {
    const saved = await AsyncStorage.getItem(COINS_KEY);

    // Começa com 500 moedas se ainda não existir um saldo salvo
    return saved !== null ? Number(saved) : 500;
  } catch (error) {
    console.log('Erro ao carregar PokéCoins:', error);
    return 500;
  }
}

// Salva as PokéCoins
export async function saveCoins(coins) {
  try {
    await AsyncStorage.setItem(
      COINS_KEY,
      String(coins)
    );
  } catch (error) {
    console.log('Erro ao salvar PokéCoins:', error);
  }
}

// Adiciona PokéCoins
export async function addCoins(amount) {
  const currentCoins = await loadCoins();
  const updatedCoins = currentCoins + amount;

  await saveCoins(updatedCoins);

  return updatedCoins;
}

// Gasta PokéCoins quando o jogador compra um pacote
export async function spendCoins(amount) {
  const currentCoins = await loadCoins();

  if (currentCoins < amount) {
    return {
      success: false,
      balance: currentCoins,
    };
  }

  const updatedCoins = currentCoins - amount;

  await saveCoins(updatedCoins);

  return {
    success: true,
    balance: updatedCoins,
  };
}

// Carrega a coleção
export async function loadCollection() {
  try {
    const saved = await AsyncStorage.getItem(COLLECTION_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch (error) {
    console.log('Erro ao carregar coleção:', error);
    return {};
  }
}

// Salva a coleção
export async function saveCollection(collection) {
  try {
    await AsyncStorage.setItem(
      COLLECTION_KEY,
      JSON.stringify(collection)
    );
  } catch (error) {
    console.log('Erro ao salvar coleção:', error);
  }
}

// Adiciona cartas e aumenta a quantidade de repetidas
export async function addCard(card) {
  const previousCollection = await loadCollection();

  // Cria uma cópia para preservar os dados anteriores
  const collection = JSON.parse(
    JSON.stringify(previousCollection)
  );

  if (collection[card.id]) {
    collection[card.id].quantity += 1;
  } else {
    collection[card.id] = {
      ...card,
      quantity: 1,
    };
  }

  await saveCollection(collection);

  const favorites = await loadFavorites();

  await checkAchievements({
    previousCollection,
    collection,
    previousFavorites: favorites,
    favorites,
    setId: card.set?.id || null,
  });

  return collection;
}

// Carrega os favoritos
export async function loadFavorites() {
  try {
    const saved = await AsyncStorage.getItem(FAVORITES_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.log('Erro ao carregar favoritos:', error);
    return [];
  }
}

// Salva os favoritos
export async function saveFavorites(favorites) {
  try {
    await AsyncStorage.setItem(
      FAVORITES_KEY,
      JSON.stringify(favorites)
    );
  } catch (error) {
    console.log('Erro ao salvar favoritos:', error);
  }
}

// Adiciona ou remove uma carta dos favoritos
export async function toggleFavorite(cardId) {
  const previousFavorites = await loadFavorites();

  const updatedFavorites = previousFavorites.includes(cardId)
    ? previousFavorites.filter((id) => id !== cardId)
    : [...previousFavorites, cardId];

  await saveFavorites(updatedFavorites);

  const collection = await loadCollection();

  await checkAchievements({
    collection,
    previousCollection: collection,
    previousFavorites,
    favorites: updatedFavorites,
  });

  return updatedFavorites;
}

// Carrega o histórico de pacotinhos
export async function loadPackHistory() {
  try {
    const saved = await AsyncStorage.getItem(PACK_HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.log('Erro ao carregar histórico:', error);
    return [];
  }
}

// Salva o histórico de pacotinhos
export async function savePackHistory(history) {
  try {
    await AsyncStorage.setItem(
      PACK_HISTORY_KEY,
      JSON.stringify(history)
    );
  } catch (error) {
    console.log('Erro ao salvar histórico:', error);
  }
}

// Registra uma nova abertura
export async function addPackHistory(amount, cost, cards) {
  const history = await loadPackHistory();

  const newEntry = {
    id: `${Date.now()}-${Math.random()}`,
    amount,
    cost,
    cards,
  };

  const updatedHistory = [newEntry, ...history];

  await savePackHistory(updatedHistory);

  return updatedHistory;
}


// Carrega os fichários personalizados
export async function loadBinders() {
  try {
    const saved = await AsyncStorage.getItem(BINDERS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.log('Erro ao carregar fichários:', error);
    return [];
  }
}

// Salva os fichários personalizados
export async function saveBinders(binders) {
  try {
    await AsyncStorage.setItem(
      BINDERS_KEY,
      JSON.stringify(binders)
    );
  } catch (error) {
    console.log('Erro ao salvar fichários:', error);
  }
}

// Cria um novo fichário
export async function createBinder(name, cover, theme) {
  const binders = await loadBinders();

  const newBinder = {
    id: `${Date.now()}-${Math.random()}`,
    name,
    cover,
    theme,
    cards: [],
    pages: [],
    createdAt: new Date().toISOString(),
  };

  const updatedBinders = [...binders, newBinder];

  await saveBinders(updatedBinders);

  return updatedBinders;
}

// Exclui um fichário
export async function deleteBinder(binderId) {
  const binders = await loadBinders();

  const updatedBinders = binders.filter(
    (binder) => binder.id !== binderId
  );

  await saveBinders(updatedBinders);

  return updatedBinders;
}


// Adiciona uma carta a um fichário

export async function addCardToBinder(
  binderId,
  card,
  pageIndex = 0,
  slotIndex = 0
) {
  const binders = await loadBinders();
  const collection = await loadCollection();

  const ownedCard = collection[card.id];
  const ownedQuantity = Number(ownedCard?.quantity || 0);

  const binder = binders.find((item) => item.id === binderId);

  if (!binder || !ownedCard) {
    return binders;
  }

  // Conta quantas cópias dessa carta já estão no fichário
  const binderQuantity = (binder.pages || []).reduce(
    (total, page) =>
      total + (page || []).filter(
        (item) => item && item.id === card.id
      ).length,
    0
  );

  // Impede adicionar mais cópias do que o jogador possui
  if (binderQuantity >= ownedQuantity) {
    return binders;
  }

  const updatedBinders = binders.map((item) => {
    if (item.id !== binderId) return item;

    const pages = [...(item.pages || [])];

    while (pages.length <= pageIndex) {
      pages.push([]);
    }

    const currentPage = [...(pages[pageIndex] || [])];

    // Não permite substituir uma carta existente
    if (currentPage[slotIndex]) return item;

    currentPage[slotIndex] = card;
    pages[pageIndex] = currentPage;

    return {
      ...item,
      pages,
    };
  });

  await saveBinders(updatedBinders);

  return updatedBinders;
}


// Remove a carta sem deslocar as outras
export async function removeCardFromBinder(
binderId,
cardId,
pageIndex
) {
const binders = await loadBinders();

const updatedBinders = binders.map((binder) => {
if (binder.id !== binderId) return binder;

const pages = [...(binder.pages || [])];

if (!pages[pageIndex]) return binder;

const currentPage = [...pages[pageIndex]];

const cardIndex = currentPage.findIndex(
(card) => card && card.id === cardId
);

if (cardIndex === -1) return binder;

// Deixa o espaço vazio, sem mover as outras cartas
currentPage[cardIndex] = null;

pages[pageIndex] = currentPage;

return {
...binder,
pages,
};
});

await saveBinders(updatedBinders);

return updatedBinders;
}

// Cria uma nova página
export async function addBinderPage(binderId) {
  const binders = await loadBinders();

  const updatedBinders = binders.map((binder) => {
    if (binder.id !== binderId) return binder;

    return {
      ...binder,
      pages: [...(binder.pages || []), []],
    };
  });

  await saveBinders(updatedBinders);

  return updatedBinders;
}

export async function addBinderImage(binderId, image, pageIndex) {
  const binders = await loadBinders();

  const updatedBinders = binders.map((binder) => {
    if (binder.id !== binderId) return binder;

    const pageImages = { ...(binder.pageImages || {}) };
    const currentImages = pageImages[pageIndex] || [];

    pageImages[pageIndex] = [
      ...currentImages,
      {
        id: `${Date.now()}-${Math.random()}`,
        uri: image,
      },
    ];

    return {
      ...binder,
      pageImages,
    };
  });

  await saveBinders(updatedBinders);
  return updatedBinders;
}

export async function removeBinderImage(binderId, imageId, pageIndex) {
  const binders = await loadBinders();

  const updatedBinders = binders.map((binder) => {
    if (binder.id !== binderId) return binder;

    const pageImages = { ...(binder.pageImages || {}) };

    pageImages[pageIndex] = (pageImages[pageIndex] || []).filter(
      (image) => image.id !== imageId
    );

    return {
      ...binder,
      pageImages,
    };
  });

  await saveBinders(updatedBinders);
  return updatedBinders;
}



export async function updateBinderImagePosition(
  binderId,
  imageId,
  pageIndex,
  x,
  y,
  width,
  height
) {
  const binders = await loadBinders();

  const updatedBinders = binders.map((binder) => {
    if (binder.id !== binderId) return binder;

    const pageImages = {
      ...(binder.pageImages || {}),
    };

    pageImages[pageIndex] = (
      pageImages[pageIndex] || []
    ).map((image) => {
      if (image.id !== imageId) return image;

      return {
        ...image,
        x,
        y,
        width: width ?? image.width ?? 120,
        height: height ?? image.height ?? 120,
      };
    });

    return {
      ...binder,
      pageImages,
    };
  });

  await saveBinders(updatedBinders);

  return updatedBinders;
}


// ADICIONAR ADESIVO AO FICHÁRIO
export async function addBinderSticker(
  binderId,
  sticker,
  pageIndex
) {
  const binders = await loadBinders();

  const updatedBinders = binders.map((binder) => {
    if (binder.id !== binderId) return binder;

    const pageStickers = {
      ...(binder.pageStickers || {}),
    };

    const currentStickers = pageStickers[pageIndex] || [];

    pageStickers[pageIndex] = [
      ...currentStickers,
      {
        id: `${Date.now()}-${Math.random()}`,
        emoji: sticker,
        x: 100,
        y: 150,
        size: 40,
      },
    ];

    return {
      ...binder,
      pageStickers,
    };
  });

  await saveBinders(updatedBinders);
  return updatedBinders;
}

// REMOVER ADESIVO
export async function removeBinderSticker(
  binderId,
  stickerId,
  pageIndex
) {
  const binders = await loadBinders();

  const updatedBinders = binders.map((binder) => {
    if (binder.id !== binderId) return binder;

    const pageStickers = {
      ...(binder.pageStickers || {}),
    };

    pageStickers[pageIndex] = (
      pageStickers[pageIndex] || []
    ).filter((sticker) => sticker.id !== stickerId);

    return {
      ...binder,
      pageStickers,
    };
  });

  await saveBinders(updatedBinders);
  return updatedBinders;
}

// ATUALIZAR POSIÇÃO E TAMANHO DO ADESIVO
export async function updateBinderSticker(
  binderId,
  stickerId,
  pageIndex,
  x,
  y,
  size
) {
  const binders = await loadBinders();

  const updatedBinders = binders.map((binder) => {
    if (binder.id !== binderId) return binder;

    const pageStickers = {
      ...(binder.pageStickers || {}),
    };

    pageStickers[pageIndex] = (
      pageStickers[pageIndex] || []
    ).map((sticker) => {
      if (sticker.id !== stickerId) return sticker;

      return {
        ...sticker,
        x,
        y,
        size,
      };
    });

    return {
      ...binder,
      pageStickers,
    };
  });

  await saveBinders(updatedBinders);
  return updatedBinders;
}

