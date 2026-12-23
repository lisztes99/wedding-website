const weddingDate = new Date("2027-08-04T16:00:00");

const API_URL = "https://script.google.com/macros/s/AKfycbzCizz5w5ULB8FzCgCwbvc7-zYiC4Xc-zpHos2LwpdCQz3KvxpLjFwo77fM9qCYrTsG/exec";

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
const programResult = document.getElementById("programResult");
const guestName = document.getElementById("guestName");
const programTitle = document.getElementById("programTitle");
const programList = document.getElementById("programList");

const programs = {
A: {
  title: "Délelőtti program",
  schedule: [
    {
      day: "2027. augusztus 4. – szerda",
      items: [
        { time: "11:00", text: "Érkezés és köszöntés" },
        { time: "12:00", text: "Ceremónia" },
        { time: "13:00", text: "Fogadás és fotózkodás" },
        { time: "14:00", text: "Vacsora" },
        { time: "16:00", text: "Torta és tánc" }
      ]
    }
  ]
},
B: {
  title: "Baráti program",
  schedule: [
    {
      day: "2027. augusztus 4. – szerda",
      items: [
        { time: "11:00", text: "Érkezés" },
        { time: "12:00", text: "Ceremónia" },
      ]
    },
    {
      day: "2027. augusztus 7. – szombat",
      items: [
        { time: "19:00", text: "Vacsora" },
        { time: "21:00", text: "Buli" }
      ]
    }
  ]
}
};

codeForm.addEventListener("submit", async function (event) {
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

  codeMessage.textContent = "Ellenőrizzük a kódot...";
  programResult.hidden = true;

  try {
    const response = await fetch(
      `${API_URL}?code=${encodeURIComponent(code)}`
    );

    const guest = await response.json();

    if (!guest.found) {
      codeMessage.textContent =
        "Nem találtuk ezt a kódot. Kérlek, ellenőrizd a meghívón.";
      return;
    }

    showProgram(guest);
    codeMessage.textContent = "";
  } catch (error) {
    codeMessage.textContent =
      "Valami hiba történt. Kérlek, próbáld újra később.";
    console.error(error);
  }
});

function showProgram(guest) {
  const program = programs[guest.program];

  if (!program) {
    codeMessage.textContent =
      "Ehhez a vendéghez nincs program beállítva.";
    return;
  }

  guestName.textContent = guest.name;
  programTitle.textContent = program.title;
  programList.innerHTML = "";

  program.schedule.forEach(function (dayBlock) {
    const dayItem = document.createElement("li");
    dayItem.className = "program-day";

    const dayTitle = document.createElement("h3");
    dayTitle.textContent = dayBlock.day;

    const dayList = document.createElement("ul");
    dayList.className = "program-day-list";

    dayBlock.items.forEach(function (item) {
      const li = document.createElement("li");

      const time = document.createElement("span");
      time.className = "time";
      time.textContent = item.time;

      const text = document.createElement("span");
      text.textContent = item.text;

      li.appendChild(time);
      li.appendChild(text);
      dayList.appendChild(li);
    });

    dayItem.appendChild(dayTitle);
    dayItem.appendChild(dayList);
    programList.appendChild(dayItem);
  });

  programResult.hidden = false;
}
