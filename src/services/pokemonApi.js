
const API_URL = 'https://api.tcgdex.net/v2/en';
const ASSETS_URL = 'https://assets.tcgdex.net/en';

let raritiesCache = null;

const cardsCache = {};
const cardDetailsCache = {};
const setsCache = {};

// Organiza as informações da coleção
function formatSet(set) {
  if (!set) return null;

  return {
    id: set.id || null,
    name: set.name || 'Coleção desconhecida',
    logo: set.logo
      ? set.logo.endsWith('.png')
        ? set.logo
        : `${set.logo}.png`
      : null,
    symbol: set.symbol
      ? set.symbol.endsWith('.png')
        ? set.symbol
        : `${set.symbol}.png`
      : null,
  };
}

// Organiza os dados de uma carta
function formatCard(card, rarityFallback = null) {
  if (!card) return null;

  let image = card.image || null;

  if (image && !/\.(png|webp|jpg|jpeg)$/i.test(image)) {
    image = `${image}/high.webp`;
  }

  return {
    id: card.id,
    localId: card.localId || null,
    name: card.name,
    rarity: card.rarity || rarityFallback || 'Raridade desconhecida',
    image,
    set: formatSet(card.set),
  };
}

// Busca os dados de uma coleção e guarda em cache
async function getSetData(setId) {
  if (!setId) return null;

  if (setsCache[setId]) {
    return setsCache[setId];
  }

  const response = await fetch(`${API_URL}/sets/${encodeURIComponent(setId)}`);

  if (!response.ok) {
    throw new Error('Erro ao buscar dados da coleção: ' + setId);
  }

  const setData = await response.json();

  setsCache[setId] = setData;

  return setData;
}

// Tenta montar o endereço da imagem quando a API não fornece um
async function getFallbackImage(card) {
  try {
    const setId = card.set?.id;

    const localId =
      card.localId ||
      (setId && card.id?.startsWith(`${setId}-`)
        ? card.id.slice(setId.length + 1)
        : null);

    if (!setId || !localId) {
      return null;
    }

    const setData = await getSetData(setId);
    const serieId = setData?.serie?.id;

    if (!serieId) {
      return null;
    }

    return `${ASSETS_URL}/${serieId}/${setId}/${localId}/high.webp`;
  } catch (error) {
    console.log('Erro ao montar imagem alternativa:', error);
    return null;
  }
}

// Busca os detalhes completos de uma carta
export async function getCardDetails(cardId) {
  try {
    if (cardDetailsCache[cardId]) {
      return cardDetailsCache[cardId];
    }

    const response = await fetch(
      `${API_URL}/cards/${encodeURIComponent(cardId)}`
    );

    if (!response.ok) {
      throw new Error('Erro ao buscar detalhes da carta: ' + cardId);
    }

    const card = await response.json();

    const formattedCard = formatCard(card);

    // Se a API não trouxe imagem, tenta encontrar uma alternativa
    if (!formattedCard.image) {
      formattedCard.image = await getFallbackImage(card);
    }

    console.log('IMAGEM FINAL:', formattedCard.name, formattedCard.image);

    cardDetailsCache[cardId] = formattedCard;

    return formattedCard;
  } catch (error) {
    console.log('Erro ao buscar detalhes da carta:', error);
    return null;
  }
}

// Busca todas as raridades disponíveis
async function getRarities() {
  if (raritiesCache) {
    return raritiesCache;
  }

  const response = await fetch(`${API_URL}/rarities`);

  if (!response.ok) {
    throw new Error('Erro ao buscar raridades.');
  }

  raritiesCache = await response.json();

  return raritiesCache;
}

// Busca todas as coleções
export async function getCollections() {
  try {
    const response = await fetch(`${API_URL}/sets`);

    if (!response.ok) {
      throw new Error('Erro ao buscar coleções.');
    }

    return await response.json();
  } catch (error) {
    console.log('Erro ao buscar coleções:', error);
    return [];
  }
}

// Identifica a categoria da raridade
function matchTier(rarity, tier) {
  const name = String(rarity).toLowerCase().trim();

  if (tier === 'Comum') {
    return name === 'common';
  }

  if (tier === 'Incomum') {
    return name === 'uncommon';
  }

  if (tier === 'Rara') {
    return name === 'rare';
  }

  if (tier === 'Double Rare') {
    return name === 'double rare';
  }

  if (tier === 'Illustration Rare') {
    return name === 'illustration rare';
  }

  if (tier === 'Ultra Rare') {
    return (
      name === 'ultra rare' ||
      name === 'rare ultra' ||
      name === 'ace spec' ||
      name === 'radiant rare' ||
      name === 'amazing rare'
    );
  }

  if (tier === 'Special Illustration Rare') {
    return name === 'special illustration rare';
  }

  if (tier === 'Hyper/Secret Rare') {
    return (
      name === 'hyper rare' ||
      name === 'secret rare' ||
      name === 'rare secret'
    );
  }

  return false;
}

// Busca uma carta de acordo com a raridade e, opcionalmente, a expansão
export async function getRandomCardByTier(tier, setId = null) {
  try {
    const rarities = await getRarities();

    const matching = rarities.filter((rarity) =>
      matchTier(rarity, tier)
    );

    if (matching.length === 0) {
      throw new Error('Raridade não encontrada: ' + tier);
    }

    const selected =
      matching[Math.floor(Math.random() * matching.length)];

    if (!cardsCache[selected]) {
      const response = await fetch(
        `${API_URL}/rarities/${encodeURIComponent(selected)}`
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar cartas.');
      }

      cardsCache[selected] = await response.json();
    }

    const allCards = cardsCache[selected].cards || [];

    // Se uma expansão foi selecionada, filtra as cartas dela
    const available = setId
      ? allCards.filter((card) =>
          card.set?.id === setId ||
          card.id?.startsWith(`${setId}-`)
        )
      : allCards;

    if (available.length === 0) {
      console.log(
        `Nenhuma carta da raridade ${tier} encontrada na expansão ${setId}`
      );
      return null;
    }

    const card =
      available[Math.floor(Math.random() * available.length)];

    const details = await getCardDetails(card.id);

    if (details) {
      return {
        ...details,
        rarity: details.rarity || selected,
      };
    }

    return formatCard(card, selected);
  } catch (error) {
    console.log('Erro ao buscar carta por raridade:', error);
    return null;
  }
}

// Busca uma carta aleatória para teste
export async function getRandomCard() {
  try {
    const response = await fetch(`${API_URL}/random/card`);

    if (!response.ok) {
      throw new Error('Erro ao buscar carta aleatória.');
    }

    const card = await response.json();

    const details = await getCardDetails(card.id);

    return details || formatCard(card);
  } catch (error) {
    console.log('Erro na API:', error);
    return null;
  }
}

// Busca os detalhes de uma expansão
export async function getSetDetails(setId) {
  try {
    return await getSetData(setId);
  } catch (error) {
    console.log('Erro ao buscar expansão:', error);
    return null;
  }
}
