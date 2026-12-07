import { getRandomCardByTier } from './pokemonApi';

const chances = [
  { rarity: 'Comum', chance: 45 },
  { rarity: 'Incomum', chance: 25 },
  { rarity: 'Rara', chance: 15 },
  { rarity: 'Double Rare', chance: 7 },
  { rarity: 'Illustration Rare', chance: 4 },
  { rarity: 'Ultra Rare', chance: 2 },
  { rarity: 'Special Illustration Rare', chance: 1 },
  { rarity: 'Hyper/Secret Rare', chance: 1 },
];

function drawRarity() {
  const random = Math.random() * 100;
  let total = 0;

  for (const item of chances) {
    total += item.chance;

    if (random < total) {
      return item.rarity;
    }
  }

  return 'Comum';
}

export async function openPack(amount = 5, setId = null) {
  const cards = [];

  for (let i = 0; i < amount; i++) {
    const rarity = drawRarity();

    let card = await getRandomCardByTier(rarity, setId);

    if (!card) {
      card = await getRandomCardByTier('Comum', setId);
    }

    if (card) {
      cards.push(card);
    }
  }

  return cards;
}