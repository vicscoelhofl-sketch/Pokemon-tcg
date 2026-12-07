
import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Animated,
} from 'react-native';

import { addCoins } from '../services/storage';
import { recordArcadeProgress } from '../services/achievementService';

// ARTES PROMOCIONAIS
const bannerImages = [
  require('../../assets/paisagem1.webp'),
  require('../../assets/paisagem2.webp'),
  require('../../assets/paisagem3.webp'),
  require('../../assets/paisagem4.webp'),
  require('../../assets/paisagem5.webp'),
];

// BANCO DE PERGUNTAS
const questionBank = [
  {
    question: 'Qual é o tipo do Pikachu?',
    options: ['Fogo', 'Elétrico', 'Água', 'Planta'],
    answer: 'Elétrico',
  },
  {
    question: 'Em qual Pokémon o Charmander evolui primeiro?',
    options: ['Charizard', 'Charmeleon', 'Squirtle', 'Dragonite'],
    answer: 'Charmeleon',
  },
  {
    question: 'Qual destes Pokémon é do tipo Água?',
    options: ['Bulbasaur', 'Psyduck', 'Vulpix', 'Geodude'],
    answer: 'Psyduck',
  },
  {
    question: 'Qual é o Pokémon número 001 da Pokédex?',
    options: ['Pikachu', 'Charmander', 'Bulbasaur', 'Squirtle'],
    answer: 'Bulbasaur',
  },
  {
    question: 'Qual destes é uma evolução do Eevee?',
    options: ['Pichu', 'Vaporeon', 'Pikachu', 'Raichu'],
    answer: 'Vaporeon',
  },
  {
    question: 'Qual destes Pokémon é do tipo Fantasma?',
    options: ['Gengar', 'Machop', 'Pidgey', 'Ponyta'],
    answer: 'Gengar',
  },
  {
    question: 'Qual é o Pokémon conhecido como Pokémon Semente?',
    options: ['Bulbasaur', 'Pikachu', 'Meowth', 'Eevee'],
    answer: 'Bulbasaur',
  },
  {
    question: 'Qual Pokémon é conhecido por dormir bastante?',
    options: ['Snorlax', 'Mewtwo', 'Abra', 'Ponyta'],
    answer: 'Snorlax',
  },
  {
    question: 'Qual é a evolução de Pichu?',
    options: ['Raichu', 'Pikachu', 'Plusle', 'Togepi'],
    answer: 'Pikachu',
  },
  {
    question: 'Qual destes Pokémon é do tipo Planta?',
    options: ['Squirtle', 'Oddish', 'Growlithe', 'Psyduck'],
    answer: 'Oddish',
  },
  {
    question: 'Qual Pokémon é conhecido por copiar a aparência de outros?',
    options: ['Ditto', 'Jigglypuff', 'Lapras', 'Onix'],
    answer: 'Ditto',
  },
  {
    question: 'Qual é a evolução de Magikarp?',
    options: ['Gyarados', 'Dragonite', 'Milotic', 'Lapras'],
    answer: 'Gyarados',
  },
  {
    question: 'Qual destes Pokémon é do tipo Fogo?',
    options: ['Piplup', 'Vulpix', 'Chikorita', 'Psyduck'],
    answer: 'Vulpix',
  },
  {
    question: 'Qual Pokémon é conhecido por cantar?',
    options: ['Jigglypuff', 'Geodude', 'Scyther', 'Onix'],
    answer: 'Jigglypuff',
  },
  {
    question: 'Qual é a evolução de Squirtle?',
    options: ['Wartortle', 'Blastoise', 'Psyduck', 'Totodile'],
    answer: 'Wartortle',
  },
  {
    question: 'Qual destes Pokémon é do tipo Psíquico?',
    options: ['Abra', 'Ekans', 'Krabby', 'Growlithe'],
    answer: 'Abra',
  },
  {
    question: 'Qual Pokémon tem uma cauda em formato de chama?',
    options: ['Charmander', 'Squirtle', 'Bulbasaur', 'Psyduck'],
    answer: 'Charmander',
  },
  {
    question: 'Qual é a evolução final de Treecko?',
    options: ['Grovyle', 'Sceptile', 'Torchic', 'Mudkip'],
    answer: 'Sceptile',
  },
  {
    question: 'Qual destes Pokémon é do tipo Elétrico?',
    options: ['Magnemite', 'Sandshrew', 'Bellsprout', 'Slowpoke'],
    answer: 'Magnemite',
  },
  {
    question: 'Qual Pokémon é conhecido por carregar uma concha nas costas?',
    options: ['Squirtle', 'Pikachu', 'Meowth', 'Eevee'],
    answer: 'Squirtle',
  },
];

// EMBARALHA UMA LISTA
function shuffleArray(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
}

// SORTEIA 6 PERGUNTAS DIFERENTES
function createRandomQuestions() {
  return shuffleArray(questionBank).slice(0, 6);
}

// CRIA 6 BANNERS USANDO AS 5 ARTES
function createRandomBanners() {
  const shuffled = shuffleArray(bannerImages);

  const repeatedImage = shuffled[
    Math.floor(Math.random() * shuffled.length)
  ];

  shuffled.push(repeatedImage);

  return shuffleArray(shuffled);
}

// CORES DOS CONFETES
const confettiColors = [
  '#D994B5',
  '#E6B95C',
  '#A9CDAF',
  '#A995CC',
  '#E5A9C4',
  '#83BDEB',
  '#B9D8F2',
];

// CONFETE INDIVIDUAL
function ConfettiPiece({ index }) {
  const fallAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const delay = Math.random() * 900;
    const duration = 2200 + Math.random() * 1200;

    Animated.parallel([
      Animated.timing(fallAnim, {
        toValue: 1,
        duration,
        delay,
        useNativeDriver: true,
      }),

      Animated.timing(rotateAnim, {
        toValue: 1,
        duration,
        delay,
        useNativeDriver: true,
      }),

      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: duration - 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const translateY = fallAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-30, 350],
  });

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${360 + Math.random() * 360}deg`],
  });

  const width = 7 + (index % 4) * 2;
  const height = 10 + (index % 3) * 3;

  return (
    <Animated.View
      style={[
        styles.confettiPiece,
        {
          left: `${(index * 41) % 96}%`,
          width,
          height,
          backgroundColor:
            confettiColors[index % confettiColors.length],
          opacity: opacityAnim,
          transform: [
            { translateY },
            { rotate },
          ],
        },
      ]}
    />
  );
}

// CHUVA DE CONFETES
function ConfettiEffect() {
  return (
    <View
      pointerEvents="none"
      style={styles.confettiContainer}
    >
      {Array.from({ length: 24 }, (_, index) => (
        <ConfettiPiece key={index} index={index} />
      ))}
    </View>
  );
}

export default function PokemonQuizScreen({ navigation }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [finished, setFinished] = useState(false);
  const [reward, setReward] = useState(0);
  const [rewardClaimed, setRewardClaimed] = useState(false);

  const [quizQuestions, setQuizQuestions] = useState(
    () => createRandomQuestions()
  );

  const [banners, setBanners] = useState(
    () => createRandomBanners()
  );

  // ANIMAÇÃO DE FADE
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    return () => {
      fadeAnim.stopAnimation();
    };
  }, [questionIndex, fadeAnim]);

  const currentQuestion = quizQuestions[questionIndex];

  function selectAnswer(option) {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(option);

    if (option === currentQuestion.answer) {
      setCorrectAnswers(previous => previous + 1);
    }
  }

  async function nextQuestion() {
    if (questionIndex + 1 < quizQuestions.length) {
      setQuestionIndex(previous => previous + 1);
      setSelectedAnswer(null);
    } else {
      const coins = correctAnswers * 15;

      setReward(coins);
      setFinished(true);

      if (!rewardClaimed) {
        setRewardClaimed(true);

        await addCoins(coins);

        recordArcadeProgress('quiz', {
          correctAnswers: correctAnswers,
        }).catch((error) => {
          console.log('Erro ao registrar conquista do Quiz:', error);
        });
      }
    }
  }

  function restartQuiz() {
    setQuestionIndex(0);
    setCorrectAnswers(0);
    setSelectedAnswer(null);
    setFinished(false);
    setReward(0);
    setRewardClaimed(false);
    setBanners(createRandomBanners());
    setQuizQuestions(createRandomQuestions());
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.miniTitle}>
        ✦ POKÉMON TCG ARCHIVE ✦
      </Text>

      {!finished ? (
        <>
          <Text style={styles.title}>
            Quiz Pokémon
          </Text>

          <Text style={styles.progress}>
            Pergunta {questionIndex + 1} de {quizQuestions.length}
          </Text>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${((questionIndex + 1) / quizQuestions.length) * 100}%`,
                },
              ]}
            />
          </View>

          {/* BANNER COM ARTE PROMOCIONAL E FADE */}
          <Animated.View
            style={[
              styles.bannerAnimated,
              { opacity: fadeAnim },
            ]}
          >
            <ImageBackground
              source={banners[questionIndex]}
              style={styles.banner}
              imageStyle={styles.bannerImage}
              resizeMode="cover"
            >
              <View style={styles.bannerOverlay}>
                <Text style={styles.bannerLabel}>
                  ✦ POKÉMON WORLD ✦
                </Text>
              </View>
            </ImageBackground>
          </Animated.View>

          <View style={styles.questionCard}>
            <Text style={styles.questionLabel}>
              DESAFIO POKÉMON
            </Text>

            <Text style={styles.question}>
              {currentQuestion.question}
            </Text>
          </View>

          {currentQuestion.options.map((option, index) => {
            const isCorrect = option === currentQuestion.answer;
            const isSelected = option === selectedAnswer;

            let optionStyle = styles.option;

            if (selectedAnswer !== null && isCorrect) {
              optionStyle = [
                styles.option,
                styles.correctOption,
              ];
            } else if (isSelected && !isCorrect) {
              optionStyle = [
                styles.option,
                styles.wrongOption,
              ];
            }

            return (
              <TouchableOpacity
                key={index}
                style={optionStyle}
                onPress={() => selectAnswer(option)}
                disabled={selectedAnswer !== null}
                activeOpacity={0.8}
              >
                <View style={styles.optionLetterCircle}>
                  <Text style={styles.optionLetter}>
                    {String.fromCharCode(65 + index)}
                  </Text>
                </View>

                <Text style={styles.optionText}>
                  {option}
                </Text>

                {selectedAnswer !== null && isCorrect && (
                  <View style={styles.answerMarkCircle}>
                    <Text style={styles.answerMark}>✓</Text>
                  </View>
                )}

                {isSelected && !isCorrect && (
                  <View style={styles.answerMarkCircle}>
                    <Text style={styles.answerMark}>×</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          {selectedAnswer !== null && (
            <View style={styles.feedback}>
              <Text
                style={[
                  styles.feedbackText,
                  selectedAnswer === currentQuestion.answer
                    ? styles.correctFeedback
                    : styles.wrongFeedback,
                ]}
              >
                {selectedAnswer === currentQuestion.answer
                  ? 'Resposta correta!'
                  : `Quase! A resposta era ${currentQuestion.answer}.`}
              </Text>

              <TouchableOpacity
                style={styles.nextButton}
                onPress={nextQuestion}
                activeOpacity={0.85}
              >
                <Text style={styles.nextButtonText}>
                  {questionIndex + 1 === quizQuestions.length
                    ? 'Ver resultado'
                    : 'Próxima pergunta →'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      ) : (
        <View style={styles.resultCard}>
          <ConfettiEffect />

          <View style={styles.resultDecoration}>
            <Text style={styles.trophy}>🏆</Text>
          </View>

          <Text style={styles.resultTitle}>
            Quiz concluído!
          </Text>

          <Text style={styles.resultSubtitle}>
            Sua jornada de conhecimentos Pokémon
          </Text>

          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>
              SUA PONTUAÇÃO
            </Text>

            <Text style={styles.resultScore}>
              {correctAnswers} / {quizQuestions.length}
            </Text>

            <Text style={styles.resultDescription}>
              respostas corretas
            </Text>

            <View style={styles.scoreDecorativeLine} />

            <Text style={styles.scoreMessage}>
              {correctAnswers === 6
                ? 'Você é um verdadeiro especialista Pokémon!'
                : correctAnswers >= 4
                ? 'Muito bem! Você conhece bastante Pokémon!'
                : 'Continue praticando e descubra mais Pokémon!'}
            </Text>
          </View>

          <View style={styles.rewardCard}>
            <Text style={styles.rewardLabel}>
              RECOMPENSA DA PARTIDA
            </Text>

            <Text style={styles.rewardText}>
              +{reward}
            </Text>

            <Text style={styles.rewardDescription}>
              PokéCoins adicionadas à sua coleção
            </Text>
          </View>

          {correctAnswers === 6 && (
            <Text style={styles.perfectText}>
              ✦ PARTIDA PERFEITA ✦
            </Text>
          )}

          <TouchableOpacity
            style={styles.nextButton}
            onPress={restartQuiz}
            activeOpacity={0.85}
          >
            <Text style={styles.nextButtonText}>
              Jogar novamente ↻
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>
              Voltar para a Arcade
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DCEEFF',
  },

  content: {
    padding: 22,
    paddingBottom: 40,
  },

  miniTitle: {
    color: '#7798B8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 12,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#456B91',
    textAlign: 'center',
    marginBottom: 18,
  },

  progress: {
    color: '#547FA8',
    fontWeight: 'bold',
    marginBottom: 8,
  },

  progressBar: {
    height: 9,
    backgroundColor: '#B9D8F2',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 20,
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#D994B5',
    borderRadius: 10,
  },

  bannerAnimated: {
    width: '100%',
    marginBottom: 18,
  },

  banner: {
    width: '100%',
    height: 205,
    borderRadius: 22,
    overflow: 'hidden',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#F5FAFF',
  },

  bannerImage: {
    borderRadius: 19,
    resizeMode: 'cover',
  },

  bannerOverlay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(40, 65, 90, 0.16)',
  },

  bannerLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    textShadowColor: '#456B91',
    textShadowRadius: 5,
    textShadowOffset: { width: 1, height: 1 },
  },

  questionCard: {
    backgroundColor: '#F5FAFF',
    padding: 25,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    elevation: 3,
  },

  questionLabel: {
    color: '#A995CC',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 12,
  },

  question: {
    color: '#456B91',
    fontSize: 21,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  // ALTERNATIVAS
  option: {
    backgroundColor: '#F5FAFF',
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },

  optionLetterCircle: {
    width: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: '#E1EDF8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  optionLetter: {
    color: '#547FA8',
    fontSize: 15,
    fontWeight: 'bold',
  },

  optionText: {
    color: '#456B91',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'left',
    flex: 1,
  },

  answerMarkCircle: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  answerMark: {
    color: '#547FA8',
    fontSize: 19,
    fontWeight: 'bold',
  },

  correctOption: {
    backgroundColor: '#EAF5EC',
    borderColor: '#A9CDAF',
  },

  wrongOption: {
    backgroundColor: '#FFF1F5',
    borderColor: '#E5A9C4',
  },

  feedback: {
    marginTop: 12,
    alignItems: 'center',
  },

  feedbackText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },

  correctFeedback: {
    color: '#6C9B75',
  },

  wrongFeedback: {
    color: '#C47F9D',
  },

 
nextButton: {
  backgroundColor: '#D994B5',
  paddingVertical: 19,
  paddingHorizontal: 18,
  borderRadius: 18,
  width: '100%',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 12,
  borderWidth: 1.5,
  borderColor: '#E5B5CC',
  elevation: 3,
},


 
nextButtonText: {
  color: '#FFFFFF',
  fontWeight: 'bold',
  fontSize: 16,
  letterSpacing: 0.3,
},


  // TELA DE RESULTADO
  resultCard: {
    backgroundColor: '#F5FAFF',
    padding: 25,
    borderRadius: 22,
    alignItems: 'center',
    marginTop: 35,
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
    elevation: 3,
    position: 'relative',
    overflow: 'visible',
  },

  confettiContainer: {
    position: 'absolute',
    top: -25,
    left: 0,
    right: 0,
    height: 350,
    overflow: 'visible',
    zIndex: 1,
  },

  confettiPiece: {
    position: 'absolute',
    top: 0,
    borderRadius: 3,
  },

  resultDecoration: {
    width: 100,
    height: 100,
    borderRadius: 35,
    backgroundColor: '#F5DCE8',
    borderWidth: 2,
    borderColor: '#E5B5CC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  trophy: {
    fontSize: 55,
  },

  resultTitle: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#456B91',
    textAlign: 'center',
  },

  resultSubtitle: {
    color: '#7798B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 22,
  },

  scoreCard: {
    width: '100%',
    backgroundColor: '#EAF5FF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#B9D8F2',
  },

  scoreLabel: {
    color: '#7798B8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  resultScore: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#A995CC',
    marginTop: 8,
  },

  resultDescription: {
    color: '#7798B8',
    fontSize: 14,
  },

  scoreDecorativeLine: {
    width: '65%',
    height: 1,
    backgroundColor: '#B9D8F2',
    marginVertical: 15,
  },

  scoreMessage: {
    color: '#547FA8',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 21,
  },

  rewardCard: {
    width: '100%',
    backgroundColor: '#FDF2F7',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E5B5CC',
    padding: 18,
    alignItems: 'center',
    marginTop: 15,
  },

  rewardLabel: {
    color: '#B77F9A',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  rewardText: {
    color: '#D994B5',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 7,
  },

  rewardDescription: {
    color: '#B77F9A',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },

  perfectText: {
    color: '#A995CC',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 18,
    letterSpacing: 1.5,
  },

  backButton: {
    padding: 15,
    marginTop: 8,
  },

  backButtonText: {
    color: '#7798B8',
    fontWeight: 'bold',
  },
});
