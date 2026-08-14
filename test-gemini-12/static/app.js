/**
 * Panda Fact Engine — Client Application Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const factText = document.getElementById("factText");
  const factTopic = document.getElementById("factTopic");
  const factPromptText = document.getElementById("factPromptText");
  const generationType = document.getElementById("generationType");
  const latencyBadge = document.getElementById("latencyBadge");
  const generateBtn = document.getElementById("generateBtn");
  const refreshIcon = document.getElementById("refreshIcon");
  const copyBtn = document.getElementById("copyBtn");
  const copyLabel = document.getElementById("copyLabel");
  const speakBtn = document.getElementById("speakBtn");
  const topicChips = document.querySelectorAll(".chip");
  const historyGrid = document.getElementById("historyGrid");
  const historyCount = document.getElementById("historyCount");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");
  const modelStatusText = document.getElementById("modelStatusText");
  
  // Stats Modal Elements
  const statsBtn = document.getElementById("statsBtn");
  const statsModal = document.getElementById("statsModal");
  const closeStatsBtn = document.getElementById("closeStatsBtn");
  const statDatasetSize = document.getElementById("statDatasetSize");
  const statLossStart = document.getElementById("statLossStart");
  const statLossFinal = document.getElementById("statLossFinal");

  let currentTopic = "all";
  let isFetching = false;
  let history = [];
  let speechSynth = window.speechSynthesis;
  let currentUtterance = null;

  // 1. Fetch Fact Function
  async function fetchFact() {
    if (isFetching) return;
    isFetching = true;

    // Visual loading state
    factText.classList.add("updating");
    refreshIcon.classList.add("is-spinning");
    generateBtn.disabled = true;

    try {
      const url = currentTopic === "all" 
        ? "/api/fact" 
        : `/api/fact?topic=${encodeURIComponent(currentTopic)}`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const data = await response.json();
      
      // Update UI with newly generated fact
      factText.textContent = data.fact;
      factTopic.textContent = data.topic;
      factPromptText.textContent = data.prompt;
      generationType.textContent = data.is_live_generation ? "Gemma 2 2B Live" : "Dataset Pool";
      latencyBadge.textContent = `⚡ ${data.latency_ms}ms`;
      
      if (data.is_live_generation) {
        modelStatusText.textContent = "Gemma 2 2B Active";
      }

      // Add to Session History
      addToHistory(data);

      // Stop speech if running from previous fact
      if (speechSynth && speechSynth.speaking) {
        speechSynth.cancel();
      }

    } catch (err) {
      console.error("Failed to load panda fact:", err);
      factText.textContent = "Giant pandas spend up to 14 hours every day eating bamboo and consume over 12 kilograms daily!";
      factTopic.textContent = "Diet & Bamboo";
      latencyBadge.textContent = "Offline";
    } finally {
      factText.classList.remove("updating");
      refreshIcon.classList.remove("is-spinning");
      generateBtn.disabled = false;
      isFetching = false;
    }
  }

  // 2. Add to Session History
  function addToHistory(item) {
    // Avoid immediate duplicate
    if (history.length > 0 && history[0].fact === item.fact) return;

    history.unshift({
      ...item,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    });

    renderHistory();
  }

  function renderHistory() {
    historyCount.textContent = history.length;
    historyGrid.innerHTML = "";

    history.forEach(item => {
      const el = document.createElement("div");
      el.className = "history-item";
      el.innerHTML = `
        <div>
          <span class="history-topic">${item.topic}</span>
          <p class="history-text">${item.fact}</p>
        </div>
        <div class="history-meta">Generated at ${item.time} &bull; ${item.latency_ms}ms</div>
      `;
      historyGrid.appendChild(el);
    });
  }

  // 3. Topic Filter Chips
  topicChips.forEach(chip => {
    chip.addEventListener("click", () => {
      topicChips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      currentTopic = chip.dataset.topic;
      fetchFact();
    });
  });

  // 4. Generate Button Click
  generateBtn.addEventListener("click", fetchFact);

  // 5. Spacebar Shortcut
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA" && !statsModal.open) {
      e.preventDefault();
      fetchFact();
    }
  });

  // 6. Copy to Clipboard
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(factText.textContent);
      copyLabel.textContent = "Copied!";
      copyBtn.style.color = "#254d3b";
      copyBtn.style.borderColor = "#254d3b";
      setTimeout(() => {
        copyLabel.textContent = "Copy";
        copyBtn.style.color = "";
        copyBtn.style.borderColor = "";
      }, 1800);
    } catch (err) {
      console.warn("Clipboard access denied", err);
    }
  });

  // 7. Text to Speech
  speakBtn.addEventListener("click", () => {
    if (!speechSynth) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    if (speechSynth.speaking) {
      speechSynth.cancel();
      return;
    }

    currentUtterance = new SpeechSynthesisUtterance(factText.textContent);
    currentUtterance.rate = 1.0;
    currentUtterance.pitch = 1.0;
    speechSynth.speak(currentUtterance);
  });

  // 8. Clear History
  clearHistoryBtn.addEventListener("click", () => {
    history = [];
    renderHistory();
  });

  // 9. Stats Modal
  async function loadStats() {
    try {
      const res = await fetch("/api/stats");
      if (res.ok) {
        const stats = await res.json();
        if (stats.dataset_size) statDatasetSize.textContent = stats.dataset_size;
        if (stats.train_loss_start) statLossStart.textContent = stats.train_loss_start.toFixed(3);
        if (stats.train_loss_final) statLossFinal.textContent = stats.train_loss_final.toFixed(3);
      }
    } catch (e) {
      console.warn("Could not fetch stats:", e);
    }
  }

  statsBtn.addEventListener("click", () => {
    loadStats();
    statsModal.showModal();
  });

  closeStatsBtn.addEventListener("click", () => {
    statsModal.close();
  });

  statsModal.addEventListener("click", (e) => {
    if (e.target === statsModal) {
      statsModal.close();
    }
  });

  // 10. Initial Fact on Page Load
  fetchFact();
  loadStats();
});
