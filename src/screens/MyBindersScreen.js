
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  Alert,
  Image,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';

import {
  loadBinders,
  createBinder,
  deleteBinder,
} from '../services/storage';

const COVERS = [
  { emoji: '📖', name: 'Clássico' },
  { emoji: '🌸', name: 'Floral' },
  { emoji: '⭐', name: 'Estrelas' },
  { emoji: '⚡', name: 'Elétrico' },
  { emoji: '🌙', name: 'Sonhos' },
  { emoji: '🎀', name: 'Fofo' },
  { emoji: '🌈', name: 'Arco-íris' },
  { emoji: '💎', name: 'Cristal' },
];

const THEMES = [
  { id: 'blue', name: 'Azul', color: '#DCEEFF', border: '#8FB9DF' },
  { id: 'pink', name: 'Rosa', color: '#FCEAF2', border: '#E5B5CC' },
  { id: 'lilac', name: 'Lilás', color: '#F0EAFE', border: '#B9A6DD' },
  { id: 'yellow', name: 'Amarelo', color: '#FFF3CC', border: '#E8CF83' },
  { id: 'mint', name: 'Menta', color: '#DDF3E8', border: '#9BCDB5' },
  { id: 'peach', name: 'Pêssego', color: '#FFE5D8', border: '#E9B69D' },
  { id: 'lavender', name: 'Lavanda', color: '#EAE1F8', border: '#BDA9DF' },
  { id: 'cream', name: 'Creme', color: '#F5EEDF', border: '#D8C9A9' },
  { id: 'pistachio', name: 'Pistache', color: '#E6EFCF', border: '#B6C994' },
  { id: 'coral', name: 'Coral', color: '#FFE0E2', border: '#E5A8AD' },
  { id: 'sky', name: 'Céu', color: '#D9F1F5', border: '#9CCDD6' },
  { id: 'grape', name: 'Uva', color: '#E9DDF2', border: '#BFA3D2' },
];

export default function MyBindersScreen({ navigation }) {
  const [binders, setBinders] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  const [binderName, setBinderName] = useState('');
  const [selectedCover, setSelectedCover] = useState(COVERS[0]);
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0]);
  const [coverImage, setCoverImage] = useState(null);

  const [loading, setLoading] = useState(true);

  const refreshBinders = async () => {
    const saved = await loadBinders();
    setBinders(saved);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      refreshBinders();
    }, [])
  );

  const openCreateModal = () => {
    setBinderName('');
    setSelectedCover(COVERS[0]);
    setSelectedTheme(THEMES[0]);
    setCoverImage(null);
    setModalVisible(true);
  };

  const handleChooseImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária ♡',
          'Precisamos de acesso à galeria para escolher uma imagem.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.9,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setCoverImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Ops! ♡',
        'Não foi possível abrir sua galeria.'
      );
    }
  };

  const handleCreateBinder = async () => {
    const name = binderName.trim();

    if (!name) {
      Alert.alert(
        'Ops! ♡',
        'Escolha um nome para seu fichário.'
      );
      return;
    }

    const cover = {
      ...selectedCover,
      imageUri: coverImage,
    };

    const updated = await createBinder(
      name,
      cover,
      selectedTheme
    );

    setBinders(updated);
    setModalVisible(false);
    setBinderName('');
    setCoverImage(null);
  };

  const handleDeleteBinder = (binder) => {
    Alert.alert(
      'Excluir fichário?',
      `Deseja excluir "${binder.name}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const updated = await deleteBinder(binder.id);
            setBinders(updated);
          },
        },
      ]
    );
  };

  const renderBinder = (binder) => {
    const theme = THEMES.find(
      (item) => item.id === binder.theme?.id
    ) || THEMES[0];

    const cardCount = (binder.pages || []).reduce(
      (total, page) =>
        total + (page || []).filter(Boolean).length,
      0
    );

    return (
      <View
        key={binder.id}
        style={[
          styles.binderCard,
          {
            backgroundColor: theme.color,
            borderColor: theme.border,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.binderContent}
          activeOpacity={0.8}
          onPress={() => {
            navigation.navigate('BinderDetails', {
              binderId: binder.id,
            });
          }}
        >
          <View style={styles.binderCover}>
            {binder.cover?.imageUri ? (
              <Image
                source={{ uri: binder.cover.imageUri }}
                style={styles.binderCoverImage}
                resizeMode="cover"
              />
            ) : (
              <Text style={styles.binderEmoji}>
                {binder.cover?.emoji || '📖'}
              </Text>
            )}
          </View>

          <Text style={styles.binderName}>
            {binder.name}
          </Text>

          <Text style={styles.binderInfo}>
            {cardCount} cartas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteBinder(binder)}
        >
          <Text style={styles.deleteText}>Excluir</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Meus Fichários ♡</Text>

        <Text style={styles.subtitle}>
          Um cantinho especial para suas coleções!
        </Text>

        <TouchableOpacity
          style={styles.createButton}
          onPress={openCreateModal}
          activeOpacity={0.8}
        >
          <Text style={styles.createIcon}>＋</Text>

          <Text style={styles.createButtonText}>
            Criar novo fichário
          </Text>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Minha biblioteca
          </Text>

          <Text style={styles.count}>
            {binders.length}{' '}
            {binders.length === 1 ? 'fichário' : 'fichários'}
          </Text>
        </View>

        {loading ? (
          <Text style={styles.emptyText}>
            Carregando seus fichários...
          </Text>
        ) : binders.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>📚</Text>

            <Text style={styles.emptyTitle}>
              Sua biblioteca está vazia!
            </Text>

            <Text style={styles.emptyText}>
              Crie seu primeiro fichário e comece
              a montar sua coleção especial.
            </Text>
          </View>
        ) : (
          <View style={styles.binderGrid}>
            {binders.map(renderBinder)}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  Novo fichário ♡
                </Text>

                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>
                Nome do fichário
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Ex: Meus Pokémon favoritos..."
                placeholderTextColor="#91AFCB"
                value={binderName}
                onChangeText={setBinderName}
                maxLength={30}
              />

              <Text style={styles.label}>
                Escolha uma capa
              </Text>

              <View style={styles.optionsGrid}>
                {COVERS.map((cover) => (
                  <TouchableOpacity
                    key={cover.name}
                    style={[
                      styles.coverOption,
                      selectedCover.name === cover.name &&
                        styles.selectedOption,
                    ]}
                    onPress={() => setSelectedCover(cover)}
                  >
                    <Text style={styles.coverEmoji}>
                      {cover.emoji}
                    </Text>

                    <Text style={styles.optionText}>
                      {cover.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={styles.galleryButton}
                onPress={handleChooseImage}
                activeOpacity={0.8}
              >
                <Text style={styles.galleryButtonText}>
                  🖼️  Escolher imagem da galeria
                </Text>
              </TouchableOpacity>

              {coverImage && (
                <View style={styles.selectedImageContainer}>
                  <Image
                    source={{ uri: coverImage }}
                    style={styles.selectedImage}
                    resizeMode="cover"
                  />

                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={() => setCoverImage(null)}
                  >
                    <Text style={styles.removeImageText}>
                      Remover imagem ✕
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              <Text style={styles.label}>
                Escolha uma cor
              </Text>

              <View style={styles.themeGrid}>
                {THEMES.map((theme) => (
                  <TouchableOpacity
                    key={theme.id}
                    style={[
                      styles.themeOption,
                      {
                        backgroundColor: theme.color,
                        borderColor:
                          selectedTheme.id === theme.id
                            ? '#456B91'
                            : theme.border,
                      },
                    ]}
                    onPress={() => setSelectedTheme(theme)}
                  >
                    <Text style={styles.themeName}>
                      {theme.name}
                    </Text>

                    {selectedTheme.id === theme.id && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <View
                style={[
                  styles.preview,
                  {
                    backgroundColor: selectedTheme.color,
                    borderColor: selectedTheme.border,
                  },
                ]}
              >
                {coverImage ? (
                  <Image
                    source={{ uri: coverImage }}
                    style={styles.previewImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.previewEmoji}>
                    {selectedCover.emoji}
                  </Text>
                )}

                <Text style={styles.previewName}>
                  {binderName.trim() || 'Meu fichário'}
                </Text>

                <Text style={styles.previewLabel}>
                  PRÉVIA DA CAPA
                </Text>
              </View>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleCreateBinder}
              >
                <Text style={styles.confirmText}>
                  Criar meu fichário ♡
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>
                  Cancelar
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DCEEFF',
    padding: 20,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 15,
  },
  subtitle: {
    fontSize: 14,
    color: '#7798B8',
    marginTop: 6,
    marginBottom: 22,
  },
  createButton: {
    backgroundColor: '#8FB9DF',
    borderRadius: 18,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  createIcon: {
    color: '#FFFFFF',
    fontSize: 23,
    marginRight: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    color: '#456B91',
    fontSize: 19,
    fontWeight: 'bold',
  },
  count: {
    color: '#7798B8',
    fontSize: 12,
  },
  emptyBox: {
    backgroundColor: '#F5FAFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#B9D8F2',
    padding: 25,
    alignItems: 'center',
    marginTop: 5,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#456B91',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#7798B8',
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 20,
  },
  binderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 30,
  },
  binderCard: {
    width: '48%',
    borderRadius: 19,
    borderWidth: 2,
    padding: 12,
    marginBottom: 15,
    alignItems: 'center',
  },
  binderContent: {
    alignItems: 'center',
    width: '100%',
  },
  binderCover: {
    width: '100%',
    height: 115,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  binderCoverImage: {
    width: '100%',
    height: '100%',
  },
  binderEmoji: {
    fontSize: 48,
  },
  binderName: {
    color: '#456B91',
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },
  binderInfo: {
    color: '#7798B8',
    fontSize: 12,
    marginTop: 4,
  },
  deleteButton: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 10,
  },
  deleteText: {
    color: '#B66F89',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(49,75,105,0.45)',
    justifyContent: 'center',
    padding: 17,
  },
  modalContent: {
    backgroundColor: '#F5FAFF',
    borderRadius: 25,
    padding: 20,
    maxHeight: '90%',
    borderWidth: 2,
    borderColor: '#B9D8F2',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  modalTitle: {
    color: '#456B91',
    fontSize: 22,
    fontWeight: 'bold',
  },
  closeButton: {
    color: '#7798B8',
    fontSize: 22,
    padding: 5,
  },
  label: {
    color: '#456B91',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    borderRadius: 13,
    padding: 13,
    color: '#456B91',
    fontSize: 14,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  coverOption: {
    width: '23%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D5E5F4',
    borderRadius: 13,
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 9,
  },
  selectedOption: {
    borderColor: '#8FB9DF',
    borderWidth: 2.5,
    backgroundColor: '#EAF5FF',
  },
  coverEmoji: {
    fontSize: 25,
  },
  optionText: {
    color: '#547FA8',
    fontSize: 10,
    marginTop: 5,
  },
  galleryButton: {
    backgroundColor: '#EAF5FF',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    borderRadius: 13,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  galleryButtonText: {
    color: '#456B91',
    fontWeight: 'bold',
    fontSize: 13,
  },
  selectedImageContainer: {
    alignItems: 'center',
    marginTop: 12,
  },
  selectedImage: {
    width: '100%',
    height: 145,
    borderRadius: 14,
  },
  removeImageButton: {
    padding: 9,
  },
  removeImageText: {
    color: '#B66F89',
    fontSize: 12,
    fontWeight: 'bold',
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  themeOption: {
    width: '31%',
    minHeight: 58,
    borderRadius: 13,
    borderWidth: 2,
    padding: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },
  themeName: {
    color: '#456B91',
    fontWeight: 'bold',
    fontSize: 12,
    textAlign: 'center',
  },
  checkmark: {
    color: '#456B91',
    fontSize: 15,
    marginTop: 3,
  },
  preview: {
    marginTop: 17,
    borderRadius: 17,
    padding: 17,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  previewEmoji: {
    fontSize: 43,
  },
  previewImage: {
    width: '100%',
    height: 125,
    borderRadius: 12,
  },
  previewName: {
    color: '#456B91',
    fontWeight: 'bold',
    fontSize: 17,
    marginTop: 10,
    textAlign: 'center',
  },
  previewLabel: {
    color: '#7798B8',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 8,
  },
  confirmButton: {
    backgroundColor: '#8FB9DF',
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 13,
    alignItems: 'center',
  },
  cancelText: {
    color: '#7798B8',
    fontSize: 13,
  },
});
