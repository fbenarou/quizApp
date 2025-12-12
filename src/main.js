import "./style.css";
import { Questions } from "./questions.js";

const TIMEOUT = 4000;

const app = document.querySelector("#app");

const startButton = document.querySelector("#start");
startButton.addEventListener("click", () => startQuiz());

function startQuiz(event) {
  let currentQuestion = 0;
  let score = 0;

  clean();
  displayQuestion(currentQuestion);

  function clean() {
    while (app.firstElementChild) {
      app.firstElementChild.remove();
    }
    const progressBar = displayProgressBar(Questions.length, currentQuestion);
    app.appendChild(progressBar);
  }

  function displayProgressBar(max, value) {
    const progressBar = document.createElement("progress");
    progressBar.value = value;
    progressBar.max = max;
    return progressBar;
  }

  function displayQuestion(index) {
    clean();
    const question = Questions[index];

    if (!question) {
      endQuiz();
      return;
    }

    const title = getTitleElement(question.question);
    app.appendChild(title);
    const answers = createAnswers(question.answers);
    app.appendChild(answers);

    const submitButton = getSubmitButton();
    submitButton.addEventListener("click", submitAnswer);
    app.appendChild(submitButton);
  }

  function endQuiz() {
    clean();
    const title = getTitleElement("Quiz finished!");
    app.appendChild(title);
    const scoreElement = getScoreElement(score);
    app.appendChild(scoreElement);
  }

  function getScoreElement(score) {
    const paragraph = document.createElement("p");
    paragraph.innerText = `You scored ${score} out of ${Questions.length}.`;
    return paragraph;
  }

  function submitAnswer(event) {
    const selectedAnswer = document.querySelector(
      'input[name="answer"]:checked'
    );

    disableAllAnswers();

    const value = selectedAnswer?.value;

    const question = Questions[currentQuestion];
    const isCorrect = value === question.correct;
    if (isCorrect) {
      score++;
    }

    showFeedback(isCorrect, question.correct, value);
    displayNextQuestionButton(() => {
      currentQuestion++;
      displayQuestion(currentQuestion);
    });
    const feedbackMessage = getFeedbackMessage(isCorrect, question.correct);
    app.appendChild(feedbackMessage);
  }

  function createAnswers(answers) {
    const answersDiv = document.createElement("div");
    answersDiv.classList.add("answers");
    for (const answer of answers) {
      const label = getAnswerElement(answer);
      answersDiv.appendChild(label);
    }
    return answersDiv;
  }
}

function getTitleElement(question) {
  const title = document.createElement("h3");
  title.innerText = question;
  return title;
}

function formatId(text) {
  return text?.replaceAll(" ", "_").toLowerCase() ?? "";
}

function getAnswerElement(answer) {
  const label = document.createElement("label");
  label.innerText = answer;
  const input = document.createElement("input");
  const id = formatId(answer);
  input.id = id;
  label.htmlFor = id;
  input.type = "radio";
  input.name = "answer";
  input.value = answer;
  label.appendChild(input);

  return label;
}

function getSubmitButton() {
  const submitButton = document.createElement("button");
  submitButton.innerText = "Submit";

  return submitButton;
}

function showFeedback(isCorrect, correctAnswer, selectedAnswer) {
  const correctAnswerId = formatId(correctAnswer);
  const correctAnswerElement = document.querySelector(
    `label[for='${correctAnswerId}']`
  );

  const selectedAnswerId = formatId(selectedAnswer);
  const selectedAnswerElement = document.querySelector(
    `label[for='${selectedAnswerId}']`
  );

  correctAnswerElement?.classList.add("correct");
  selectedAnswerElement?.classList.add(isCorrect ? "correct" : "incorrect");
}

function getFeedbackMessage(isCorrect, correctAnswer) {
  const paragraph = document.createElement("p");
  paragraph.innerText = isCorrect
    ? "Correct!"
    : `Incorrect! The correct answer is ${correctAnswer}.`;
  return paragraph;
}

function displayNextQuestionButton(callback) {
  let remainingTime = TIMEOUT;

  app.querySelector("button").remove();

  const getButtonText = () => {
    return `Next Question (${remainingTime / 1000}s)`;
  };

  const nextQuestionButton = document.createElement("button");
  nextQuestionButton.innerText = getButtonText();

  const interval = setInterval(() => {
    remainingTime -= 1000;
    nextQuestionButton.innerText = getButtonText();
  }, 1000);

  const timeout = setTimeout(() => handleNextQuestion(), TIMEOUT);
  app.appendChild(nextQuestionButton);

  const handleNextQuestion = () => {
    clearInterval(interval);
    clearTimeout(timeout);
    callback?.();
  };

  nextQuestionButton.addEventListener("click", () => {
    handleNextQuestion();
  });
}

function disableAllAnswers() {
  const radioInputs = document.querySelectorAll('input[type="radio"]');
  for (const radioInput of radioInputs) {
    radioInput.disabled = true;
  }
}
