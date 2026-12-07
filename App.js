
import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WelcomeScreen from './src/screens/WelcomeScreen';
import HomeScreen from './src/screens/HomeScreen';
import CardsScreen from './src/screens/CardsScreen';
import PackScreen from './src/screens/PackScreen';
import SetDetailsScreen from './src/screens/SetDetailsScreen';
import CardDetailsScreen from './src/screens/CardDetailsScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import StatsScreen from './src/screens/StatsScreen';
import AchievementsScreen from './src/screens/AchievementsScreen';
import ArcadeScreen from './src/screens/ArcadeScreen';
import MemoryGameScreen from './src/screens/MemoryGameScreen';
import PokemonRunScreen from './src/screens/PokemonRunScreen';
import PokemonQuizScreen from './src/screens/PokemonQuizScreen';
import BerryCatchScreen from './src/screens/BerryCatchScreen';
import PackHistoryScreen from './src/screens/PackHistoryScreen';
import MyBindersScreen from './src/screens/MyBindersScreen';
import BinderDetailsScreen from './src/screens/BinderDetailsScreen';

import {
  subscribeToAchievementNotifications,
} from './src/services/achievementNotifications';

const Stack = createNativeStackNavigator();

export default function App() {
  const [notification, setNotification] = useState(null);

  const notificationAnimation = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    const unsubscribe = subscribeToAchievementNotifications(
      (achievement) => {
        setNotification(achievement);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!notification) return;

    notificationAnimation.setValue(0);

    Animated.spring(notificationAnimation, {
      toValue: 1,
      friction: 7,
      tension: 60,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(notificationAnimation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setNotification(null);
        }
      });
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  const notificationTranslate = notificationAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-80, 0],
  });

  return (
    <View style={styles.app}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Welcome"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#DCEEFF',
            },
            headerTintColor: '#456B91',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >

          <Stack.Screen
            name="Welcome"
            component={WelcomeScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Cards"
            component={CardsScreen}
            options={{ title: 'Meu Fichário' }}
          />

          <Stack.Screen
            name="Pack"
            component={PackScreen}
            options={{ title: 'Abrir pacote ♡' }}
          />

          <Stack.Screen
            name="SetDetails"
            component={SetDetailsScreen}
            options={{ title: 'Minha coleção ♡' }}
          />

          <Stack.Screen
            name="CardDetails"
            component={CardDetailsScreen}
            options={{ title: 'Detalhes da carta ♡' }}
          />

          <Stack.Screen
            name="Favorites"
            component={FavoritesScreen}
            options={{ title: 'Meus Favoritos ★' }}
          />

          <Stack.Screen
            name="Stats"
            component={StatsScreen}
            options={{ title: 'Estatísticas' }}
          />

          <Stack.Screen
            name="Achievements"
            component={AchievementsScreen}
            options={{ title: 'Minhas Conquistas' }}
          />

          <Stack.Screen
            name="Arcade"
            component={ArcadeScreen}
            options={{ title: 'Arcade Pokémon' }}
          />

          <Stack.Screen
            name="MemoryGame"
            component={MemoryGameScreen}
            options={{ title: 'Jogo da Memória' }}
          />

          <Stack.Screen
            name="PokemonRun"
            component={PokemonRunScreen}
            options={{ title: 'Pokémon Run' }}
          />

          <Stack.Screen
            name="PokemonQuiz"
            component={PokemonQuizScreen}
            options={{ title: 'Quiz Pokémon' }}
          />

          <Stack.Screen
            name="BerryCatch"
            component={BerryCatchScreen}
            options={{ title: 'Berry Catch' }}
          />

          <Stack.Screen
            name="PackHistory"
            component={PackHistoryScreen}
            options={{ title: 'Histórico de pacotinhos ♡' }}
          />

          <Stack.Screen
  name="MyBinders"
  component={MyBindersScreen}
  options={{ title: 'Meus Fichários ♡' }}
/>

<Stack.Screen
  name="BinderDetails"
  component={BinderDetailsScreen}
  options={{ title: 'Meu Fichário ♡' }}
/>

        </Stack.Navigator>
      </NavigationContainer>

      {/* NOTIFICAÇÃO GLOBAL */}
      {notification && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.notification,
            {
              opacity: notificationAnimation,
              transform: [
                { translateY: notificationTranslate },
              ],
            },
          ]}
        >
          <Text style={styles.notificationIcon}>
            {notification.icon}
          </Text>

          <View style={styles.notificationInfo}>
            <Text style={styles.notificationMiniTitle}>
              NOVA CONQUISTA!
            </Text>

            <Text style={styles.notificationTitle}>
              {notification.title}
            </Text>

            {notification.extra > 0 && (
              <Text style={styles.notificationExtra}>
                E mais {notification.extra} conquista(s)!
              </Text>
            )}
          </View>

          <Text style={styles.notificationStar}>✦</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
  },

  notification: {
    position: 'absolute',
    top: 55,
    left: 16,
    right: 16,
    zIndex: 999,
    elevation: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#B9D8F2',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#456B91',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  notificationIcon: {
    fontSize: 34,
    marginRight: 12,
  },

  notificationInfo: {
    flex: 1,
  },

  notificationMiniTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    color: '#8DAD91',
  },

  notificationTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#456B91',
    marginTop: 3,
  },

  notificationExtra: {
    fontSize: 11,
    color: '#7798B8',
    marginTop: 3,
  },

  notificationStar: {
    fontSize: 20,
    color: '#D5AD55',
  },
});
