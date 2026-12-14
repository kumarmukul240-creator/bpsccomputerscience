let questions = [];
let currentQuestion = 0;
let score = 0;
let selectedQuestions = [];
let answered = false;
let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];
let timerInterval = null;
let timeRemaining = 0;

const topics = [
    "Computer Fundamentals", "Digital Logic", "Number System", "Computer Organization",
    "Microprocessor", "C Programming", "C++ Programming", "Data Structure",
    "Algorithms", "Operating System", "Computer Networks", "Internet",
    "DBMS", "SQL", "Software Engineering", "Web Technology",
    "Cyber Security", "Artificial Intelligence", "Machine Learning", "IoT",
    "Cloud Computing", "E-Commerce", "Multimedia"
];

// Initialize on Load
document.addEventListener("DOMContentLoaded", () => {
    fetch("questions.json")
        .then(response => response.json())
        .then(data => {
            questions = data;
            displayTopics();
        })
        .catch(error => {
            console.error(error);
            alert("Unable to load questions.json. Make sure the file is in the same folder.");
        });

    if (localStorage.getItem("darkMode") === "true") {
        document.body.classList.add("dark");
    }
});

// Display topic cards with click listeners
function displayTopics() {
    const container = document.getElementById("topicCards");
    container.innerHTML = "";

    topics.forEach(topic => {
        const count = questions.filter(q => q.topic === topic).length;
        const div = document.createElement("div");
        div.className = "topic";
        div.onclick = () => startPractice(topic);
        div.innerHTML = `
            <h3>${topic}</h3>
            <p>${count} questions</p>
        `;
        container.appendChild(div);
    });
}

// Start Practice Session
function startPractice(filterTopic = null) {
    if (questions.length === 0) {
        alert("Questions are still loading...");
        return;
    }

    clearInterval(timerInterval);
    document.getElementById("timer").innerText = "";

    let pool = filterTopic ? questions.filter(q => q.topic === filterTopic) : [...questions];
    if (pool.length === 0) {
        alert(`No questions available for ${filterTopic}`);
        return;
    }

    selectedQuestions = shuffle(pool);
    currentQuestion = 0;
    score = 0;

    showSection("quizSection");
    loadQuestion();
}

// Start Mock Test with Countdown Timer
function startMockTest() {
    if (questions.length === 0) {
        alert("Questions are still loading...");
        return;
    }

    selectedQuestions = shuffle([...questions]).slice(0, 100);
    currentQuestion = 0;
    score = 0;

    showSection("quizSection");
    loadQuestion();
    startTimer(100 * 60); // 60 seconds per question
}

function startTimer(durationInSeconds) {
    clearInterval(timerInterval);
    timeRemaining = durationInSeconds;

    const timerDisplay = document.getElementById("timer");

    timerInterval = setInterval(() => {
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        
        timerDisplay.innerText = `⏱ ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        if (--timeRemaining < 0) {
            clearInterval(timerInterval);
            alert("⏰ Time is up!");
            finishTest();
        }
    }, 1000);
}

// Load Question Details
function loadQuestion() {
    answered = false;
    const q = selectedQuestions[currentQuestion];

    if (!q) {
        finishTest();
        return;
    }

    document.getElementById("questionNumber").innerText = `Question ${currentQuestion + 1} / ${selectedQuestions.length}`;
    document.getElementById("score").innerText = score;
    document.getElementById("questionTopic").innerText = q.topic;
    document.getElementById("difficulty").innerText = q.difficulty;
    document.getElementById("questionText").innerText = q.question;
    document.getElementById("analysis").classList.add("hidden");

    const optionsContainer = document.getElementById("options");
    optionsContainer.innerHTML = "";

    q.options.forEach((option, index) => {
        const div = document.createElement("div");
        div.className = "option";
        div.innerText = `${String.fromCharCode(65 + index)}. ${option}`;
        div.onclick = () => selectAnswer(index);
        optionsContainer.appendChild(div);
    });

    const percentage = ((currentQuestion) / selectedQuestions.length) * 100;
    document.getElementById("progress").style.width = percentage + "%";
}

// Handle Option Selection
function selectAnswer(index) {
    if (answered) return;
    answered = true;

    const q = selectedQuestions[currentQuestion];
    const options = document.querySelectorAll(".option");

    options.forEach((option, i) => {
        if (i === q.answer) {
            option.classList.add("correct");
        }
        if (i === index && index !== q.answer) {
            option.classList.add("wrong");
        }
    });

    if (index === q.answer) {
        score++;
    }

    document.getElementById("score").innerText = score;

    const analysis = document.getElementById("analysis");
    analysis.innerHTML = `
        <strong>✅ Correct Answer:</strong> ${q.options[q.answer]}<br><br>
        <strong>💡 Analysis:</strong> ${q.analysis}
    `;
    analysis.classList.remove("hidden");
}

function nextQuestion() {
    if (currentQuestion < selectedQuestions.length - 1) {
        currentQuestion++;
        loadQuestion();
    } else {
        finishTest();
    }
}

function previousQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        loadQuestion();
    }
}

// Bookmark Logic
function bookmarkQuestion() {
    const q = selectedQuestions[currentQuestion];
    const exists = bookmarks.some(item => item.id === q.id);

    if (!exists) {
        bookmarks.push(q);
        localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
        alert("⭐ Question bookmarked!");
    } else {
        alert("Already bookmarked.");
    }
}

function showBookmarks() {
    clearInterval(timerInterval);
    showSection("bookmarkSection");

    const container = document.getElementById("bookmarkList");
    container.innerHTML = "";

    if (bookmarks.length === 0) {
        container.innerHTML = "<p>No bookmarked questions.</p>";
        return;
    }

    bookmarks.forEach((q, index) => {
        const div = document.createElement("div");
        div.className = "bookmarkItem";
        div.innerHTML = `
            <h3>Q${index + 1}. ${q.question}</h3>
            <p><strong>Answer:</strong> ${q.options[q.answer]}</p>
            <p><strong>Analysis:</strong> ${q.analysis}</p>
        `;
        container.appendChild(div);
    });
}

function finishTest() {
    clearInterval(timerInterval);
    showSection("resultSection");

    const total = selectedQuestions.length;
    const percentage = total === 0 ? 0 : ((score / total) * 100).toFixed(2);

    document.getElementById("finalScore").innerText = `${score} / ${total} (${percentage}%)`;

    let message = "";
    if (percentage >= 80) message = "🏆 Excellent! Your preparation is very strong.";
    else if (percentage >= 60) message = "👍 Good performance. Continue practicing.";
    else if (percentage >= 40) message = "📚 Keep practicing and revise weak topics.";
    else message = "💪 Don't worry. Start topic-wise preparation.";

    document.getElementById("resultMessage").innerText = message;
}

function showHome() {
    clearInterval(timerInterval);
    showSection("homeSection");
}

function showSection(id) {
    document.querySelectorAll(".section").forEach(section => section.classList.add("hidden"));
    document.getElementById(id).classList.remove("hidden");
}

function shuffle(array) {
    let arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Dark Mode Toggle Switch
document.getElementById("darkBtn").addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("darkMode", isDark);
});