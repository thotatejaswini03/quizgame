let currentQuestionIndex = 0;
let score = 0;
let questions = [];

const questionElement = document.getElementById("question");
const answerButtonsElement = document.getElementById("answer-buttons");
const nextButton = document.getElementById("next-btn");
const restartButton = document.getElementById("restart-btn");
const scoreContainer = document.getElementById("score-container");
const startButton = document.getElementById("start-btn");
const subjectSelect = document.getElementById("subject-select");

// Map subjects to API categories
const categoryMap = {
    general: 9,
    science: 17,
    history: 23,
    programming: 18
};

startButton.addEventListener("click", async () => {
    await fetchQuestions(subjectSelect.value);
    startQuiz();
});

async function fetchQuestions(subject) {
    const category = categoryMap[subject];
    const url = `https://opentdb.com/api.php?amount=5&category=${category}&type=multiple`;
    const res = await fetch(url);
    const data = await res.json();

    questions = data.results.map(q => {
        let answers = [...q.incorrect_answers.map(a => decodeHTML(a)), decodeHTML(q.correct_answer)];
        answers = answers.sort(() => Math.random() - 0.5);
        return {
            question: decodeHTML(q.question),
            answers: answers.map(a => ({
                text: a,
                correct: a === decodeHTML(q.correct_answer)
            }))
        };
    });
}

function decodeHTML(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    nextButton.classList.add("hide");
    restartButton.classList.add("hide");
    updateScore();
    showQuestion();
}

function showQuestion() {
    resetState();
    let currentQuestion = questions[currentQuestionIndex];
    questionElement.textContent = currentQuestion.question;

    currentQuestion.answers.forEach(answer => {
        const button = document.createElement("button");
        button.innerText = answer.text;
        button.classList.add("btn");
        if (answer.correct) {
            button.dataset.correct = answer.correct;
        }
        button.addEventListener("click", selectAnswer);
        answerButtonsElement.appendChild(button);
    });
}

function resetState() {
    nextButton.classList.add("hide");
    while (answerButtonsElement.firstChild) {
        answerButtonsElement.removeChild(answerButtonsElement.firstChild);
    }
}

function selectAnswer(e) {
    const selectedButton = e.target;
    const correct = selectedButton.dataset.correct === "true";

    if (correct) {
        score++;
        updateScore();
    }

    Array.from(answerButtonsElement.children).forEach(button => {
        setStatusClass(button, button.dataset.correct === "true");
        button.disabled = true;
    });

    nextButton.classList.remove("hide");
}

function setStatusClass(element, correct) {
    element.classList.remove("correct", "wrong");
    if (correct) {
        element.classList.add("correct");
    } else {
        element.classList.add("wrong");
    }
}

nextButton.addEventListener("click", () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        showFinalScore();
    }
});

function updateScore() {
    scoreContainer.textContent = `Score: ${score} / ${questions.length}`;
}

function showFinalScore() {
    questionElement.textContent = "🎉 Quiz Completed!";
    resetState();
    scoreContainer.textContent = `Final Score: ${score} / ${questions.length}`;
    restartButton.classList.remove("hide");
}

restartButton.addEventListener("click", () => {
    startQuiz();
});
