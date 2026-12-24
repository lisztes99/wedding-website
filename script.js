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

const PHOTO_MAX_FILES = 10;
const PHOTO_MAX_DIMENSION = 1600;
const PHOTO_QUALITY = 0.8;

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

  const photoUpload = document.getElementById("photoUpload");
  const photoInput = document.getElementById("photoInput");
  const photoPreview = document.getElementById("photoPreview");
  const uploadStatus = document.getElementById("uploadStatus");
  const uploadProgress = document.getElementById("uploadProgress");
  const uploadButton = document.getElementById("uploadButton");

  if (photoUpload) {
    photoUpload.hidden = false;

    if (photoInput) photoInput.value = "";
    if (photoPreview) photoPreview.innerHTML = "";
    if (uploadStatus) uploadStatus.textContent = "";
    if (uploadProgress) {
      uploadProgress.hidden = true;
      uploadProgress.value = 0;
    }
    if (uploadButton) uploadButton.disabled = false;
  }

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

let photoUploadReady = false;

function initPhotoUpload() {
  if (photoUploadReady) return;
  photoUploadReady = true;

  const input = document.getElementById("photoInput");
  const button = document.getElementById("uploadButton");

  if (!input || !button) return;

  input.addEventListener("change", renderPhotoPreview);
  button.addEventListener("click", uploadSelectedPhotos);
}

function renderPhotoPreview() {
  const input = document.getElementById("photoInput");
  const wrap = document.getElementById("photoPreview");
  if (!input || !wrap) return;

  wrap.innerHTML = "";

  const files = Array.from(input.files || []).slice(0, PHOTO_MAX_FILES);

  files.forEach(function (file) {
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.alt = file.name;
    img.loading = "lazy";
    wrap.appendChild(img);
  });
}

async function compressPhoto(file) {
  let bitmap;

  try {
    bitmap = await createImageBitmap(file);
  } catch (err) {
    throw new Error(
      "Ezt a képformátumot a böngésző nem tudja feldolgozni. " +
      "Kérjük, JPEG formátumban töltsd fel."
    );
  }

  const scale = Math.min(
    1,
    PHOTO_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height)
  );

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return new Promise(function (resolve, reject) {
    canvas.toBlob(
      function (blob) {
        if (blob) resolve(blob);
        else reject(new Error("A kép feldolgozása nem sikerült."));
      },
      "image/jpeg",
      PHOTO_QUALITY
    );
  });
}

function blobToBase64(blob) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();

    reader.onload = function () {
      const result = String(reader.result || "");
      resolve(result.split(",")[1] || "");
    };

    reader.onerror = function () {
      reject(new Error("A kép beolvasása nem sikerült."));
    };

    reader.readAsDataURL(blob);
  });
}

async function uploadSelectedPhotos() {
  const input = document.getElementById("photoInput");
  const button = document.getElementById("uploadButton");
  const progress = document.getElementById("uploadProgress");
  const status = document.getElementById("uploadStatus");

  const files = Array.from(input.files || []);

  if (!files.length) {
    status.textContent = "Először válassz ki legalább egy képet.";
    return;
  }

  if (files.length > PHOTO_MAX_FILES) {
    status.textContent =
      `Legfeljebb ${PHOTO_MAX_FILES} kép tölthető fel egyszerre.`;
    return;
  }

  const code = document.getElementById("rsvpCode").value.trim().toUpperCase();
  const name = document.getElementById("rsvpName").value.trim();

  if (!code) {
    status.textContent = "Hiányzó vendégkód. Töltsd újra az oldalt.";
    return;
  }

  button.disabled = true;
  progress.hidden = false;
  progress.value = 0;

  let done = 0;
  let failed = 0;
  let lastError = "";

  for (let i = 0; i < files.length; i++) {
    const file = files[i];

    try {
      status.textContent =
        `Feltöltés: ${i + 1}/${files.length} – ${file.name}`;

      const blob = await compressPhoto(file);
      const base64 = await blobToBase64(blob);

      const payload = {
        action: "uploadPhoto",
        code: code,
        name: name,
        filename: file.name.replace(/\.[^.]+$/, "") + ".jpg",
        mimeType: "image/jpeg",
        data: base64
      };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload),
        redirect: "follow"
      });

      const text = await response.text();
      let result;

      try {
        result = JSON.parse(text);
      } catch (err) {
        throw new Error(
          "A szerver nem megfelelő választ adott. " +
          "Ellenőrizd az Apps Script deployt."
        );
      }

      if (!result.success) {
        throw new Error(result.message || "Ismeretlen hiba.");
      }

      done++;
    } catch (err) {
      failed++;
      lastError = err.message || String(err);
      console.error("Feltöltési hiba:", file.name, err);
    }

    progress.value = Math.round(((i + 1) / files.length) * 100);
  }

  button.disabled = false;

  if (failed === 0) {
    status.textContent = `Kész! ${done} kép sikeresen feltöltve.`;
    input.value = "";
    document.getElementById("photoPreview").innerHTML = "";
  } else {
    status.textContent =
      `${done} kép feltöltve, ${failed} kép nem sikerült. ` +
      (lastError ? `Hiba: ${lastError}` : "Próbáld újra.");
  }
}

initPhotoUpload();
