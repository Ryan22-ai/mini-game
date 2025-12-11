// Elementos do DOM
const startScreen = document.getElementById('start-screen');
const levelScreen = document.getElementById('level-screen');
const gameScreen = document.getElementById('game-screen');
const endScreen = document.getElementById('end-screen');
const startBtn = document.getElementById('start-btn');
const confirmLevelBtn = document.getElementById('confirm-level-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');
const playerNameInput = document.getElementById('player-name');
const currentPlayerDisplay = document.getElementById('current-player');
const finalPlayerName = document.getElementById('final-player-name');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const feedback = document.getElementById('feedback');
const timerDisplay = document.getElementById('timer');
const currentPointsDisplay = document.getElementById('current-points');
const finalScoreDisplay = document.getElementById('final-score');
const correctAnswersDisplay = document.getElementById('correct-answers');
const accuracyRateDisplay = document.getElementById('accuracy-rate');
const levelPlayedDisplay = document.getElementById('level-played');
const currentQuestionDisplay = document.getElementById('current-question');
const totalQuestionsDisplay = document.getElementById('total-questions');
const totalQuestionsFinalDisplay = document.getElementById('total-questions-final');
const progressBar = document.getElementById('progress-bar');
const qrcodeToggleBtn = document.getElementById('qrcode-toggle-btn');
const qrcodeContainer = document.getElementById('qrcode-container');
const qrcodeElement = document.getElementById('qrcode');

// Variáveis do jogo
let playerName = '';
let selectedLevel = '';
let currentQuestionIndex = 0;
let score = 0;
let correctAnswers = 0;
let totalQuestions = 10;
let timer;
let timeLeft = 5 * 60; // 5 minutos em segundos
let questions = [];
let selectedOption = null;
let gameActive = false;
let qrcodeVisible = false;

// Sons (criados com Web Audio API)
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound(frequency, type, duration = 0.5) {
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

function playCorrectSound() {
    playSound(523.25, 'sine', 0.5); // Dó
    playSound(659.25, 'sine', 0.7); // Mi
    playSound(783.99, 'sine', 0.9); // Sol
}

function playIncorrectSound() {
    playSound(220, 'sawtooth', 0.3); // Lá baixo
    playSound(196, 'sawtooth', 0.5); // Sol baixo
}
// Perguntas por nível (agora com 10 perguntas cada)
const questionsByLevel = {
    facil: [
        {
            question: "Qual é a capital do Brasil?",
            options: ["Rio de Janeiro", "Brasília", "São Paulo", "Salvador"],
            correct: 1
        },
        {
            question: "Quantos planetas existem no nosso sistema solar?",
            options: ["7", "8", "9", "10"],
            correct: 1
        },
        {
            question: "Qual é o maior animal terrestre?",
            options: ["Elefante Africano", "Girafa", "Baleia Azul", "Urso Pardo"],
            correct: 0
        },
        {
            question: "Em que ano o homem pisou na Lua pela primeira vez?",
            options: ["1965", "1969", "1972", "1959"],
            correct: 1
        },
        {
            question: "Qual é o símbolo químico da água?",
            options: ["H2O", "O2", "CO2", "NaCl"],
            correct: 0
        },
        {
            question: "Qual é a cor do céu em um dia claro?",
            options: ["Verde", "Azul", "Vermelho", "Amarelo"],
            correct: 1
        },
        {
            question: "Quantos lados tem um triângulo?",
            options: ["2", "3", "4", "5"],
            correct: 1
        },
        {
            question: "Qual é o maior mamífero do mundo?",
            options: ["Elefante", "Girafa", "Baleia Azul", "Tubarão Branco"],
            correct: 2
        },
        {
            question: "Qual destes é um tipo de fruta?",
            options: ["Cenoura", "Batata", "Maçã", "Alface"],
            correct: 2
        },
        {
            question: "Quantos dias tem uma semana?",
            options: ["5", "6", "7", "8"],
            correct: 2
        }
    ],
    medio: [
        {
            question: "Qual filósofo grego foi mestre de Alexandre, o Grande?",
            options: ["Sócrates", "Platão", "Aristóteles", "Pitágoras"],
            correct: 2
        },
        {
            question: "Qual país é o maior produtor de café do mundo?",
            options: ["Colômbia", "Vietnã", "Brasil", "Etiópia"],
            correct: 2
        },
        {
            question: "Qual é o elemento mais abundante na crosta terrestre?",
            options: ["Oxigênio", "Silício", "Alumínio", "Ferro"],
            correct: 0
        },
        {
            question: "Quem pintou 'Guernica'?",
            options: ["Pablo Picasso", "Salvador Dalí", "Vincent van Gogh", "Leonardo da Vinci"],
            correct: 0
        },
        {
            question: "Qual é o menor país do mundo?",
            options: ["Mônaco", "Vaticano", "San Marino", "Malta"],
            correct: 1
        },
        {
            question: "Qual é o maior oceano do planeta?",
            options: ["Atlântico", "Índico", "Pacífico", "Ártico"],
            correct: 2
        },
        {
            question: "Quem escreveu 'Dom Quixote'?",
            options: ["Miguel de Cervantes", "William Shakespeare", "Friedrich Nietzsche", "Machado de Assis"],
            correct: 0
        },
        {
            question: "Qual é a capital da Austrália?",
            options: ["Sydney", "Melbourne", "Canberra", "Perth"],
            correct: 2
        },
        {
            question: "Quantos ossos tem o corpo humano adulto?",
            options: ["156", "196", "206", "256"],
            correct: 2
        },
        {
            question: "Qual elemento químico tem o símbolo 'Au'?",
            options: ["Prata", "Alumínio", "Ouro", "Argônio"],
            correct: 2
        }
    ],
    dificil: [
        {
            question: "Qual cientista propôs a teoria da relatividade?",
            options: ["Isaac Newton", "Albert Einstein", "Stephen Hawking", "Niels Bohr"],
            correct: 1
        },
        {
            question: "Qual é o número atômico do elemento Ouro?",
            options: ["78", "79", "80", "81"],
            correct: 1
        },
        {
            question: "Em que ano foi assinada a Declaração de Independência dos Estados Unidos?",
            options: ["1776", "1789", "1765", "1792"],
            correct: 0
        },
        {
            question: "Qual é a obra mais famosa de Machado de Assis?",
            options: ["Dom Casmurro", "Memórias Póstumas de Brás Cubas", "O Alienista", "Quincas Borba"],
            correct: 0
        },
        {
            question: "Qual é a montanha mais alta do mundo?",
            options: ["K2", "Monte Everest", "Monte Kilimanjaro", "Monte McKinley"],
            correct: 1
        },
        {
            question: "Quantas notas musicais existem na escala cromática ocidental?",
            options: ["7", "12", "16", "24"],
            correct: 1
        },
        {
            question: "Quem foi o primeiro homem a viajar para o espaço?",
            options: ["Neil Armstrong", "Yuri Gagarin", "John Glenn", "Alan Shepard"],
            correct: 1
        },
        {
            question: "Qual é o maior deserto do mundo?",
            options: ["Deserto do Saara", "Deserto da Arábia", "Deserto de Gobi", "Antártida"],
            correct: 3
        },
        {
            question: "Quem descobriu a penicilina?",
            options: ["Alexander Fleming", "Marie Curie", "Louis Pasteur", "Robert Koch"],
            correct: 0
        },
        {
            question: "Qual é o maior órgão do corpo humano?",
            options: ["Coração", "Fígado", "Pele", "Intestino Grosso"],
            correct: 2
        }
    ]
};

// Função para iniciar o timer
function startTimer() {
    clearInterval(timer); // Limpa qualquer timer anterior
    gameActive = true;
    timeLeft = 5 * 60; // 5 minutos

    const updateTimer = () => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        // Alerta de tempo (últimos 30 segundos)
        if (timeLeft <= 30) {
            timerDisplay.classList.add('warning');
        } else {
            timerDisplay.classList.remove('warning');
        }

        if (timeLeft <= 0) {
            clearInterval(timer);
            gameActive = false;
            showEndScreen(true); // Fim de jogo por tempo
        } else {
            timeLeft--;
        }
    };

    updateTimer(); // Chama imediatamente para evitar um atraso de 1 segundo
    timer = setInterval(updateTimer, 1000);
}

// Função para exibir a tela de seleção de nível
function showLevelScreen() {
    startScreen.classList.add('hidden');
    levelScreen.classList.remove('hidden');
    gameScreen.classList.add('hidden');
    endScreen.classList.add('hidden');

    document.querySelectorAll('.level-btn').forEach(btn => {
        btn.classList.remove('selected');
        btn.addEventListener('click', selectLevel);
    });

    selectedLevel = ''; // Limpa a seleção
    confirmLevelBtn.disabled = true;
    confirmLevelBtn.style.opacity = 0.6;
}

// Função para selecionar o nível
function selectLevel(event) {
    document.querySelectorAll('.level-btn').forEach(btn => btn.classList.remove('selected'));
    event.currentTarget.classList.add('selected');
    selectedLevel = event.currentTarget.getAttribute('data-level');
    confirmLevelBtn.disabled = false;
    confirmLevelBtn.style.opacity = 1;
}

// Função para confirmar o nível e ir para o jogo
function confirmLevel() {
    if (!selectedLevel) return;

    questions = questionsByLevel[selectedLevel];
    totalQuestions = questions.length;
    currentQuestionIndex = 0;
    score = 0;
    correctAnswers = 0;

    totalQuestionsDisplay.textContent = totalQuestions;
    totalQuestionsFinalDisplay.textContent = totalQuestions;

    levelScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');

    startTimer();
    showQuestion();
}

// Função principal de início (da tela inicial)
function startGame() {
    playerName = playerNameInput.value.trim() || 'Jogador(a)';
    currentPlayerDisplay.textContent = playerName;
    finalPlayerName.textContent = playerName;

    showLevelScreen();
}

// Função para mostrar a pergunta atual
function showQuestion() {
    if (currentQuestionIndex >= totalQuestions) {
        showEndScreen(false);
        return;
    }

    const currentQ = questions[currentQuestionIndex];
    questionText.textContent = `${currentQuestionIndex + 1}. ${currentQ.question}`;
    optionsContainer.innerHTML = '';
    feedback.textContent = '';
    nextBtn.classList.add('hidden');
    selectedOption = null;

    // Atualiza o contador e a barra de progresso
    currentQuestionDisplay.textContent = currentQuestionIndex + 1;
    const progressPercentage = (currentQuestionIndex / totalQuestions) * 100;
    progressBar.style.width = `${progressPercentage}%`;

    // Cria os botões de opção
    currentQ.options.forEach((option, index) => {
        const optionBtn = document.createElement('button');
        optionBtn.classList.add('option-btn');
        optionBtn.textContent = option;
        optionBtn.setAttribute('data-index', index);
        optionBtn.addEventListener('click', checkAnswer);
        optionsContainer.appendChild(optionBtn);
    });
}

// Função para verificar a resposta
function checkAnswer(event) {
    if (selectedOption !== null) return; // Impede cliques múltiplos

    selectedOption = parseInt(event.currentTarget.getAttribute('data-index'));
    const correctIndex = questions[currentQuestionIndex].correct;
    const isCorrect = selectedOption === correctIndex;

    const optionButtons = optionsContainer.querySelectorAll('.option-btn');

    // Destaca a opção selecionada
    event.currentTarget.classList.add('selected');

    // Desativa todos os botões e aplica feedback visual
    optionButtons.forEach((btn, index) => {
        btn.removeEventListener('click', checkAnswer);
        if (index === correctIndex) {
            btn.classList.add('correct');
        } else if (index === selectedOption) {
            btn.classList.add('incorrect');
        }
    });

    // Atualiza pontuação e feedback
    if (isCorrect) {
        score += 10;
        correctAnswers++;
        feedback.textContent = '✅ Resposta Correta! +10 Pontos';
        feedback.classList.remove('incorrect-feedback');
        feedback.classList.add('correct-feedback');
        playCorrectSound();
    } else {
        feedback.textContent = `❌ Resposta Incorreta. A correta era: ${questions[currentQuestionIndex].options[correctIndex]}`;
        feedback.classList.remove('correct-feedback');
        feedback.classList.add('incorrect-feedback');
        playIncorrectSound();
    }

    currentPointsDisplay.textContent = score;
    nextBtn.classList.remove('hidden');
}

// Função para ir para a próxima pergunta
function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < totalQuestions) {
        showQuestion();
    } else {
        showEndScreen(false);
    }
}

// Função para exibir a tela final
function showEndScreen(timeExpired) {
    clearInterval(timer); // Para o timer
    gameActive = false;

    // Atualiza a barra de progresso para 100%
    progressBar.style.width = '100%';

    gameScreen.classList.add('hidden');
    endScreen.classList.remove('hidden');

    finalScoreDisplay.textContent = score;
    correctAnswersDisplay.textContent = correctAnswers;
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    accuracyRateDisplay.textContent = `${accuracy.toFixed(0)}%`;
    
    let levelName;
    switch(selectedLevel) {
        case 'facil': levelName = 'Fácil'; break;
        case 'medio': levelName = 'Médio'; break;
        case 'dificil': levelName = 'Difícil'; break;
        default: levelName = 'Desconhecido';
    }
    levelPlayedDisplay.textContent = levelName;

    if (timeExpired) {
        finalPlayerName.textContent = playerName;
        alert(`O tempo acabou! Sua pontuação final é ${score}.`);
    }

    // Oculta a barra de progresso após a conclusão
    progressBar.parentElement.style.display = 'none';
}

// Função para reiniciar o jogo
function restartGame() {
    currentQuestionIndex = 0;
    score = 0;
    correctAnswers = 0;
    timeLeft = 5 * 60;
    selectedLevel = '';

    // Reexibe a barra de progresso
    progressBar.parentElement.style.display = 'block';
    
    // Volta para a tela inicial
    endScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    playerNameInput.value = playerName; // Mantém o nome preenchido
    timerDisplay.classList.remove('warning');
    timerDisplay.textContent = '05:00';
    currentPointsDisplay.textContent = '0';
}

// Inicialização
function init() {
    // Configurar eventos
    startBtn.addEventListener('click', startGame);
    confirmLevelBtn.addEventListener('click', confirmLevel);
    nextBtn.addEventListener('click', nextQuestion);
    restartBtn.addEventListener('click', restartGame);
    qrcodeToggleBtn.addEventListener('click', toggleQRCode);

    // Inicializa a visibilidade e o QR Code
    generateQRCode();
    
    // Garante que apenas a tela inicial esteja visível no início
    levelScreen.classList.add('hidden');
    gameScreen.classList.add('hidden');
    endScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
}

// Inicia o programa
init();