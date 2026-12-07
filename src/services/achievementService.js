
import AsyncStorage from '@react-native-async-storage/async-storage';

import { getSetDetails } from './pokemonApi';
import { sendAchievementNotification } from './achievementNotifications';

const NOTIFIED_KEY = '@pokemon_tcg_notified_achievements';
const ARCADE_STATS_KEY = '@pokemon_tcg_arcade_stats';

const COLLECTION_KEY = '@pokemon_tcg_collection';
const FAVORITES_KEY = '@pokemon_tcg_favorites';

// Conquistas da coleção
const collectionAchievementInfo = [
  { id: 'first', icon: '🌱', title: 'Primeira captura' },
  { id: 'collector', icon: '⭐', title: 'Colecionador' },
  { id: 'rare', icon: '💎', title: 'Caçador de raridades' },
  { id: 'complete', icon: '📚', title: 'Complecionista' },
  { id: 'favorite', icon: '💖', title: 'Coração de ouro' },
];

// Conquistas dos minigames
export const arcadeAchievementInfo = [
  {
    id: 'run_first',
    icon: '⚡',
    title: 'Primeiro Passo',
    description: 'Finalize sua primeira corrida no Pokémon Run.',
  },
  {
    id: 'run_100',
    icon: '🏃',
    title: 'Corredor Elétrico',
    description: 'Alcance 100 pontos no Pokémon Run.',
  },
  {
    id: 'run_300',
    icon: '🌟',
    title: 'Velocidade Relâmpago',
    description: 'Alcance 300 pontos no Pokémon Run.',
  },
  {
    id: 'berry_first',
    icon: '🍓',
    title: 'Colheita Inicial',
    description: 'Finalize sua primeira partida de Berry Catch.',
  },
  {
    id: 'berry_30',
    icon: '🧺',
    title: 'Cesta Cheia',
    description: 'Colete 30 frutinhas no total.',
  },
  {
    id: 'berry_60',
    icon: '🍇',
    title: 'Mestre das Frutinhas',
    description: 'Colete 60 frutinhas no total.',
  },
  {
    id: 'memory_first',
    icon: '🧠',
    title: 'Boa Memória',
    description: 'Complete uma partida do Jogo da Memória.',
  },
  {
    id: 'memory_perfect',
    icon: '✨',
    title: 'Memória de Campeão',
    description: 'Complete uma partida sem errar nenhum par.',
  },
  {
    id: 'quiz_first',
    icon: '📖',
    title: 'Curioso Pokémon',
    description: 'Complete uma partida do Quiz Pokémon.',
  },
  {
    id: 'quiz_perfect',
    icon: '🏆',
    title: 'Poké-Especialista',
    description: 'Acerte todas as 6 perguntas de uma partida.',
  },
  {
    id: 'arcade_legend',
    icon: '👑',
    title: 'Lenda do Arcade',
    description: 'Desbloqueie todas as outras conquistas dos minigames.',
  },
];

// Valores iniciais das estatísticas
const EMPTY_ARCADE_STATS = {
  run: {
    gamesPlayed: 0,
    bestScore: 0,
  },
  berry: {
    gamesPlayed: 0,
    bestScore: 0,
    totalCaught: 0,
  },
  memory: {
    gamesPlayed: 0,
    perfectGames: 0,
  },
  quiz: {
    gamesPlayed: 0,
    perfectGames: 0,
  },
};

// Carrega as estatísticas do Arcade
export async function loadArcadeStats() {
  try {
    const saved = await AsyncStorage.getItem(ARCADE_STATS_KEY);

    if (!saved) {
      return JSON.parse(JSON.stringify(EMPTY_ARCADE_STATS));
    }

    const parsed = JSON.parse(saved);

    return {
      run: {
        ...EMPTY_ARCADE_STATS.run,
        ...(parsed.run || {}),
      },
      berry: {
        ...EMPTY_ARCADE_STATS.berry,
        ...(parsed.berry || {}),
      },
      memory: {
        ...EMPTY_ARCADE_STATS.memory,
        ...(parsed.memory || {}),
      },
      quiz: {
        ...EMPTY_ARCADE_STATS.quiz,
        ...(parsed.quiz || {}),
      },
    };
  } catch (error) {
    console.log('Erro ao carregar estatísticas do Arcade:', error);

    return JSON.parse(JSON.stringify(EMPTY_ARCADE_STATS));
  }
}

// Descobre quais conquistas do Arcade já foram desbloqueadas
function getArcadeUnlockedIds(stats) {
  const unlocked = [];

  const run = stats.run || {};
  const berry = stats.berry || {};
  const memory = stats.memory || {};
  const quiz = stats.quiz || {};

  if (run.gamesPlayed >= 1) {
    unlocked.push('run_first');
  }

  if (run.bestScore >= 100) {
    unlocked.push('run_100');
  }

  if (run.bestScore >= 300) {
    unlocked.push('run_300');
  }

  if (berry.gamesPlayed >= 1) {
    unlocked.push('berry_first');
  }

  if (berry.totalCaught >= 30) {
    unlocked.push('berry_30');
  }

  if (berry.totalCaught >= 60) {
    unlocked.push('berry_60');
  }

  if (memory.gamesPlayed >= 1) {
    unlocked.push('memory_first');
  }

  if (memory.perfectGames >= 1) {
    unlocked.push('memory_perfect');
  }

  if (quiz.gamesPlayed >= 1) {
    unlocked.push('quiz_first');
  }

  if (quiz.perfectGames >= 1) {
    unlocked.push('quiz_perfect');
  }

  const individualAchievements = unlocked.length;

  if (individualAchievements === 10) {
    unlocked.push('arcade_legend');
  }

  return unlocked;
}

// Lista pronta para a tela de conquistas
export function getArcadeAchievements(stats) {
  const unlockedIds = getArcadeUnlockedIds(stats);

  return arcadeAchievementInfo.map((item) => ({
    ...item,
    unlocked: unlockedIds.includes(item.id),
  }));
}

// Conquistas relacionadas à coleção
function getCollectionUnlockedIds(collection, favorites, setComplete = false) {
  const cards = Object.values(collection || {});
  const unlocked = [];

  if (cards.length >= 1) {
    unlocked.push('first');
  }

  if (cards.length >= 10) {
    unlocked.push('collector');
  }

  const hasUltraRare = cards.some((card) =>
    /double rare|ultra|secret|special|hyper|illustration|black white rare|ace spec|radiant rare|amazing rare/i.test(
      card.rarity || ''
    )
  );

  if (hasUltraRare) {
    unlocked.push('rare');
  }

  if (setComplete) {
    unlocked.push('complete');
  }

  if ((favorites || []).length >= 5) {
    unlocked.push('favorite');
  }

  return unlocked;
}

// Notifica somente conquistas novas
async function notifyNewAchievements(currentIds, previousIds = []) {
  try {
    const saved = await AsyncStorage.getItem(NOTIFIED_KEY);

    const notifiedIds = saved
      ? JSON.parse(saved)
      : previousIds;

    const newIds = currentIds.filter(
      (id) => !notifiedIds.includes(id)
    );

    const updatedIds = [
      ...new Set([
        ...notifiedIds,
        ...currentIds,
      ]),
    ];

    await AsyncStorage.setItem(
      NOTIFIED_KEY,
      JSON.stringify(updatedIds)
    );

    if (newIds.length > 0) {
      const allInfo = [
        ...collectionAchievementInfo,
        ...arcadeAchievementInfo,
      ];

      const firstAchievement = allInfo.find(
        (item) => item.id === newIds[0]
      );

      if (firstAchievement) {
        sendAchievementNotification({
          icon: firstAchievement.icon,
          title: firstAchievement.title,
          extra: newIds.length - 1,
        });
      }
    }
  } catch (error) {
    console.log('Erro ao notificar conquistas:', error);
  }
}

// Verifica se uma expansão foi completada
async function isSetComplete(setId, collection) {
  if (!setId) return false;

  try {
    const details = await getSetDetails(setId);

    if (!details?.cards?.length) {
      return false;
    }

    return details.cards.every(
      (card) => collection[card.id]
    );
  } catch (error) {
    console.log('Erro ao verificar expansão:', error);
    return false;
  }
}

// Verifica as conquistas da coleção
export async function checkAchievements({
  previousCollection = {},
  collection = {},
  previousFavorites = [],
  favorites = [],
  setId = null,
}) {
  try {
    const currentSetComplete = await isSetComplete(
      setId,
      collection
    );

    const previousSetComplete = await isSetComplete(
      setId,
      previousCollection
    );

    const arcadeStats = await loadArcadeStats();

    const currentIds = [
      ...getCollectionUnlockedIds(
        collection,
        favorites,
        currentSetComplete
      ),
      ...getArcadeUnlockedIds(arcadeStats),
    ];

    const previousIds = [
      ...getCollectionUnlockedIds(
        previousCollection,
        previousFavorites,
        previousSetComplete
      ),
      ...getArcadeUnlockedIds(arcadeStats),
    ];

    await notifyNewAchievements(currentIds, previousIds);
  } catch (error) {
    console.log('Erro ao verificar conquistas:', error);
  }
}

// Registra o resultado de uma partida do Arcade
export async function recordArcadeProgress(game, result = {}) {
  try {
    const previousStats = await loadArcadeStats();

    const updatedStats = {
      run: { ...previousStats.run },
      berry: { ...previousStats.berry },
      memory: { ...previousStats.memory },
      quiz: { ...previousStats.quiz },
    };

    if (game === 'pokemonRun') {
      updatedStats.run.gamesPlayed += 1;

      updatedStats.run.bestScore = Math.max(
        updatedStats.run.bestScore,
        Number(result.score) || 0
      );
    }

    if (game === 'berryCatch') {
      updatedStats.berry.gamesPlayed += 1;

      updatedStats.berry.bestScore = Math.max(
        updatedStats.berry.bestScore,
        Number(result.score) || 0
      );

      updatedStats.berry.totalCaught += Math.max(
        0,
        Number(result.berriesCaught) || 0
      );
    }

    if (game === 'memory') {
      updatedStats.memory.gamesPlayed += 1;

      if (result.perfect) {
        updatedStats.memory.perfectGames += 1;
      }
    }

    if (game === 'quiz') {
      updatedStats.quiz.gamesPlayed += 1;

      if (Number(result.correctAnswers) >= 6) {
        updatedStats.quiz.perfectGames += 1;
      }
    }

    await AsyncStorage.setItem(
      ARCADE_STATS_KEY,
      JSON.stringify(updatedStats)
    );

    // Lê os dados atuais da coleção para manter as notificações integradas
    const savedCollection = await AsyncStorage.getItem(COLLECTION_KEY);
    const savedFavorites = await AsyncStorage.getItem(FAVORITES_KEY);

    const collection = savedCollection
      ? JSON.parse(savedCollection)
      : {};

    const favorites = savedFavorites
      ? JSON.parse(savedFavorites)
      : [];

    const collectionIds = getCollectionUnlockedIds(
      collection,
      favorites
    );

    const previousIds = [
      ...collectionIds,
      ...getArcadeUnlockedIds(previousStats),
    ];

    const currentIds = [
      ...collectionIds,
      ...getArcadeUnlockedIds(updatedStats),
    ];

    await notifyNewAchievements(currentIds, previousIds);

    return updatedStats;
  } catch (error) {
    console.log('Erro ao registrar progresso do Arcade:', error);
    return null;
  }
}
