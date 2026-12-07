
import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  StatusBar,
  Easing,
} from 'react-native';

export default function WelcomeScreen({ navigation }) {
  const [entering, setEntering] = useState(false);

  const fadeAnimation = useRef(
    new Animated.Value(0)
  ).current;

  const logoAnimation = useRef(
    new Animated.Value(0.8)
  ).current;

  const buttonScale = useRef(
    new Animated.Value(1)
  ).current;

  const floatAnimation = useRef(
    new Animated.Value(0)
  ).current;

  // ANIMAÇÃO INICIAL E FLUTUAÇÃO DA LOGO
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnimation, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),

      Animated.spring(logoAnimation, {
        toValue: 1,
        friction: 5,
        tension: 45,
        useNativeDriver: true,
      }),
    ]).start();

    const floating = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnimation, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),

        Animated.timing(floatAnimation, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    floating.start();

    return () => {
      floating.stop();
    };
  }, []);

  // ANIMAÇÃO AO ENTRAR NA COLEÇÃO
  const enterCollection = () => {
    if (entering) return;

    setEntering(true);

    // Para a flutuação da logo
    floatAnimation.stopAnimation();

    Animated.parallel([
      Animated.timing(fadeAnimation, {
        toValue: 0,
        duration: 650,
        useNativeDriver: true,
      }),

      Animated.timing(logoAnimation, {
        toValue: 1.3,
        duration: 650,
        useNativeDriver: true,
      }),

      Animated.sequence([
        Animated.timing(buttonScale, {
          toValue: 0.94,
          duration: 100,
          useNativeDriver: true,
        }),

        Animated.spring(buttonScale, {
          toValue: 1.08,
          friction: 5,
          useNativeDriver: true,
        }),
      ]),
    ]).start(({ finished }) => {
      if (finished) {
        navigation.replace('Home');
      }
    });
  };

  // MOVIMENTO SUAVE DA LOGO
  const logoTranslate = floatAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -12],
  });

  const logoRotate = floatAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['-2deg', '2deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#DCEEFF"
      />

      {/* DECORAÇÕES */}
      <View style={styles.circleOne} />
      <View style={styles.circleTwo} />
      <View style={styles.circleThree} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnimation,
          },
        ]}
      >

        {/* LOGO */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              transform: [
                { translateY: logoTranslate },
                { rotate: logoRotate },
                { scale: logoAnimation },
              ],
            },
          ]}
        >
          <View style={styles.logoOuter}>
            <View style={styles.logoInner}>

              {/* POKÉBOLA GEOMÉTRICA */}
              <View style={styles.pokeball}>
                <View style={styles.pokeballTop} />
                <View style={styles.pokeballBottom} />
                <View style={styles.pokeballLine} />

                <View style={styles.pokeballCenter}>
                  <View style={styles.pokeballCenterInner} />
                </View>
              </View>

            </View>
          </View>
        </Animated.View>

        {/* NOME DO APLICATIVO */}
        <Text style={styles.smallTitle}>
          WELCOME TO
        </Text>

        <Text style={styles.title}>
          POKÉMON
        </Text>

        <Text style={styles.archiveTitle}>
          TCG ARCHIVE
        </Text>

        <View style={styles.decorativeLine}>
          <View style={styles.line} />
          <View style={styles.lineDiamond} />
          <View style={styles.line} />
        </View>

        <Text style={styles.description}>
          Seu pequeno espaço para colecionar,
          {'\n'}
          descobrir e guardar suas cartas favoritas.
        </Text>

        {/* BOTÃO ANIMADO */}
        <Animated.View
          style={{
            width: '100%',
            transform: [
              { scale: buttonScale },
            ],
          }}
        >
          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.9}
            disabled={entering}
            onPress={enterCollection}
          >
            <Text style={styles.buttonText}>
              ENTRAR NA COLEÇÃO
            </Text>

            <Text style={styles.buttonArrow}>
              →
            </Text>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.footer}>
          EVERY CARD HAS A STORY
        </Text>

        <Text style={styles.version}>
          Pokémon TCG Archive · 1.0
        </Text>

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#DCEEFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  // DECORAÇÕES
  circleOne: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#C8E2F8',
    top: -90,
    right: -90,
  },

  circleTwo: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: '#F5DCE8',
    bottom: -65,
    left: -70,
  },

  circleThree: {
    position: 'absolute',
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: '#E9DFF8',
    top: '18%',
    left: '9%',
  },

  content: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 30,
  },

  // LOGO
  logoContainer: {
    marginBottom: 35,
  },

  logoOuter: {
    width: 180,
    height: 180,
    borderRadius: 55,
    backgroundColor: '#F5DCE8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5B5CC',
    transform: [
      { rotate: '-5deg' },
    ],
  },

  logoInner: {
    width: 150,
    height: 150,
    borderRadius: 45,
    backgroundColor: '#F5FAFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#B9D8F2',
  },

  // POKÉBOLA
  pokeball: {
    width: 92,
    height: 92,
    borderRadius: 46,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#456B91',
    position: 'relative',
    backgroundColor: '#FFFFFF',
  },

  pokeballTop: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: '50%',
    backgroundColor: '#E5A9C4',
  },

  pokeballBottom: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: '50%',
    backgroundColor: '#DCEEFF',
  },

  pokeballLine: {
    position: 'absolute',
    top: '46%',
    width: '100%',
    height: 6,
    backgroundColor: '#456B91',
  },

  pokeballCenter: {
    position: 'absolute',
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#F5FAFF',
    borderWidth: 3,
    borderColor: '#456B91',
    alignSelf: 'center',
    top: '35%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  pokeballCenterInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#A995CC',
  },

  // TEXTOS
  smallTitle: {
    color: '#A995CC',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 5,
    marginBottom: 12,
  },

  title: {
    color: '#456B91',
    fontSize: 35,
    fontWeight: '900',
    letterSpacing: 4,
  },

  archiveTitle: {
    color: '#D994B5',
    fontSize: 23,
    fontWeight: 'bold',
    letterSpacing: 5,
    marginTop: 5,
  },

  decorativeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
  },

  line: {
    width: 55,
    height: 1.5,
    backgroundColor: '#A995CC',
  },

  lineDiamond: {
    width: 8,
    height: 8,
    backgroundColor: '#E5A9C4',
    transform: [
      { rotate: '45deg' },
    ],
    marginHorizontal: 12,
  },

  description: {
    color: '#7798B8',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 38,
  },

  // BOTÃO
  button: {
    width: '100%',
    backgroundColor: '#8FB9DF',
    borderRadius: 16,
    paddingVertical: 17,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    elevation: 3,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  buttonArrow: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 12,
  },

  footer: {
    color: '#A995CC',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 3,
    marginTop: 38,
  },

  version: {
    color: '#91AFCB',
    fontSize: 9,
    marginTop: 12,
  },

});
