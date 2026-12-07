
import React, { useState, useCallback, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  TextInput,
  PanResponder,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { Image as ExpoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';

import {
  loadBinders,
  loadCollection,
  addCardToBinder,
  removeCardFromBinder,
  addBinderPage,
  addBinderImage,
  removeBinderImage,
  updateBinderImagePosition,
  addBinderSticker,
removeBinderSticker,
updateBinderSticker,
} from '../services/storage';

const getImageUrl = (image) => {
  if (!image) return null;

  const cleanUrl = image.replace(/\/$/, '');

  if (/\.(webp|png|jpg|jpeg)(\?.*)?$/i.test(cleanUrl)) {
    return cleanUrl;
  }

  return `${cleanUrl}/high.webp`;
};

// IMAGEM FIXA (MODO NORMAL)

function FixedBinderImage({ image }) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.draggableImage,
        {
          left: image.x ?? 100,
          top: image.y ?? 150,
          width: image.width ?? 120,
          height: image.height ?? 120,
        },
      ]}
    >
      <ExpoImage
        source={{ uri: image.uri }}
        style={styles.draggableImageContent}
        contentFit="contain"
        cachePolicy="memory-disk"
      />
    </View>
  );
}

// IMAGEM ARRASTÁVEL E REDIMENSIONÁVEL

function DraggableBinderImage({ image, onMove, onRemove }) {
  const [position, setPosition] = useState({
    x: image.x ?? 100,
    y: image.y ?? 150,
  });

  const [size, setSize] = useState({
    width: image.width ?? 120,
    height: image.height ?? 120,
  });

  const [sizeControlsVisible, setSizeControlsVisible] = useState(false);

  const positionRef = React.useRef(position);
  const sizeRef = React.useRef(size);

  const startPosition = React.useRef(position);
  const startSize = React.useRef(size);

  const onMoveRef = React.useRef(onMove);
  onMoveRef.current = onMove;

  // SALVAR POSIÇÃO E TAMANHO

  const saveImage = () => {
    const result = onMoveRef.current(
      image.id,
      positionRef.current.x,
      positionRef.current.y,
      sizeRef.current.width,
      sizeRef.current.height
    );

    if (result?.catch) {
      result.catch((error) => {
        console.log('Erro ao salvar imagem:', error);
      });
    }
  };

  // SALVAR TAMANHO ESPECÍFICO

  const saveNewSize = (newSize) => {
    const result = onMoveRef.current(
      image.id,
      positionRef.current.x,
      positionRef.current.y,
      newSize.width,
      newSize.height
    );

    if (result?.catch) {
      result.catch((error) => {
        console.log('Erro ao salvar tamanho:', error);
      });
    }
  };

  // ALTERAR LARGURA OU ALTURA SEPARADAMENTE

  const changeDimension = (dimension, amount) => {
    const currentSize = sizeRef.current;

    const newValue = Math.max(
      40,
      Math.min(300, currentSize[dimension] + amount)
    );

    const newSize = {
      ...currentSize,
      [dimension]: newValue,
    };

    sizeRef.current = newSize;
    setSize(newSize);

    saveNewSize(newSize);
  };

  // ARRASTAR A IMAGEM

  const moveResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,

      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 2 ||
        Math.abs(gesture.dy) > 2,

      onMoveShouldSetPanResponderCapture: (_, gesture) =>
        Math.abs(gesture.dx) > 2 ||
        Math.abs(gesture.dy) > 2,

      onPanResponderTerminationRequest: () => false,

      onPanResponderGrant: () => {
        startPosition.current = positionRef.current;
      },

      onPanResponderMove: (_, gesture) => {
        const nextPosition = {
          x: Math.max(
            0,
            startPosition.current.x + gesture.dx
          ),
          y: Math.max(
            0,
            startPosition.current.y + gesture.dy
          ),
        };

        positionRef.current = nextPosition;
        setPosition(nextPosition);
      },

      onPanResponderRelease: saveImage,
      onPanResponderTerminate: saveImage,
    })
  ).current;

  // REDIMENSIONAR PELO CANTINHO

  const resizeResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,

      onMoveShouldSetPanResponder: () => true,

      onPanResponderTerminationRequest: () => false,

      onPanResponderGrant: () => {
        startSize.current = sizeRef.current;
      },

      onPanResponderMove: (_, gesture) => {
        const change = (gesture.dx + gesture.dy) / 2;

        const ratio =
          startSize.current.width /
          startSize.current.height;

        const nextWidth = Math.max(
          40,
          Math.min(300, startSize.current.width + change)
        );

        const nextSize = {
          width: nextWidth,
          height: nextWidth / ratio,
        };

        sizeRef.current = nextSize;
        setSize(nextSize);
      },

      onPanResponderRelease: saveImage,
      onPanResponderTerminate: saveImage,
    })
  ).current;

  return (
    <View
      {...moveResponder.panHandlers}
      style={[
        styles.draggableImage,
        {
          left: position.x,
          top: position.y,
          width: size.width,
          height: size.height,
        },
      ]}
    >
      <ExpoImage
        source={{ uri: image.uri }}
        style={styles.draggableImageContent}
        contentFit="contain"
        cachePolicy="memory-disk"
      />

      {/* REMOVER IMAGEM */}

      <TouchableOpacity
        style={styles.removeImageButton}
        onPress={() => onRemove(image)}
      >
        <Text style={styles.removeImageText}>×</Text>
      </TouchableOpacity>

      {/* BOTÃO DE TAMANHO */}

      <TouchableOpacity
        style={styles.sizeButton}
        onPress={() =>
          setSizeControlsVisible((visible) => !visible)
        }
      >
        <Text style={styles.sizeButtonText}>⚙</Text>
      </TouchableOpacity>

      {/* CONTROLES DE LARGURA E ALTURA */}

      {sizeControlsVisible && (
        <View style={styles.sizePanel}>
          <Text style={styles.sizePanelTitle}>
            Ajustar imagem ♡
          </Text>

          <Text style={styles.dimensionLabel}>
            Largura
          </Text>

          <View style={styles.dimensionRow}>
            <TouchableOpacity
              style={styles.dimensionButton}
              onPress={() => changeDimension('width', -10)}
            >
              <Text style={styles.dimensionButtonText}>−</Text>
            </TouchableOpacity>

            <Text style={styles.dimensionValue}>
              {Math.round(size.width)} px
            </Text>

            <TouchableOpacity
              style={styles.dimensionButton}
              onPress={() => changeDimension('width', 10)}
            >
              <Text style={styles.dimensionButtonText}>＋</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.dimensionLabel}>
            Altura
          </Text>

          <View style={styles.dimensionRow}>
            <TouchableOpacity
              style={styles.dimensionButton}
              onPress={() => changeDimension('height', -10)}
            >
              <Text style={styles.dimensionButtonText}>−</Text>
            </TouchableOpacity>

            <Text style={styles.dimensionValue}>
              {Math.round(size.height)} px
            </Text>

            <TouchableOpacity
              style={styles.dimensionButton}
              onPress={() => changeDimension('height', 10)}
            >
              <Text style={styles.dimensionButtonText}>＋</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sizePanelHint}>
            Mínimo: 40 px · Máximo: 300 px
          </Text>
        </View>
      )}

      {/* REDIMENSIONAR PELO CANTINHO */}

      <View
        {...resizeResponder.panHandlers}
        style={styles.resizeHandle}
      >
        <Text style={styles.resizeHandleText}>↘</Text>
      </View>
    </View>
  );
}


function DraggableBinderSticker({
  sticker,
  editable,
  onMove,
  onResize,
  onRemove,
}) {
  const [position, setPosition] = useState({
    x: sticker.x ?? 100,
    y: sticker.y ?? 150,
  });

  const [size, setSize] = useState(sticker.size || 40);

  const positionRef = useRef(position);
  const startRef = useRef(position);
  const gestureStartRef = useRef({ dx: 0, dy: 0 });
  const sizeRef = useRef(size);

  const onMoveRef = useRef(onMove);
  const onResizeRef = useRef(onResize);

  onMoveRef.current = onMove;
  onResizeRef.current = onResize;

  React.useEffect(() => {
    const nextPosition = {
      x: sticker.x ?? 100,
      y: sticker.y ?? 150,
    };

    positionRef.current = nextPosition;
    setPosition(nextPosition);

    sizeRef.current = sticker.size || 40;
    setSize(sticker.size || 40);
  }, [sticker.x, sticker.y, sticker.size]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,

      onMoveShouldSetPanResponder: (_, gesture) =>
        editable &&
        (Math.abs(gesture.dx) > 3 || Math.abs(gesture.dy) > 3),

     onPanResponderGrant: (_, gesture) => {
  startRef.current = positionRef.current;

  gestureStartRef.current = {
    dx: gesture.dx,
    dy: gesture.dy,
  };
},

onPanResponderMove: (_, gesture) => {
  const next = {
    x: Math.max(
      0,
      startRef.current.x +
        (gesture.dx - gestureStartRef.current.dx)
    ),
    y: Math.max(
      0,
      startRef.current.y +
        (gesture.dy - gestureStartRef.current.dy)
    ),
  };

  positionRef.current = next;
  setPosition(next);
},

      onPanResponderRelease: () => {
        onMoveRef.current?.(
          sticker.id,
          positionRef.current.x,
          positionRef.current.y,
          sizeRef.current
        );
      },
    })
  ).current;

  const changeSize = (nextSize) => {
    sizeRef.current = nextSize;
    setSize(nextSize);
    onResizeRef.current?.(sticker.id, nextSize);
  };

  return (
    <View
      {...panResponder.panHandlers}
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        zIndex: 20,
        alignItems: 'center',
      }}
    >
      <Text style={{ fontSize: size }}>
        {sticker.emoji}
      </Text>

      {editable && (
        <View style={{ flexDirection: 'row', gap: 5 }}>
          <TouchableOpacity
            onPress={() =>
              changeSize(Math.max(20, size - 5))
            }
            style={{
              backgroundColor: '#F5DCE8',
              borderRadius: 10,
              paddingHorizontal: 6,
            }}
          >
            <Text>−</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              changeSize(Math.min(100, size + 5))
            }
            style={{
              backgroundColor: '#E1EDF8',
              borderRadius: 10,
              paddingHorizontal: 6,
            }}
          >
            <Text>＋</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onRemove(sticker.id)}
            style={{
              backgroundColor: '#F5DCE8',
              borderRadius: 10,
              paddingHorizontal: 6,
            }}
          >
            <Text>✕</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}



// TELA PRINCIPAL DO FICHÁRIO

export default function BinderDetailsScreen({ route }) {
  const { binderId } = route.params;

  const [binder, setBinder] = useState(null);
  const [collection, setCollection] = useState([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [stickerModalVisible, setStickerModalVisible] = useState(false);
  const handleAddSticker = async (emoji) => {
  if (!binder) return;

  await addBinderSticker(binder.id, emoji, pageIndex);
  await refreshData();
};

  // GUARDA O QUADRADINHO ESCOLHIDO

  const [selectedSlotIndex, setSelectedSlotIndex] = useState(null);

  // CONTROLE DOS SALVAMENTOS DAS IMAGENS

  const pendingImageSaves = React.useRef(Promise.resolve());
  const pendingStickerSaves = useRef(Promise.resolve());
  const imageSaveError = React.useRef(null);

  // CARREGAR DADOS

  const refreshData = useCallback(async () => {
    try {
      const savedBinders = await loadBinders();
      const savedCollection = await loadCollection();

      const currentBinder = savedBinders.find(
        (item) => item.id === binderId
      );

      setBinder(currentBinder || null);
      setCollection(Object.values(savedCollection || {}));
    } catch (error) {
      console.log('Erro ao carregar fichário:', error);

      Alert.alert(
        'Ops! ♡',
        'Não foi possível carregar os dados do fichário.'
      );
    } finally {
      setLoading(false);
    }
  }, [binderId]);

  useFocusEffect(
    useCallback(() => {
      refreshData();
    }, [refreshData])
  );

  const pages = binder?.pages || [];
  const currentCards = pages[pageIndex] || [];
  const currentImages = binder?.pageImages?.[pageIndex] || [];
  const currentStickers = binder?.pageStickers?.[pageIndex] || [];

  // MOVER ADESIVO
const handleMoveSticker = (id, x, y, size) => {
  if (!binder) return Promise.resolve();

  const savePromise = pendingStickerSaves.current
    .catch(() => {})
    .then(async () => {
      const updatedBinders = await updateBinderSticker(
        binder.id,
        id,
        pageIndex,
        x,
        y,
        size
      );

      const updatedBinder = updatedBinders.find(
        (item) => item.id === binder.id
      );

      if (updatedBinder) {
        setBinder(updatedBinder);
      }
    });

  pendingStickerSaves.current = savePromise;

  return savePromise;
};

// REDIMENSIONAR ADESIVO
const handleResizeSticker = async (id, size) => {
  if (!binder) return;

  const sticker = currentStickers.find(
    (item) => item.id === id
  );

  if (!sticker) return;

  await updateBinderSticker(
    binder.id,
    id,
    pageIndex,
    sticker.x,
    sticker.y,
    size
  );

  await refreshData();
};

// REMOVER ADESIVO
const handleRemoveSticker = async (id) => {
  if (!binder) return;

  await removeBinderSticker(
    binder.id,
    id,
    pageIndex
  );

  await refreshData();
};

  const filteredCollection = collection.filter((card) =>
    (card.name || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .includes(
        searchText
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
      )
  );

  const themeColor = binder?.theme?.color || '#DCEEFF';
  const themeBorder = binder?.theme?.border || '#B9D8F2';

  // ADICIONAR CARTA NO QUADRADINHO ESCOLHIDO

  const handleAddCard = async (card) => {
    try {
      if (selectedSlotIndex === null) return;

      const updated = await addCardToBinder(
        binderId,
        card,
        pageIndex,
        selectedSlotIndex
      );

      const updatedBinder = updated.find(
        (item) => item.id === binderId
      );

      setBinder(updatedBinder);
      setModalVisible(false);
      setSelectedSlotIndex(null);
      setSearchText('');
    } catch (error) {
      console.log('Erro ao adicionar carta:', error);

      Alert.alert(
        'Ops!',
        'Não foi possível adicionar essa carta.'
      );
    }
  };

  // ADICIONAR IMAGEM DA GALERIA

  const handleAddImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária ♡',
          'Precisamos acessar sua galeria para escolher imagens.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.length) return;

      const updated = await addBinderImage(
        binderId,
        result.assets[0].uri,
        pageIndex
      );

      const updatedBinder = updated.find(
        (item) => item.id === binderId
      );

      setBinder(updatedBinder);
    } catch (error) {
      console.log('Erro ao adicionar imagem:', error);

      Alert.alert(
        'Ops!',
        'Não foi possível adicionar essa imagem.'
      );
    }
  };

  // REMOVER IMAGEM

  const handleRemoveImage = (image) => {
    Alert.alert(
      'Remover imagem? ♡',
      'Deseja retirar esta imagem da página?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await pendingImageSaves.current.catch(() => {});

              const updated = await removeBinderImage(
                binderId,
                image.id,
                pageIndex
              );

              const updatedBinder = updated.find(
                (item) => item.id === binderId
              );

              setBinder(updatedBinder);
            } catch (error) {
              console.log('Erro ao remover imagem:', error);

              Alert.alert(
                'Ops!',
                'Não foi possível remover essa imagem.'
              );
            }
          },
        },
      ]
    );
  };

  // MOVER, REDIMENSIONAR E SALVAR IMAGEM

  const handleMoveImage = (imageId, x, y, width, height) => {
    const savePromise = pendingImageSaves.current
      .catch(() => {})
      .then(async () => {
        const updated = await updateBinderImagePosition(
          binderId,
          imageId,
          pageIndex,
          x,
          y,
          width,
          height
        );

        const updatedBinder = updated.find(
          (item) => item.id === binderId
        );

        if (!updatedBinder) {
          throw new Error('Fichário não encontrado.');
        }

        setBinder(updatedBinder);
        imageSaveError.current = null;
      })
      .catch((error) => {
        imageSaveError.current = error;
        throw error;
      });

    pendingImageSaves.current = savePromise;

    return savePromise;
  };

  // CONCLUIR EDIÇÃO

  const handleFinishEditing = async () => {
    try {
      await pendingImageSaves.current;
      await pendingStickerSaves.current;

      if (imageSaveError.current) {
        throw imageSaveError.current;
      }

      await refreshData();

      setIsEditing(false);
      setModalVisible(false);
      setSelectedSlotIndex(null);
      setSearchText('');
    } catch (error) {
      console.log('Erro ao concluir edição:', error);

      pendingImageSaves.current = Promise.resolve();
      imageSaveError.current = null;

      Alert.alert(
        'Ops! ♡',
        'Não foi possível salvar as alterações das imagens. Tente novamente.'
      );
    }
  };

  // REMOVER CARTA

  const handleRemoveCard = (card) => {
    Alert.alert(
      'Retirar carta? ♡',
      `Deseja retirar ${card.name || 'esta carta'} desta página?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Retirar',
          style: 'destructive',
          onPress: async () => {
            try {
              const updated = await removeCardFromBinder(
                binderId,
                card.id,
                pageIndex
              );

              const updatedBinder = updated.find(
                (item) => item.id === binderId
              );

              setBinder(updatedBinder);
            } catch (error) {
              console.log('Erro ao retirar carta:', error);
            }
          },
        },
      ]
    );
  };

  // ADICIONAR PÁGINA

  const handleAddPage = async () => {
    try {
      const updated = await addBinderPage(binderId);

      const updatedBinder = updated.find(
        (item) => item.id === binderId
      );

      setBinder(updatedBinder);

      const newPageIndex =
        (updatedBinder?.pages?.length || 1) - 1;

      setPageIndex(newPageIndex);
    } catch (error) {
      console.log('Erro ao adicionar página:', error);

      Alert.alert(
        'Ops!',
        'Não foi possível adicionar uma nova página.'
      );
    }
  };

  // ESPAÇOS DAS CARTAS

  const renderSlot = (index) => {
    const card = currentCards[index];

    // QUADRADINHO COM CARTA

    if (card) {
      const imageUrl = getImageUrl(card.image);

      return (
        <TouchableOpacity
          key={`slot-${index}`}
          style={[
            styles.cardSlot,
            styles.filledSlot,
            {
              backgroundColor: themeColor,
              borderColor: themeBorder,
            },
          ]}
          activeOpacity={isEditing ? 0.8 : 1}
          onLongPress={() => {
            if (isEditing) {
              handleRemoveCard(card);
            }
          }}
          delayLongPress={450}
        >
          {imageUrl ? (
            <ExpoImage
              source={{ uri: imageUrl }}
              style={styles.cardImage}
              contentFit="contain"
              cachePolicy="memory-disk"
              transition={200}
            />
          ) : (
            <Text style={styles.noImage}>?</Text>
          )}

          {isEditing && (
            <View style={styles.cardDetails}>
              <Text style={styles.cardName} numberOfLines={2}>
                {card.name || 'Pokémon'}
              </Text>

              <Text style={styles.cardRarity} numberOfLines={1}>
                {card.rarity || 'Carta Pokémon'}
              </Text>

              <Text style={styles.removeHint}>
                Segure para retirar
              </Text>
            </View>
          )}
        </TouchableOpacity>
      );
    }

    // QUADRADINHO VAZIO NO MODO NORMAL

    if (!isEditing) {
      return (
        <View
          key={`slot-${index}`}
          style={[
            styles.cardSlot,
            styles.hiddenEmptySlot,
          ]}
        />
      );
    }

    // QUADRADINHO VAZIO NO MODO DE EDIÇÃO

    return (
      <TouchableOpacity
        key={`slot-${index}`}
        style={[
          styles.cardSlot,
          styles.emptySlot,
          {
            borderColor: themeBorder,
          },
        ]}
        activeOpacity={0.7}
        onPress={() => {
          setSelectedSlotIndex(index);
          setModalVisible(true);
        }}
      >
        <Text style={styles.plus}>＋</Text>

        <Text style={styles.emptySlotText}>
          Adicionar carta
        </Text>
      </TouchableOpacity>
    );
  };

  // CARREGAMENTO

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          Abrindo seu fichário... ♡
        </Text>
      </View>
    );
  }

  if (!binder) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          Não foi possível encontrar este fichário.
        </Text>
      </View>
    );
  }

  // INTERFACE

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        scrollEnabled={!isEditing}
      >
        {/* CAPA */}

        <View
          style={[
            styles.coverHeader,
            {
              backgroundColor: themeColor,
              borderColor: themeBorder,
            },
          ]}
        >
          <Text style={styles.coverEmoji}>
            {binder.cover?.emoji || '📖'}
          </Text>

          <Text style={styles.title}>
            {binder.name}
          </Text>

          <Text style={styles.subtitle}>
            Seu cantinho de cartas especiais ♡
          </Text>

          <TouchableOpacity
            style={[
              styles.editButton,
              isEditing && styles.finishButton,
            ]}
            onPress={() => {
              if (isEditing) {
                handleFinishEditing();
              } else {
                setIsEditing(true);
              }
            }}
          >
            <Text style={styles.editButtonText}>
              {isEditing ? '✓ Concluir' : '✎ Editar página'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* CABEÇALHO DA PÁGINA */}

        <View style={styles.pageHeader}>
          <View>
            <Text style={styles.pageTitle}>
              Minha página
            </Text>

            <Text style={styles.pageSubtitle}>
              Página {pageIndex + 1} de {Math.max(pages.length, 1)}
            </Text>
          </View>

          {isEditing && (
            <TouchableOpacity
              style={styles.addPageButton}
              onPress={handleAddPage}
            >
              <Text style={styles.addPageText}>
                ＋ Nova página
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* PÁGINA DO FICHÁRIO */}

        <View
          style={[
            styles.binderPage,
            { borderColor: themeBorder },
          ]}
        >
          <View style={styles.rings}>
            {[0, 1, 2, 3].map((item) => (
              <View key={item} style={styles.ring} />
            ))}
          </View>

          {/* CARTAS */}

          <View style={styles.slotsGrid}>
            {Array.from({ length: 9 }, (_, index) =>
              renderSlot(index)
            )}
          </View>

          {/* ADESIVOS */}

{currentStickers.map((sticker) => (
  <DraggableBinderSticker
    key={sticker.id}
    sticker={sticker}
    editable={isEditing}
    onMove={handleMoveSticker}
    onResize={handleResizeSticker}
    onRemove={handleRemoveSticker}
  />
))}

<TouchableOpacity
  style={styles.editButton}
  onPress={() => setStickerModalVisible(true)}
>
  <Text style={styles.editButtonText}>🎀 Adicionar adesivo</Text>
</TouchableOpacity>

          {/* BOTÃO DE IMAGEM */}

          {isEditing && (
            <TouchableOpacity
              style={styles.addImageButton}
              onPress={handleAddImage}
            >
              <Text style={styles.addImageButtonText}>
                ＋ Adicionar imagem decorativa
              </Text>
            </TouchableOpacity>
          )}

          {/* IMAGENS */}

          {currentImages.map((image) =>
            isEditing ? (
              <DraggableBinderImage
                key={image.id}
                image={image}
                onMove={handleMoveImage}
                onRemove={handleRemoveImage}
              />
            ) : (
              <FixedBinderImage
                key={image.id}
                image={image}
              />
            )
          )}

          <Text style={styles.pageFooter}>
            ✦ Pokémon TCG Archive ✦
          </Text>
        </View>

        {/* NAVEGAÇÃO ENTRE PÁGINAS */}

        <View style={styles.navigation}>
          <TouchableOpacity
            style={[
              styles.pageButton,
              pageIndex === 0 && styles.disabledButton,
            ]}
            disabled={pageIndex === 0}
            onPress={() =>
              setPageIndex((current) => current - 1)
            }
          >
            <Text style={styles.pageButtonText}>
              ‹ Anterior
            </Text>
          </TouchableOpacity>

          <Text style={styles.pageNumber}>
            {pageIndex + 1} / {Math.max(pages.length, 1)}
          </Text>

          <TouchableOpacity
            style={[
              styles.pageButton,
              pageIndex >= pages.length - 1 &&
                styles.disabledButton,
            ]}
            disabled={pageIndex >= pages.length - 1}
            onPress={() =>
              setPageIndex((current) => current + 1)
            }
          >
            <Text style={styles.pageButtonText}>
              Próxima ›
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.tip}>
          {isEditing
            ? 'Arraste as imagens para mover, use ⚙ para ajustar largura e altura ou puxe o cantinho azul! ♡'
            : 'Toque em Editar página para decorar seu fichário! ♡'}
        </Text>
      </ScrollView>

      {/* MODAL DE CARTAS */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setModalVisible(false);
          setSelectedSlotIndex(null);
        }}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleArea}>
                <Text style={styles.modalTitle}>
                  Escolha uma carta ♡
                </Text>

                <Text style={styles.modalSubtitle}>
                  Adicione uma carta da sua coleção
                </Text>

                {/* PESQUISA */}

                <View style={styles.searchContainer}>
                  <Text style={styles.searchIcon}>⌕</Text>

                  <TextInput
                    style={styles.searchInput}
                    placeholder="Pesquisar Pokémon..."
                    placeholderTextColor="#91AFCB"
                    value={searchText}
                    onChangeText={setSearchText}
                  />

                  {searchText.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setSearchText('')}
                    >
                      <Text style={styles.clearSearch}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  setSelectedSlotIndex(null);
                }}
              >
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {collection.length === 0 ? (
              <View style={styles.emptyCollection}>
                <Text style={styles.emptyCollectionEmoji}>
                  📭
                </Text>

                <Text style={styles.emptyCollectionText}>
                  Você ainda não tem cartas na coleção.
                </Text>
              </View>
            ) : (
              <ScrollView
                style={styles.collectionList}
                showsVerticalScrollIndicator={false}
              >
                {filteredCollection.length === 0 && (
                  <Text style={styles.noResults}>
                    Nenhuma carta encontrada... ♡
                  </Text>
                )}

                
{filteredCollection.map((card, index) => {
  // Quantidade de cópias que o jogador possui
  const ownedQuantity = Number(card.quantity || 1);

  // Conta quantas cópias já estão em TODAS as páginas
  const binderQuantity = (binder?.pages || []).reduce(
    (total, page) =>
      total +
      (page || []).filter(
        (item) => item && item.id === card.id
      ).length,
    0
  );

  // Só bloqueia quando todas as cópias já foram adicionadas
  const canAddMore = binderQuantity < ownedQuantity;

  const imageUrl = getImageUrl(card.image);

  return (
    <TouchableOpacity
      key={card.id || index}
      style={[
        styles.collectionCard,
        !canAddMore && styles.alreadyAdded,
      ]}
      disabled={!canAddMore}
      onPress={() => handleAddCard(card)}
    >
      {imageUrl ? (
        <ExpoImage
          source={{ uri: imageUrl }}
          style={styles.collectionImage}
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={200}
        />
      ) : (
        <View style={styles.collectionImagePlaceholder}>
          <Text>?</Text>
        </View>
      )}

      <View style={styles.collectionInfo}>
        <Text style={styles.collectionName}>
          {card.name || 'Pokémon'}
        </Text>

        <Text style={styles.collectionRarity}>
          {card.rarity || 'Carta Pokémon'}
        </Text>

        <Text
          style={[
            styles.addedLabel,
            !canAddMore && styles.limitReached,
          ]}
        >
          No fichário: {binderQuantity}/{ownedQuantity} cópias
        </Text>

        {!canAddMore && (
          <Text style={styles.limitReached}>
            Todas as cópias foram adicionadas!
          </Text>
        )}
      </View>

      <Text style={styles.collectionAction}>
        {canAddMore ? '＋' : '✓'}
      </Text>
    </TouchableOpacity>
  );
})}

              </ScrollView>
            )}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setModalVisible(false);
                setSelectedSlotIndex(null);
              }}
            >
              <Text style={styles.cancelText}>
                Fechar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
            </Modal>

      {/* MODAL DE ADESIVOS */}

      <Modal
        visible={stickerModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setStickerModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.stickerModal}>
            <Text style={styles.modalTitle}>
              Escolha um adesivo! 🎀
            </Text>

            <Text style={styles.modalSubtitle}>
              Decore sua página com seus favoritos ♡
            </Text>

            <View style={styles.stickerGrid}>
              {['⭐', '💗', '🌸', '✨', '⚡', '🍓', '🎀', '🔥', '🌙', '🦋', '🍀', '☁️'].map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={styles.stickerOption}
                  onPress={async () => {
                    await handleAddSticker(emoji);
                    setStickerModalVisible(false);
                  }}
                >
                  <Text style={styles.stickerEmoji}>
                    {emoji}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setStickerModalVisible(false)}
            >
              <Text style={styles.cancelText}>
                Fechar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ESTILOS

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DCEEFF',
    padding: 16,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: '#DCEEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: '#547FA8',
    fontSize: 15,
  },

  coverHeader: {
    borderWidth: 2,
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
    marginBottom: 22,
  },

  coverEmoji: {
    fontSize: 42,
  },

  title: {
    color: '#456B91',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 6,
    textAlign: 'center',
  },

  subtitle: {
    color: '#7798B8',
    fontSize: 12,
    marginTop: 5,
  },

  editButton: {
    backgroundColor: '#8FB9DF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 15,
  },

  finishButton: {
    backgroundColor: '#D994B5',
  },

  editButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },

  pageTitle: {
    color: '#456B91',
    fontSize: 19,
    fontWeight: 'bold',
  },

  pageSubtitle: {
    color: '#7798B8',
    fontSize: 12,
    marginTop: 3,
  },

  addPageButton: {
    backgroundColor: '#8FB9DF',
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 12,
  },

  addPageText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  binderPage: {
    position: 'relative',
    backgroundColor: '#F5FAFF',
    borderWidth: 2,
    borderRadius: 18,
    padding: 13,
    paddingLeft: 27,
    minHeight: 440,
    overflow: 'hidden',
  },

  rings: {
    position: 'absolute',
    left: 5,
    top: 35,
    bottom: 35,
    justifyContent: 'space-around',
    zIndex: 2,
  },

  ring: {
    width: 12,
    height: 25,
    borderRadius: 8,
    backgroundColor: '#B9D8F2',
    borderWidth: 2,
    borderColor: '#8FB9DF',
  },

  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  cardSlot: {
    width: '31.5%',
    height: 150,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },

  filledSlot: {
    backgroundColor: '#EAF5FF',
  },

  emptySlot: {
    backgroundColor: '#FFFFFF',
    borderStyle: 'dashed',
  },

  hiddenEmptySlot: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },

  cardImage: {
    width: '100%',
    height: '100%',
  },

  cardDetails: {
    position: 'absolute',
    left: 3,
    right: 3,
    bottom: 3,
    backgroundColor: 'rgba(245,250,255,0.95)',
    borderRadius: 7,
    padding: 4,
    alignItems: 'center',
  },

  cardName: {
    color: '#456B91',
    fontSize: 9,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  cardRarity: {
    color: '#7798B8',
    fontSize: 8,
    textAlign: 'center',
    marginTop: 2,
  },

  removeHint: {
    color: '#91AFCB',
    fontSize: 7,
    marginTop: 2,
  },

  noImage: {
    color: '#7798B8',
    fontSize: 28,
  },

  plus: {
    color: '#8FB9DF',
    fontSize: 27,
  },

  emptySlotText: {
    color: '#91AFCB',
    fontSize: 8,
    textAlign: 'center',
  },

  pageFooter: {
    color: '#91AFCB',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 5,
  },

  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 17,
  },

  pageButton: {
    backgroundColor: '#8FB9DF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },

  disabledButton: {
    opacity: 0.35,
  },

  pageButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  pageNumber: {
    color: '#547FA8',
    fontWeight: 'bold',
    fontSize: 13,
  },

  tip: {
    color: '#7798B8',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 25,
  },

  // MODAL

  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(49,75,105,0.45)',
    justifyContent: 'center',
    padding: 15,
  },

  modalContent: {
    backgroundColor: '#F5FAFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#B9D8F2',
    padding: 17,
    maxHeight: '85%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },

  modalTitleArea: {
    flex: 1,
  },

  modalTitle: {
    color: '#456B91',
    fontSize: 19,
    fontWeight: 'bold',
  },

  modalSubtitle: {
    color: '#7798B8',
    fontSize: 11,
    marginTop: 4,
  },

  closeButton: {
    color: '#7798B8',
    fontSize: 22,
    padding: 5,
  },

  collectionList: {
    maxHeight: 420,
  },

  collectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D5E5F4',
    borderRadius: 13,
    padding: 8,
    marginBottom: 9,
  },

  alreadyAdded: {
    opacity: 0.5,
  },

  collectionImage: {
    width: 55,
    height: 70,
  },

  collectionImagePlaceholder: {
    width: 55,
    height: 70,
    backgroundColor: '#EAF5FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },

  collectionInfo: {
    flex: 1,
    marginLeft: 10,
  },

  collectionName: {
    color: '#456B91',
    fontSize: 13,
    fontWeight: 'bold',
  },

  collectionRarity: {
    color: '#7798B8',
    fontSize: 10,
    marginTop: 4,
  },

 addedLabel: {
  color: '#8DAD91',
  fontSize: 9,
  marginTop: 4,
},

limitReached: {
  color: '#D994B5',
  fontSize: 9,
  marginTop: 3,
},

  collectionAction: {
    color: '#8FB9DF',
    fontSize: 23,
    paddingHorizontal: 8,
  },

  emptyCollection: {
    alignItems: 'center',
    padding: 25,
  },

  emptyCollectionEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },

  emptyCollectionText: {
    color: '#7798B8',
    textAlign: 'center',
    fontSize: 13,
  },

  cancelButton: {
    backgroundColor: '#EAF5FF',
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },

  cancelText: {
    color: '#547FA8',
    fontWeight: 'bold',
  },

  // PESQUISA

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    borderRadius: 13,
    paddingHorizontal: 12,
    marginTop: 12,
    height: 45,
  },

  searchIcon: {
    color: '#8FB9DF',
    fontSize: 24,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    color: '#456B91',
    fontSize: 13,
    paddingVertical: 8,
  },

  clearSearch: {
    color: '#91AFCB',
    fontSize: 17,
    padding: 5,
  },

  noResults: {
    color: '#7798B8',
    fontSize: 13,
    textAlign: 'center',
    padding: 22,
  },

  // ADICIONAR IMAGENS

  addImageButton: {
    backgroundColor: '#F5DCE8',
    borderWidth: 1.5,
    borderColor: '#E5B5CC',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },

  addImageButtonText: {
    color: '#B8799A',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // IMAGENS ARRASTÁVEIS

  draggableImage: {
    position: 'absolute',
    width: 120,
    height: 120,
    zIndex: 10,
    backgroundColor: 'transparent',
    borderWidth: 0,
    elevation: 0,
  },

  draggableImageContent: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },

  removeImageButton: {
    position: 'absolute',
    top: -9,
    right: -9,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: '#D994B5',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 15,
  },

  removeImageText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    lineHeight: 20,
  },

  // BOTÃO DE TAMANHO

  sizeButton: {
    position: 'absolute',
    top: -9,
    left: -9,
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#A995CC',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 16,
    elevation: 4,
  },

  sizeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // PAINEL DE TAMANHO

  sizePanel: {
    position: 'absolute',
    top: 25,
    left: 0,
    width: 180,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    borderRadius: 13,
    padding: 10,
    zIndex: 30,
    elevation: 10,
  },

  sizePanelTitle: {
    color: '#456B91',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },

  dimensionLabel: {
    color: '#7798B8',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 4,
  },

  dimensionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EAF5FF',
    borderRadius: 9,
    padding: 5,
  },

  dimensionButton: {
    width: 29,
    height: 29,
    borderRadius: 9,
    backgroundColor: '#8FB9DF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  dimensionButtonText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    lineHeight: 22,
  },

  dimensionValue: {
    color: '#456B91',
    fontSize: 12,
    fontWeight: 'bold',
  },

  sizePanelHint: {
    color: '#91AFCB',
    fontSize: 8,
    textAlign: 'center',
    marginTop: 8,
  },

  // CONTROLE DE TAMANHO PELO CANTINHO

  resizeHandle: {
    position: 'absolute',
    right: -5,
    bottom: -5,
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#8FB9DF',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    zIndex: 15,
  },

  resizeHandleText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

    // ADESIVOS

  stickerModal: {
    backgroundColor: '#F5FAFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#B9D8F2',
    padding: 20,
    alignItems: 'center',
  },

  stickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 20,
    gap: 12,
  },

  stickerOption: {
    width: 65,
    height: 65,
    borderRadius: 16,
    backgroundColor: '#EAF5FF',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  stickerEmoji: {
    fontSize: 32,
  },

});
