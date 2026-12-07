
const coinsElement = document.getElementById("coins");
const quest = document.querySelector(".quest");

let coins = Number(localStorage.getItem("marcanddee_coins")) || 600;
let claimed = localStorage.getItem("marcanddee_daily") === "yes";

coinsElement.textContent = coins;

function updateCoins() {
  coinsElement.textContent = coins;
  localStorage.setItem("marcanddee_coins", coins);
}

function renderQuest() {
  if (!quest) return;

  if (claimed) {
    quest.innerHTML = `
      <div>
        <b>Первый визит</b>
        <small>Задание выполнено</small>
      </div>
      <span>✓ Получено</span>
    `;
    return;
  }

  quest.onclick = () => {
    if (claimed) return;
    claimed = true;
    coins += 50;
    localStorage.setItem("marcanddee_daily", "yes");
    updateCoins();
    renderQuest();
  };
}

const app = document.getElementById("app");

const categories = {
  "Подарки": ["Telegram Premium Gift", "Розовое сердце", "Золотая звезда", "Кристалл"],
  "NFT": ["Коллекционный предмет", "Редкий предмет", "Эпический предмет"],
  "+888": ["Номер 888", "Номер 8888", "Номер 88888"],
  "Паки": ["Стартовый пак", "Редкий пак", "Элитный пак"]
};

function openCategory(name) {
  const items = categories[name];
  if (!items) return;

  const oldPage = document.getElementById("category-page");
  if (oldPage) oldPage.remove();

  const page = document.createElement("section");
  page.id = "category-page";
  page.className = "section";

  page.innerHTML = `
    <button id="back-button">← Назад</button>
    <h2>${name}</h2>
    <div class="market-grid">
      ${items.map((item, index) => `
        <div class="market-card">
          <div class="gift">🎁</div>
          <b>${item}</b>
          <small>Игровой предмет</small>
          <button class="buy-button" data-index="${index}">
            Подробнее
          </button>
        </div>
      `).join("")}
    </div>
  `;

  app.querySelector("main").appendChild(page);

  document.getElementById("back-button").onclick = () => page.remove();

  page.querySelectorAll(".buy-button").forEach(button => {
    button.onclick = () => {
      alert("Этот предмет появится в игровом каталоге!");
    };
  });

  page.scrollIntoView({ behavior: "smooth" });
}

document.querySelectorAll(".market-card").forEach(card => {
  card.onclick = () => {
    const title = card.querySelector("b").textContent;
    openCategory(title);
  };
});

renderQuest();
