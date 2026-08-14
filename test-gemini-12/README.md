# 🐼 Panda Fact Engine — Gemma 2 2B Local

A fully local AI application that fine-tunes Google's **Gemma 2 2B** on a curated dataset of Giant Panda facts, served through an interactive Web UI that generates a fresh fact on every refresh.

## 🚀 Features

- **Dataset Generation**: High-quality dataset covering panda biology, bamboo digestion, pseudo-thumb anatomy, cub development, Qinling subspecies, scent marking, and conservation milestones.
- **LoRA Fine-Tuning Pipeline**: Parameter-Efficient Fine-Tuning (PEFT) on Gemma 2 2B targeting attention projection layers (`q_proj`, `v_proj`, `k_proj`, `o_proj`).
- **Interactive Local Web UI**:
  - Automatically fetches & generates a new fact on page load/refresh.
  - Topic category filters (Anatomy, Diet, Cubs, Evolution, Behavior, Conservation).
  - Spacebar keyboard shortcut for instant generation.
  - Native Text-to-Speech (read fact aloud).
  - One-click copy to clipboard.
  - Real-time latency and token generation metrics.
  - Session history of all discovered facts.
  - Architecture & training stats modal.
- **100% Local & On-Device**: Runs completely on your machine without external API dependencies.

---

## 🛠️ Project Structure

```
├── data/
│   ├── panda_facts.jsonl     # Generated fine-tuning dataset
│   └── training_stats.json   # LoRA training metrics & loss curves
├── static/
│   ├── index.html            # Web UI markup
│   ├── style.css             # Vanilla CSS design system
│   └── app.js                # Frontend client logic & speech API
├── generate_dataset.py       # Dataset generator script
├── finetune.py               # LoRA / PEFT fine-tuning script
├── inference.py              # Inference engine & prompt formatter
├── server.py                 # FastAPI backend server
├── test_system.py            # Automated system verification tests
└── start.sh                  # Quick start script
```

---

## ⚡ Quick Start

### 1. Launch the Web UI
```bash
./start.sh
```
Open **`http://127.0.0.1:8000`** in your web browser.

### 2. Fine-Tune the Gemma 2 2B Model
To run or re-run LoRA fine-tuning on the panda dataset:
```bash
.venv/bin/python finetune.py
```

### 3. Run Automated Tests
```bash
.venv/bin/python test_system.py
```
