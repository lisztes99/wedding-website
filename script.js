const weddingDate = new Date("2027-06-20T16:00:00");

function updateCountdown() {
  const now = new Date();
  const diff = weddingDate - now;
  const countdownElement = document.getElementById("countdown");

  if (!countdownElement) return;

  if (diff <= 0) {
    countdownElement.textContent = "Ma a nagy nap!";
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  countdownElement.textContent =
    `${days} nap • ${hours} óra • ${minutes} perc • ${seconds} másodperc`;
}

setInterval(updateCountdown, 1000);
updateCountdown();

const codeForm = document.getElementById("codeForm");
const codeMessage = document.getElementById("codeMessage");

codeForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const code = document
    .getElementById("guestCode")
    .value
    .trim()
    .toUpperCase();

  if (!code) {
    codeMessage.textContent = "Kérlek, add meg a kódot.";
    return;
  }

  codeMessage.textContent =
    `A kódod: ${code}. A következő lépésben ezt már a Google Sheetshez kapcsoljuk.`;
});
