
const coinsElement = document.getElementById("coins");
const quest = document.querySelector(".quest");
const navButtons = document.querySelectorAll(".bottom-nav button");

let coins = Number(localStorage.getItem("marcандee_coins")) || 600;
let claimed = localStorage.getItem("marcандee_daily") === "yes";

coinsElement.textContent = coins;

function updateCoins() {
  coinsElement.textContent = coins;
  localStorage.setItem("marcандee_coins", coins);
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
  } else {
    quest.style.cursor = "pointer";
    quest.addEventListener("click", () => {
      if (claimed) return;

      claimed = true;
      coins += 50;
      localStorage.setItem("marcандee_daily", "yes");
      updateCoins();
      renderQuest();
    }, { once: true });
  }
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    navButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
  });
});

renderQuest();
