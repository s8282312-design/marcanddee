
const coinsElement = document.getElementById("coins");
const quest = document.querySelector(".quest");
const navButtons = document.querySelectorAll(".bottom-nav button");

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

  quest.style.cursor = "pointer";
  quest.onclick = () => {
    if (claimed) return;

    claimed = true;
    coins += 50;
    localStorage.setItem("marcanddee_daily", "yes");
    updateCoins();
    renderQuest();
  };
}

const categories = {
  "Подарки": "Коллекционные игровые подарки. Скоро здесь появится каталог.",
  "NFT": "Виртуальная коллекция MARCANDEE.",
  "+888": "Коллекционные игровые номера.",
  "Паки": "Наборы виртуальных предметов."
};

document.querySelectorAll(".market-card").forEach(card => {
  card.style.cursor = "pointer";

  card.addEventListener("click", () => {
    const title = card.querySelector("b").textContent;
    alert(categories[title] || "Раздел скоро появится!");
  });
});

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    navButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");
  });
});

renderQuest();
