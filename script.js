const weddingDate = new Date("2027-08-04T16:00:00");
const API_URL = "https://script.google.com/macros/s/AKfycbzCizz5w5ULB8FzCgCwbvc7-zYiC4Xc-zpHos2LwpdCQz3KvxpLjFwo77fM9qCYrTsG/exec";

const programs = {
  A: {
    title: "Családi program",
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
          { time: "17:30", text: "Érkezés" },
          { time: "18:00", text: "Ceremónia" },
          { time: "19:00", text: "Vacsora" },
          { time: "21:00", text: "Buli" }
        ]
      },
      {
        day: "2027. augusztus 5. – csütörtök",
        items: [
          { time: "10:00", text: "Közös reggeli" },
          { time: "12:00", text: "Búcsúzkodás" }
        ]
      }
    ]
  }
};

const countdownElement = document.getElementById("countdown");

function updateCountdown() {
  if (!countdownElement) return;

  const now = new Date();
  const diff = weddingDate - now;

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

if (codeForm) {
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

      showProgram(guest, code);
      codeMessage.textContent = "";
    } catch (error) {
      codeMessage.textContent =
        "Valami hiba történt. Kérlek, próbáld újra később.";
      console.error(error);
    }
  });
}

function showProgram(guest, code) {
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

  const form = document.getElementById("rsvpForm");
  const notice = document.getElementById("rsvpExisting");
  const submitButton = form.querySelector("button[type='submit']");

  document.getElementById("rsvpCode").value = code;
  document.getElementById("rsvpName").value = guest.name;
  form.action = API_URL;
  form.target = "rsvpTarget";
  form.hidden = false;
  document.getElementById("rsvpThanks").hidden = true;

  if (guest.rsvp) {
    document.getElementById("attending").value = guest.rsvp.attending || "";
    document.getElementById("guests").value = guest.rsvp.guests || 1;
    document.getElementById("allergies").value = guest.rsvp.allergies || "";
    document.getElementById("message").value = guest.rsvp.message || "";
    document.getElementById("nextDay").value = guest.rsvp.nextDay || "";

    if (notice) {
      notice.textContent =
        "Már küldtél visszajelzést. Ha szeretnéd, itt módosíthatod.";
      notice.hidden = false;
    }

    submitButton.textContent = "Módosítás mentése";
  } else {
    document.getElementById("attending").value = "";
    document.getElementById("guests").value = 1;
    document.getElementById("allergies").value = "";
    document.getElementById("message").value = "";
    document.getElementById("nextDay").value = "";

    if (notice) {
      notice.hidden = true;
    }

    submitButton.textContent = "RSVP elküldése";
  }

  const nextDayWrap = document.getElementById("nextDayWrap");
  nextDayWrap.hidden = guest.program !== "B";

  programResult.hidden = false;
}

const rsvpForm = document.getElementById("rsvpForm");
const rsvpThanks = document.getElementById("rsvpThanks");
const rsvpFrame = document.getElementById("rsvpTarget");

let rsvpSubmitted = false;

if (rsvpForm) {
  rsvpForm.addEventListener("submit", function (event) {
    const attending = document.getElementById("attending").value;

    if (!attending) {
      event.preventDefault();
      alert("Kérlek, válaszd ki, hogy részt veszel-e.");
      return;
    }

    rsvpSubmitted = true;
  });
}

if (rsvpFrame) {
  rsvpFrame.addEventListener("load", function () {
    if (!rsvpSubmitted) return;

    rsvpSubmitted = false;
    rsvpForm.hidden = true;
    rsvpThanks.hidden = false;
  });
}
