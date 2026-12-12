# Wordle Trie: a word game with its own validation engine

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat)

> A Spanish Wordle with words of 4 to 8 letters, where every guess is validated against a dictionary of 33,974 words using a Trie written from scratch.

## The idea

A data structures course is more convincing when the structure does real work. Here the Trie is not an isolated exercise: it decides, on every Enter, whether what the player typed is a word.

| At a glance | |
|---|---|
| **Type** | Team project, Data Structures course, Universidad Nacional de Colombia |
| **Dependencies** | None at runtime; Vite for development |
| **Dictionary** | 33,974 words grouped by length |
| **Language** | Spanish |

## Preview

![A winning game in five attempts](./public/preview.png)

## How to play

1. Choose a word length from 4 to 8.
2. Guess the hidden word in six attempts.
3. Read the colors after each guess:

| Color | Meaning |
|---|---|
| 🟩 Green | Right letter, right position |
| 🟨 Yellow | The letter is in the word, in another position |
| ⬜ Gray | No remaining occurrence of that letter |

Wins and losses are kept in the browser.

## Under the hood

### The Trie

Words share their prefixes, so each letter is stored once per path:

```mermaid
flowchart TD
    R((root)) --> C((c))
    C --> A((a))
    A --> S((s))
    S --> A2((a ✓))
    S --> O((o ✓))
    A --> R2((r))
    R2 --> O2((o ✓))
```

`casa`, `caso` and `caro` share `ca`.

| Operation | Time | Used for |
|---|---|---|
| `insert(word)` | O(L) | Building the index |
| `search(word)` | O(L) | Validating a guess |
| `startsWithPrefix(prefix)` | O(L) | Ready for suggestions |

`L` is the word length. A linear scan would cost `O(n · L)` per guess over `n` words.

### Coloring repeated letters correctly

The naive approach paints a letter yellow every time it appears in the secret word. This game counts how many times each letter occurs, reserves the exact matches first and only then assigns yellows, so a repeated letter is never over-reported.

### Loading the dictionary

Only the list for the selected length is indexed, and it is cached in `localStorage` to avoid downloading it again.

| Length | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|
| Words | 1,624 | 4,103 | 6,888 | 10,024 | 11,335 |

## Tech stack

| Layer | Technology |
|---|---|
| Logic | JavaScript (ES modules) |
| Interface | HTML, CSS Grid and Flexbox |
| Tooling | Vite, Prettier |

## Getting started

```bash
git clone https://github.com/maalvarezmu/wordle-trie.git
cd wordle-trie
npm install
npm run dev
```

A version without the build tool lives in `entrega/`. Serve it with a local server such as VS Code Live Server, because browsers block JavaScript modules opened as files.

## Project structure

```text
index.html, game.html    Difficulty menu and board
js/trie.js               Trie implementation
js/game.js               Game logic
data.json                Words grouped by length
entrega/                 Course submission version
```

## Authors

- **Mateo Álvarez Murillo** · [maalvarezmu](https://github.com/maalvarezmu)
- **Efraín Gómez Ramírez** · [EfraGR](https://github.com/EfraGR)
- **Libardo Jose Navarro Pedrozo** · [LibardoNavarro](https://github.com/LibardoNavarro)

## License

Released under the MIT License. See [LICENSE](LICENSE).
