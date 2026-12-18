
const $ = selector => document.querySelector(selector);

const workspace = $("#workspace");
const panelTitle = $("#panelTitle");
const panelContent = $("#panelContent");
const toast = $("#toast");

const defaultState = {
  activities: 0,
  challenge: [],
  badges: [],
  reflections: 0
};

let state;

try {
  state = {
    ...defaultState,
    ...JSON.parse(localStorage.getItem("jaga-state") || "{}")
  };
} catch {
  state = { ...defaultState };
}

function saveState() {
  localStorage.setItem("jaga-state", JSON.stringify(state));
  updateProgress();
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(notify.timer);

  notify.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function completeActivity(points = 1) {
  state.activities += points;
  saveState();
}

function updateProgress() {
  const count = state.activities;
  const percent = Math.min(100, Math.round(count / 20 * 100));

  $("#progressCount").textContent = `${count} aktivitas`;
  $("#progressPercent").textContent = `${percent}%`;
  $("#progressBar").style.width = `${percent}%`;
}

function openPanel(title, html) {
  panelTitle.textContent = title;
  panelContent.innerHTML = html;
  workspace.hidden = false;

  workspace.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function closePanel() {
  workspace.hidden = true;
  panelContent.innerHTML = "";
}

$("#closePanel").addEventListener("click", closePanel);

/* ==================================
   MODE GELAP DAN TERANG
================================== */

const themeToggle = $("#themeToggle");

function applyTheme(theme) {
  document.body.classList.toggle("dark-theme", theme === "dark");

  themeToggle.textContent =
    theme === "dark" ? "☀️ Mode Terang" : "🌙 Mode Gelap";

  localStorage.setItem("jaga-theme", theme);
}

applyTheme(localStorage.getItem("jaga-theme") || "light");

themeToggle.addEventListener("click", () => {
  const newTheme = document.body.classList.contains("dark-theme")
    ? "light"
    : "dark";

  applyTheme(newTheme);
});

/* ==================================
   SISTEM MENU FITUR
================================== */

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    openFeature(button.dataset.open);
  });
});

function openFeature(feature) {
  const features = {
    cek: renderCek,
    simulasi: renderSimulasi,
    komentar: renderKomentar,
    tantangan: renderTantangan,
    lencana: renderLencana,
    panduan: renderPanduan,
    tabayyun: renderTabayyun,
    darurat: renderDarurat,
    refleksi: renderRefleksi,
    salat: renderSalat
  };

  features[feature]?.();
}

/* ==================================
   FITUR 1: CEK SEBELUM POSTING
================================== */

function renderCek() {
  openPanel("Cek Sebelum Posting", `
    <div class="panel-card">
      <h3>Periksa kontenmu terlebih dahulu</h3>
      <p>Gunakan contoh teks, bukan data pribadi yang sebenarnya.</p>

      <label class="field-label">Teks yang ingin diperiksa</label>

      <textarea id="postText" class="field"
        placeholder="Tuliskan contoh caption..."></textarea>

      <button class="action-btn" id="checkPost">
        Periksa Konten
      </button>

      <div id="checkResult"></div>
    </div>
  `);

  $("#checkPost").addEventListener("click", () => {
    const text = $("#postText").value.trim();

    if (!text) return notify("Masukkan teks terlebih dahulu.");

    const checks = [
      {
        label: "Kemungkinan nomor telepon",
        regex: /(?:\+?62|0)8\d{7,12}/g
      },
      {
        label: "Kemungkinan alamat email",
        regex: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
      },
      {
        label: "Rangkaian 16 digit angka",
        regex: /\b\d{16}\b/g
      }
    ];

    const found = checks.filter(item => {
      item.regex.lastIndex = 0;
      return item.regex.test(text);
    });

    if (found.length) {
      $("#checkResult").innerHTML = `
        <div class="result warning">
          <strong>Perlu diperiksa kembali.</strong>
          <ul>
            ${found.map(item => `<li>${item.label}</li>`).join("")}
          </ul>
          Hapus atau samarkan informasi pribadi sebelum membagikan konten.
        </div>
      `;
    } else {
      $("#checkResult").innerHTML = `
        <div class="result good">
          <strong>Tidak ditemukan pola data pribadi umum.</strong>
          <p>Periksa juga foto, nama, lokasi, dan cerita pribadi secara manual.</p>
        </div>
      `;
    }

    completeActivity();
  });
}

/* ==================================
   FITUR 2: SIMULASI MEDIA SOSIAL
================================== */

const scenarios = [
  {
    question: "Temanmu mengirim tangkapan layar percakapan pribadi seseorang. Apa yang sebaiknya kamu lakukan?",
    options: [
      "Menyebarkannya ke grup lain",
      "Tidak menyebarkan dan mengingatkan teman agar menjaga privasi",
      "Mengunggahnya dengan nama samaran"
    ],
    answer: 1,
    explanation: "Percakapan pribadi tidak seharusnya disebarkan tanpa izin."
  },
  {
    question: "Kamu melihat unggahan yang menuduh seseorang tanpa bukti. Apa tindakan terbaik?",
    options: [
      "Langsung membagikan",
      "Ikut memberikan komentar negatif",
      "Memeriksa kebenaran informasi"
    ],
    answer: 2,
    explanation: "Islam mengajarkan tabayyun sebelum mempercayai atau menyebarkan informasi."
  },
  {
    question: "Seseorang mengunggah foto temannya yang memalukan tanpa izin. Apa tindakan yang tepat?",
    options: [
      "Tidak ikut menyebarkan dan menyarankan agar unggahan dihapus",
      "Menyimpan foto untuk dibagikan",
      "Menjadikannya bahan lelucon"
    ],
    answer: 0,
    explanation: "Jangan ikut memperluas penyebaran konten yang merendahkan orang lain."
  }
];

function renderSimulasi() {
  openPanel("Simulasi Kejadian di Media Sosial", `
    <div class="panel-card">
      <div id="scenarioArea"></div>
    </div>
  `);

  showScenario(0);
}

function showScenario(index) {
  const item = scenarios[index];

  $("#scenarioArea").innerHTML = `
    <span class="eyebrow">SIMULASI ${index + 1} DARI 3</span>
    <h3>${item.question}</h3>

    ${item.options.map((option, i) => `
      <button class="secondary-btn option-btn" data-answer="${i}">
        ${String.fromCharCode(65 + i)}. ${option}
      </button>
    `).join("")}

    <div id="scenarioResult"></div>
  `;

  document.querySelectorAll("[data-answer]").forEach(button => {
    button.addEventListener("click", () => {
      const correct = Number(button.dataset.answer) === item.answer;

      $("#scenarioResult").innerHTML = `
        <div class="result ${correct ? "good" : "warning"}">
          <strong>${correct ? "Jawaban tepat!" : "Coba pahami kembali."}</strong>
          <p>${item.explanation}</p>
          ${index < 2
            ? `<button class="action-btn" id="nextScenario">Lanjut</button>`
            : `<button class="action-btn" id="finishScenario">Selesai</button>`}
        </div>
      `;

      document.querySelectorAll("[data-answer]").forEach(b => b.disabled = true);

      if (correct) completeActivity();

      $("#nextScenario")?.addEventListener("click", () => showScenario(index + 1));
      $("#finishScenario")?.addEventListener("click", closePanel);
    });
  });
}

/* ==================================
   FITUR 3: PERBAIKI KOMENTAR
================================== */

const rewriteRules = [
  {
    words: ["bodoh", "tolol", "goblok"],
    replacement: "Saya rasa pendapat ini masih bisa diperbaiki."
  },
  {
    words: ["jelek", "buruk banget"],
    replacement: "Menurut saya, masih ada hal yang dapat ditingkatkan."
  },
  {
    words: ["malu-maluin", "memalukan"],
    replacement: "Sebaiknya kita membahas hal ini dengan cara yang lebih baik."
  },
  {
    words: ["tidak berguna"],
    replacement: "Saya kurang setuju dengan hal tersebut."
  },
  {
    words: ["lebay", "alay"],
    replacement: "Menurut saya, kita memiliki pandangan yang berbeda."
  }
];

function renderKomentar() {
  openPanel("Ubah Komentar Menjadi Lebih Baik", `
    <div class="panel-card">
      <h3>Perbaiki cara menyampaikan pendapat</h3>

      <label class="field-label">Komentar awal</label>
      <textarea class="field" id="commentInput"
        placeholder="Tuliskan contoh komentar..."></textarea>

      <button class="action-btn" id="rewriteComment">
        Perbaiki Komentar
      </button>

      <div id="rewriteResult"></div>
    </div>
  `);

  $("#rewriteComment").addEventListener("click", () => {
    const original = $("#commentInput").value.trim();

    if (!original) return notify("Masukkan komentar terlebih dahulu.");

    let rewritten = original;
    let changed = false;

    rewriteRules.forEach(rule => {
      rule.words.forEach(word => {
        const regex = new RegExp(
          word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          "gi"
        );

        if (regex.test(rewritten)) {
          rewritten = rewritten.replace(regex, rule.replacement);
          changed = true;
        }
      });
    });

    if (!changed) {
      rewritten = "Terima kasih atas pendapatnya. Menurut saya, kita bisa melihat hal ini dari sudut pandang yang berbeda.";
    }

    $("#rewriteResult").innerHTML = `
      <div class="result good">
        <strong>Alternatif komentar yang lebih santun:</strong>
        <p id="rewrittenText">${escapeHTML(rewritten)}</p>
        <button class="secondary-btn" id="copyRewrite">Salin Hasil</button>
        <small>Periksa kembali hasil sebelum digunakan.</small>
      </div>
    `;

    completeActivity();

    $("#copyRewrite").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(rewritten);
        notify("Komentar berhasil disalin.");
      } catch {
        notify("Salin teks secara manual dari hasil yang ditampilkan.");
      }
    });
  });
}

/* ==================================
   FITUR 4: TANTANGAN 7 HARI
================================== */

const challenges = [
  "Hari 1: Tidak menyebarkan informasi pribadi orang lain.",
  "Hari 2: Tidak mengunggah foto orang lain tanpa izin.",
  "Hari 3: Menghindari komentar yang menghina.",
  "Hari 4: Memeriksa informasi sebelum membagikannya.",
  "Hari 5: Tidak ikut menyebarkan tangkapan layar pribadi.",
  "Hari 6: Mengingatkan teman dengan cara santun.",
  "Hari 7: Mengevaluasi kebiasaan bermedia sosial."
];

function renderTantangan() {
  openPanel("Tantangan 7 Hari Menjaga Aib", `
    <div class="panel-card">
      <h3>Latihan kebiasaan baik</h3>

      <div id="challengeList">
        ${challenges.map((item, index) => `
          <label class="field-label">
            <input type="checkbox" class="challenge-check"
              value="${index}"
              ${state.challenge.includes(index) ? "checked" : ""}>
            ${item}
          </label>
        `).join("")}
      </div>

      <div class="result" id="challengeCount"></div>
    </div>
  `);

  document.querySelectorAll(".challenge-check").forEach(check => {
    check.addEventListener("change", () => {
      const index = Number(check.value);

      if (check.checked && !state.challenge.includes(index)) {
        state.challenge.push(index);
        completeActivity();
      } else {
        state.challenge = state.challenge.filter(item => item !== index);
      }

      saveState();
      showChallengeCount();
    });
  });

  showChallengeCount();
}

function showChallengeCount() {
  const count = state.challenge.length;
  $("#challengeCount").textContent = `${count} dari 7 tantangan selesai.`;
}

/* ==================================
   FITUR 5: SKOR DAN LENCANA
================================== */

function renderLencana() {
  const count = state.activities;

  const badges = [
    { name: "Langkah Pertama", icon: "🌱", needed: 1 },
    { name: "Penjaga Privasi", icon: "🛡️", needed: 5 },
    { name: "Sahabat Tabayyun", icon: "🔎", needed: 10 },
    { name: "Teladan Digital", icon: "🏅", needed: 20 }
  ];

  openPanel("Skor dan Lencana Kebaikan", `
    <div class="panel-card">
      <h3>Skor aktivitas belajarmu</h3>
      <h1>${count} poin</h1>
      <p>Skor dihitung dari aktivitas yang diselesaikan.</p>

      <div class="feature-grid">
        ${badges.map(badge => `
          <div class="panel-card">
            <div style="font-size:30px">${badge.icon}</div>
            <strong>${badge.name}</strong>
            <p>${count >= badge.needed
              ? "Lencana terbuka"
              : `Dibutuhkan ${badge.needed} aktivitas`}</p>
            <strong>${count >= badge.needed ? "✓" : "🔒"}</strong>
          </div>
        `).join("")}
      </div>
    </div>
  `);
}

/* ==================================
   FITUR 6: PANDUAN ETIKA DIGITAL
================================== */

function renderPanduan() {
  openPanel("Panduan Etika Digital", `
    <div class="panel-card">
      <h3>Prinsip menjaga kehormatan di internet</h3>

      <h4>1. Menjaga privasi</h4>
      <p>Jangan membagikan percakapan atau informasi pribadi tanpa izin.</p>

      <h4>2. Menghindari ghibah</h4>
      <p>Hindari membicarakan keburukan orang lain untuk merendahkan.</p>

      <h4>3. Melakukan tabayyun</h4>
      <p>Periksa kebenaran informasi sebelum mempercayai atau menyebarkannya.</p>

      <h4>4. Berkomunikasi dengan santun</h4>
      <p>Sampaikan kritik dengan bahasa yang baik.</p>

      <h4>5. Menghormati sesama</h4>
      <p>Setiap orang memiliki martabat yang harus dihormati.</p>

      <div class="result">Landasan: QS. Al-Hujurat ayat 6 dan 12.</div>
    </div>
  `);
}

/* ==================================
   FITUR 7: LATIHAN TABAYYUN
================================== */

const tabayyunQuestions = [
  {
    q: "Informasi viral belum memiliki sumber yang jelas. Apa yang harus dilakukan?",
    a: ["Langsung membagikan", "Memeriksa sumber dan kebenarannya", "Menambahkan cerita sendiri"],
    correct: 1,
    why: "Periksa sumber dan kebenaran informasi terlebih dahulu."
  },
  {
    q: "Teman mengirim kabar buruk tentang seseorang. Apa tindakan terbaik?",
    a: ["Memastikan informasi sebelum percaya", "Menyebarkan ke grup", "Langsung menuduh orang tersebut"],
    correct: 0,
    why: "Jangan menilai seseorang berdasarkan kabar yang belum jelas."
  },
  {
    q: "Kamu mengetahui informasi ternyata tidak benar. Apa yang sebaiknya dilakukan?",
    a: ["Membiarkannya", "Ikut menyalahkan orang lain", "Menghentikan penyebaran dan mengoreksi informasi"],
    correct: 2,
    why: "Hentikan penyebaran dan sampaikan koreksi dengan baik."
  }
];

function renderTabayyun() {
  openPanel("Latihan Tabayyun", `
    <div class="panel-card">
      <h3>Uji pemahamanmu</h3>
      <div id="tabayyunArea"></div>
    </div>
  `);

  showTabayyun(0);
}

function showTabayyun(index) {
  const item = tabayyunQuestions[index];

  $("#tabayyunArea").innerHTML = `
    <span class="eyebrow">PERTANYAAN ${index + 1} DARI 3</span>
    <h3>${item.q}</h3>

    ${item.a.map((answer, i) => `
      <button class="secondary-btn option-btn" data-tab-answer="${i}">
        ${answer}
      </button>
    `).join("")}

    <div id="tabayyunResult"></div>
  `;

  document.querySelectorAll("[data-tab-answer]").forEach(button => {
    button.addEventListener("click", () => {
      const correct = Number(button.dataset.tabAnswer) === item.correct;

      $("#tabayyunResult").innerHTML = `
        <div class="result ${correct ? "good" : "warning"}">
          <strong>${correct ? "Benar!" : "Belum tepat."}</strong>
          <p>${item.why}</p>

          ${index < 2
            ? `<button class="action-btn" id="nextTab">Pertanyaan Berikutnya</button>`
            : `<button class="action-btn" id="finishTab">Selesai</button>`}
        </div>
      `;

      document.querySelectorAll("[data-tab-answer]").forEach(b => b.disabled = true);

      if (correct) completeActivity();

      $("#nextTab")?.addEventListener("click", () => showTabayyun(index + 1));
      $("#finishTab")?.addEventListener("click", closePanel);
    });
  });
}

/* ==================================
   FITUR 8: BANTU KORBAN
================================== */

function renderDarurat() {
  openPanel("Panduan Membantu Korban", `
    <div class="panel-card">
      <h3>Jika menemukan penyebaran aib seseorang</h3>

      <ol>
        <li>Jangan ikut membagikan konten tersebut.</li>
        <li>Jangan menyebarkan ulang konten yang mempermalukan korban.</li>
        <li>Dukung orang yang terdampak tanpa menyalahkan.</li>
        <li>Gunakan fitur laporkan pada platform jika diperlukan.</li>
        <li>Mintalah bantuan orang dewasa tepercaya jika situasinya serius.</li>
      </ol>

      <div class="result good">
        Membantu korban bukan berarti ikut menyebarkan ceritanya.
      </div>
    </div>
  `);
}

/* ==================================
   FITUR 9: REFLEKSI DIRI
================================== */

const reflectionQuestions = [
  "Saya memeriksa kebenaran informasi sebelum membagikannya.",
  "Saya meminta izin sebelum mengunggah foto orang lain.",
  "Saya menghindari komentar yang menghina.",
  "Saya tidak menyebarkan percakapan pribadi.",
  "Saya menjaga kehormatan orang lain di media sosial."
];

function renderRefleksi() {
  openPanel("Refleksi Diri", `
    <div class="panel-card">
      <h3>Evaluasi kebiasaan digitalmu</h3>

      <div id="reflectionList">
        ${reflectionQuestions.map((question, i) => `
          <label class="field-label">${i + 1}. ${question}</label>
          <select class="field reflection-select">
            <option value="">Pilih jawaban</option>
            <option value="2">Sering</option>
            <option value="1">Kadang-kadang</option>
            <option value="0">Belum terbiasa</option>
          </select>
        `).join("")}
      </div>

      <button class="action-btn" id="checkReflection">
        Lihat Hasil Refleksi
      </button>

      <div id="reflectionResult"></div>
    </div>
  `);

  $("#checkReflection").addEventListener("click", () => {
    const values = [...document.querySelectorAll(".reflection-select")]
      .map(item => item.value);

    if (values.some(value => value === "")) {
      return notify("Jawab semua pertanyaan terlebih dahulu.");
    }

    const score = values.reduce((sum, value) => sum + Number(value), 0);

    const message = score >= 8
      ? "Kebiasaan digitalmu sudah menunjukkan perhatian yang baik."
      : score >= 5
        ? "Kamu sudah memulai kebiasaan baik. Terus tingkatkan."
        : "Masih ada kebiasaan yang bisa diperbaiki.";

    $("#reflectionResult").innerHTML = `
      <div class="result good">
        <strong>Hasil refleksi: ${score} dari 10</strong>
        <p>${message}</p>
        <small>Hasil ini untuk evaluasi pribadi.</small>
      </div>
    `;

    state.reflections++;
    completeActivity();
  });
}

/* ==================================
   FITUR 10: PENGINGAT SALAT
================================== */

const prayerNames = [
  "Subuh",
  "Zuhur",
  "Asar",
  "Magrib",
  "Isya"
];

let prayerTimes = {};

try {
  prayerTimes = JSON.parse(
    localStorage.getItem("jaga-prayer-times") || "{}"
  );
} catch {
  prayerTimes = {};
}

let prayerEnabled =
  localStorage.getItem("jaga-prayer-enabled") === "true";

function renderSalat() {
  const currentTimes = prayerNames.map(name => ({
    name,
    time: prayerTimes[name] || ""
  }));

  openPanel("Pengingat Salat", `
    <div class="panel-card">
      <h3>🕌 Jadwal Salat Harian</h3>
      <p>Masukkan jadwal salat sesuai daerahmu dan sumber jadwal yang tepercaya.</p>

      <div class="prayer-list">
        ${currentTimes.map(item => `
          <div class="prayer-item">
            <strong>${item.name}</strong>
            <span>${item.time || "--:--"}</span>
          </div>
        `).join("")}
      </div>

      <div class="prayer-next" id="nextPrayer">
        Memeriksa waktu salat berikutnya...
      </div>

      <div class="prayer-settings">
        <h3>Atur Jadwal Salat</h3>

        ${prayerNames.map(name => `
          <label class="field-label" for="time-${name}">
            Waktu ${name}
          </label>
          <input
            class="field prayer-input"
            type="time"
            id="time-${name}"
            value="${prayerTimes[name] || ""}"
          >
        `).join("")}

        <button class="action-btn" id="savePrayer">
          Simpan Jadwal
        </button>

        <button class="secondary-btn" id="enablePrayer">
          ${prayerEnabled ? "Matikan Pengingat" : "Aktifkan Pengingat"}
        </button>
      </div>

      <div class="result" id="prayerStatus">
        ${prayerEnabled
          ? "Pengingat sedang diaktifkan. Browser harus tetap berjalan agar pemeriksaan waktunya berlangsung."
          : "Pengingat belum diaktifkan."}
      </div>

      <p><small>Notifikasi membutuhkan izin browser. Pengingat tidak dijamin bekerja ketika browser ditutup atau perangkat tidak aktif.</small></p>
    </div>
  `);

  $("#savePrayer").addEventListener("click", () => {
    const newTimes = {};

    for (const name of prayerNames) {
      newTimes[name] = $(`#time-${name}`).value;
    }

    if (Object.values(newTimes).some(value => !value)) {
      return notify("Lengkapi semua jadwal salat terlebih dahulu.");
    }

    prayerTimes = newTimes;

    localStorage.setItem(
      "jaga-prayer-times",
      JSON.stringify(prayerTimes)
    );

    showNextPrayer();
    renderPrayerCards();

    notify("Jadwal salat berhasil disimpan.");
    completeActivity();
  });

  $("#enablePrayer").addEventListener("click", async () => {
    if (prayerEnabled) {
      prayerEnabled = false;
      localStorage.setItem("jaga-prayer-enabled", "false");
      renderSalat();
      notify("Pengingat salat dimatikan.");
      return;
    }

    if (!("Notification" in window)) {
      return notify("Browser tidak mendukung notifikasi.");
    }

    if (prayerNames.some(name => !prayerTimes[name])) {
      return notify("Simpan jadwal salat terlebih dahulu.");
    }

    try {
      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        return notify("Izin notifikasi belum diberikan.");
      }

      prayerEnabled = true;

      localStorage.setItem("jaga-prayer-enabled", "true");

      renderSalat();
      notify("Pengingat salat berhasil diaktifkan.");
    } catch {
      notify("Pengingat tidak dapat diaktifkan pada browser ini.");
    }
  });

  showNextPrayer();
}

function renderPrayerCards() {
  const list = document.querySelector(".prayer-list");
  if (!list) return;

  list.innerHTML = prayerNames.map(name => `
    <div class="prayer-item">
      <strong>${name}</strong>
      <span>${prayerTimes[name] || "--:--"}</span>
    </div>
  `).join("");
}

function showNextPrayer() {
  const box = $("#nextPrayer");
  if (!box) return;

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const upcoming = prayerNames
    .map(name => {
      const time = prayerTimes[name];

      if (!time) return null;

      const [hours, minutes] = time.split(":").map(Number);

      return {
        name,
        time,
        minutes: hours * 60 + minutes
      };
    })
    .filter(item => item && item.minutes > currentMinutes)
    .sort((a, b) => a.minutes - b.minutes);

  if (upcoming.length) {
    box.innerHTML = `
      Salat berikutnya
      <strong>${upcoming[0].name} • ${upcoming[0].time}</strong>
    `;
  } else if (prayerNames.every(name => prayerTimes[name])) {
    box.innerHTML = `
      Jadwal berikutnya adalah
      <strong>Subuh pada hari berikutnya</strong>
    `;
  } else {
    box.textContent = "Silakan lengkapi jadwal salat terlebih dahulu.";
  }
}

function checkPrayerReminder() {
  if (!prayerEnabled) return;
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const now = new Date();

  const currentTime =
    `${String(now.getHours()).padStart(2, "0")}:` +
    `${String(now.getMinutes()).padStart(2, "0")}`;

  for (const name of prayerNames) {
    if (prayerTimes[name] !== currentTime) continue;

    const key = `jaga-notified-${now.toDateString()}-${name}`;

    if (localStorage.getItem(key)) continue;

    new Notification(`Waktu Salat ${name}`, {
      body: `Sudah masuk waktu salat ${name}. Mari tunaikan ibadah.`,
      icon: "./icon.svg"
    });

    localStorage.setItem(key, "true");
  }
}

/* Pemeriksaan waktu setiap 15 detik selama halaman terbuka */
setInterval(checkPrayerReminder, 15000);

/* ==================================
   PEMASANGAN PWA
================================== */

let installPrompt = null;
const installButton = $("#installBtn");

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) {
    notify("Gunakan menu browser untuk memasang aplikasi jika tersedia.");
    return;
  }

  installPrompt.prompt();
  await installPrompt.userChoice;

  installPrompt = null;
  installButton.hidden = true;
});

window.addEventListener("appinstalled", () => {
  notify("JAGA berhasil dipasang!");
  installButton.hidden = true;
});

/* ==================================
   SERVICE WORKER
================================== */

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.error("Service worker gagal:", error));
  });
}

/* ==================================
   MULAI APLIKASI
================================== */

updateProgress();
