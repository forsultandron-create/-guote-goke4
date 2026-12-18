// Public API (no API key needed). limit=0 returns all quotes.
const QUOTES_API = "https://dummyjson.com/quotes?limit=0";

// The first author shown. Other authors are taken from the API.
const FIRST_AUTHOR = "Albert Einstein";

// An author needs at least this many quotes to be in the list.
const MIN_QUOTES = 2;

// Every author shows at most this many quotes (picked randomly).
const MAX_QUOTES = 5;

// Language of the quotes: "ru" = Russian, "en" = English (original).
const LANGUAGE = "ru";

// Free translation API (no key needed). Used only when LANGUAGE is "ru".
const TRANSLATE_API = "https://api.mymemory.translated.net/get?langpair=en|ru&q=";

// Text shown when the quotes of an author are finished. Change it here.
const NO_MORE_TEXT = LANGUAGE === "ru"
  ? "Все цитаты закончились."
  : "All quotes are finished. No more quotes left.";

const textEl = document.getElementById("text");
const authorEl = document.getElementById("author");
const newBtn = document.getElementById("new");
const tweetEl = document.getElementById("tweet");
const menuEl = document.getElementById("menu");
const restartBtn = document.getElementById("restart");

const fallback = {
  text: LANGUAGE === "ru" ? "Воображение важнее знания." : "Imagination is more important than knowledge.",
  author: FIRST_AUTHOR,
};
restartBtn.textContent = LANGUAGE === "ru" ? "Начать заново" : "Start again";
authorEl.title = LANGUAGE === "ru" ? "Нажмите, чтобы увидеть другую цитату" : "Click for another quote";

let authors = [];      // [{ name, queue: [quotes not shown yet] }]
let authorIndex = 0;   // which author is on the screen now

async function loadQuotes() {
  const res = await fetch(QUOTES_API);
  if (!res.ok) throw new Error("API error " + res.status);
  const data = await res.json();
  groupByAuthor(data.quotes);
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const translations = {}; // translated quotes are saved here

// Translate a quote to Russian. If the translation fails, the English text is shown.
async function translate(text) {
  if (LANGUAGE !== "ru") return text;
  if (translations[text]) return translations[text];
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(TRANSLATE_API + encodeURIComponent(text), { signal: controller.signal });
    clearTimeout(timer);
    const data = await res.json();
    const result = data.responseData && data.responseData.translatedText;
    if (data.responseStatus != 200 || !result || result.includes("MYMEMORY")) return text;
    translations[text] = result;
    return result;
  } catch (err) {
    return text;
  }
}

// Put the quotes of every author into their own list
function groupByAuthor(quotes) {
  const map = new Map();
  quotes.forEach((q) => {
    if (!map.has(q.author)) map.set(q.author, []);
    map.get(q.author).push(q);
  });
  authors = [...map.entries()]
    .filter(([name, list]) => list.length >= MIN_QUOTES || name === FIRST_AUTHOR)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(([name, list]) => {
      const picked = shuffle(list).slice(0, MAX_QUOTES);
      return { name, all: picked, queue: [...picked] };
    });
  // The first author goes to the top
  const first = authors.findIndex((a) => a.name === FIRST_AUTHOR);
  if (first > 0) authors.unshift(authors.splice(first, 1)[0]);
  buildMenu();
}

function show(text, author) {
  textEl.textContent = text;
  authorEl.textContent = author;
  const tweet = '"' + text + '" - ' + author;
  tweetEl.href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(tweet);
}

// Show the next quote of the current author (a quote never repeats)
async function showQuote() {
  const author = authors[authorIndex];
  restartBtn.hidden = author.queue.length > 0;
  if (author.queue.length === 0) {
    show(NO_MORE_TEXT, author.name);
  } else {
    show(await translate(author.queue.pop().quote), author.name);
  }
}

async function run(action) {
  newBtn.disabled = true;
  textEl.classList.add("fade");
  try {
    if (authors.length === 0) await loadQuotes();
    await action();
  } catch (err) {
    console.error(err);
    show(fallback.text, fallback.author);
    restartBtn.hidden = true;
  } finally {
    textEl.classList.remove("fade");
    newBtn.disabled = false;
  }
}

// Click on the author name: another quote of the same author
authorEl.addEventListener("click", () => run(showQuote));

// "Start again": the same quotes of this author come back
restartBtn.addEventListener("click", () => {
  const author = authors[authorIndex];
  author.queue = shuffle([...author.all]);
  run(showQuote);
});

// Click on the square button: next author
function nextAuthor() {
  authorIndex = (authorIndex + 1) % authors.length;
  showQuote();
}

/* ---------- Author menu (long press on the square button) ---------- */

function buildMenu() {
  menuEl.innerHTML = "";
  authors.forEach((author, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "menu-item";
    btn.textContent = author.name;
    btn.dataset.index = index;
    btn.addEventListener("click", () => {
      authorIndex = index;
      closeMenu();
      run(showQuote);
    });
    menuEl.appendChild(btn);
  });
}

function openMenu() {
  menuEl.querySelectorAll(".menu-item").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.index) === authorIndex);
  });
  menuEl.hidden = false;
}

function closeMenu() {
  menuEl.hidden = true;
}

let pressTimer = null;
let longPressed = false;

newBtn.addEventListener("pointerdown", () => {
  longPressed = false;
  pressTimer = setTimeout(() => {
    longPressed = true;
    openMenu();
  }, 500);
});
["pointerup", "pointerleave", "pointercancel"].forEach((ev) =>
  newBtn.addEventListener(ev, () => clearTimeout(pressTimer))
);

// Short click = next author. After a long press the click is ignored.
newBtn.addEventListener("click", () => {
  if (longPressed) {
    longPressed = false;
    return;
  }
  closeMenu();
  run(nextAuthor);
});

// Right click on the square button also opens the menu (desktop)
newBtn.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  openMenu();
});

document.addEventListener("pointerdown", (e) => {
  if (!menuEl.hidden && !menuEl.contains(e.target) && !newBtn.contains(e.target)) closeMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});

run(showQuote);
