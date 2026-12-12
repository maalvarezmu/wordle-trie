import { Trie } from "./trie.js";
import styles from "../css/style.css";

const COLUMNS = localStorage.getItem("columns") ?? 5; // Word length
const ROWS = 6;
let LEMARIO;
let LEMARIO2;
let COUNT_WORDS;

const state = {
  secretWord: "",
  grid: Array(ROWS)
    .fill()
    .map(() => Array(COLUMNS).fill("")),
  currentRow: 0,
  currentCol: 0,
  letters: {},
  gameFinished: false,
};

// Loads the word list for the chosen length (cached in localStorage) and builds the Trie
async function getInformation() {
  if (localStorage.getItem("lemario") == null || localStorage.getItem("cols") != COLUMNS) {
    const response = await fetch("./data.json");
    const data = await response.json();
    LEMARIO = Array.from(data[COLUMNS]).map((word) => word.toLowerCase());
    COUNT_WORDS = LEMARIO.length;
    localStorage.setItem("lemario", JSON.stringify(LEMARIO));
    localStorage.setItem("count_words", COUNT_WORDS);
    localStorage.setItem("cols", COLUMNS);
  } else {
    LEMARIO = JSON.parse(localStorage.getItem("lemario"));
    COUNT_WORDS = localStorage.getItem("count_words");
  }
  LEMARIO2 = new Trie();
  for (let word of LEMARIO) {
    LEMARIO2.insert(word);
  }
  selectWord();
  countLetters();
  startup();
}

function selectWord() {
  const index = Math.floor(Math.random() * COUNT_WORDS);
  state.secretWord = LEMARIO[index];
}

function countLetters() {
  const word = state.secretWord;
  const LENGTH = word.length;
  state.letters = {};

  for (let i = 0; i < LENGTH; i++) {
    var letter = word[i];
    if (state.letters[letter]) {
      state.letters[letter]++;
    } else {
      state.letters[letter] = 1;
    }
  }
}

function updateGrid() {
  if (state.currentRow >= ROWS) return;
  for (let y = 0; y < COLUMNS; y++) {
    const box = document.getElementById(`box${state.currentRow}${y}`);
    box.textContent = state.grid[state.currentRow][y];
  }
}

function resetGrid() {
  state.grid = Array(ROWS)
    .fill()
    .map(() => Array(COLUMNS).fill(""));
  state.gameFinished = false;
  state.currentRow = 0;
  state.currentCol = 0;
  const boxes = document.getElementsByClassName("box");
  for (let box of boxes) {
    box.textContent = "";
    box.classList.remove("right", "wrong", "empty", "animated");
    box.style.animationDelay = "0ms";
  }
  updateGrid();
  selectWord();
  countLetters();
  registerKeyEvents();
}

function drawBox(container, x, y) {
  const box = document.createElement("div");
  box.className = "box";
  box.id = `box${x}${y}`;
  box.textContent = "";
  container.appendChild(box);
  return box;
}

function drawGrid(container) {
  const grid = document.createElement("div");
  grid.classList.add(`grid-${COLUMNS}`);
  grid.classList.add("grid");
  for (let x = 0; x < ROWS; x++) {
    for (let y = 0; y < COLUMNS; y++) {
      drawBox(grid, x, y);
    }
  }
  container.appendChild(grid);
}

function registerKeyEvents() {
  document.body.onkeydown = (e) => {
    if (state.currentRow >= ROWS || state.gameFinished) return;
    const key = e.key;
    if (key == "Enter" && state.currentCol == COLUMNS) {
      const word = getCurrentWord();
      if (isWordValid(word)) {
        revealWord(word);
        state.currentCol = 0;
        state.currentRow++;
      } else {
        alert("Palabra inválida");
      }
    } else if (key == "Backspace") {
      removeLetter();
    } else if (isletter(key)) {
      addLetter(key);
    }
    updateGrid();
  };
}

function isletter(key) {
  return key.length == 1 && key.match(/[a-zA-Z]/i);
}

function addLetter(letter) {
  if (state.currentCol == COLUMNS) return;
  state.grid[state.currentRow][state.currentCol] = letter.toLowerCase();
  state.currentCol++;
}

function removeLetter() {
  if (state.currentCol == 0) return;
  state.grid[state.currentRow][state.currentCol - 1] = "";
  state.currentCol--;
}

function getCurrentWord() {
  return state.grid[state.currentRow].join("");
}

function isWordValid(word) {
  return LEMARIO2.search(word);
}

// Colors each letter; repeated letters are only marked as many times as they appear
function revealWord(word) {
  const animation_time = 100;
  const row = state.currentRow;
  let tmp = { ...state.letters };
  for (let j = 0; j < COLUMNS; j++) {
    const box = document.getElementById(`box${row}${j}`);
    const letter = box.textContent;
    if (letter == state.secretWord[j]) {
      tmp[letter]--;
    }
  }

  for (let i = 0; i < COLUMNS; i++) {
    const box = document.getElementById(`box${row}${i}`);
    const letter = box.textContent;

    setTimeout(
      () => {
        if (letter == state.secretWord[i]) {
          box.classList.add("right");
        } else if (state.secretWord.includes(letter) && tmp[letter] > 0) {
          box.classList.add("wrong");
          tmp[letter]--;
        } else {
          box.classList.add("empty");
        }
      },
      (i + 1) * animation_time,
    );

    box.classList.add("animated");
    box.style.animationDelay = `${animation_time * i}ms`;
  }

  const isWinner = state.secretWord === word;
  const isGameOver = state.currentRow + 1 >= ROWS;
  state.gameFinished = isWinner || isGameOver;
  setTimeout(
    () => {
      if (isWinner) {
        alert("Ganaste bro");
        localStorage.setItem("wins", parseInt(localStorage.getItem("wins")) + 1);
      } else if (isGameOver) {
        alert(`Tan facil que era adivinar... ${state.secretWord}?`);
        localStorage.setItem("fails", parseInt(localStorage.getItem("fails")) + 1);
      }
      score();
    },
    COLUMNS * animation_time + 100,
  );
}

function startup() {
  const game = document.getElementById("game");
  drawGrid(game);
  registerKeyEvents();
}

function score() {
  if (localStorage.getItem("wins") == null || localStorage.getItem("fails") == null) {
    localStorage.setItem("wins", 0);
    localStorage.setItem("fails", 0);
  }
  document.getElementById("wins").innerHTML = localStorage.getItem("wins");
  document.getElementById("fails").innerHTML = localStorage.getItem("fails");
}

const reload = document.getElementById("reload");
const home = document.getElementById("home");

reload.addEventListener("click", resetGrid);
home.addEventListener("click", () => (window.location.href = "index.html"));

score();
getInformation();
