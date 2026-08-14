/**
 * Apex Archer - Speedrun Leaderboard & Ranking System
 * Lowest time wins and climbs the leaderboard!
 */
class LeaderboardSystem {
  constructor() {
    this.storageKey = 'apex_archer_speedrun_records';
    this.sessionRecords = [];
    this.defaultRecords = [
      { id: 'def_1', name: 'RobinHood', time: 6.85, arrows: 4, bullseyes: 4, score: 40, date: 'Champion', isDefault: true },
      { id: 'def_2', name: 'Legolas', time: 7.42, arrows: 4, bullseyes: 3, score: 38, date: 'Master', isDefault: true },
      { id: 'def_3', name: 'Katniss', time: 8.95, arrows: 4, bullseyes: 2, score: 36, date: 'Pro', isDefault: true },
      { id: 'def_4', name: 'Hawkeye', time: 10.20, arrows: 5, bullseyes: 3, score: 37, date: 'Marksman', isDefault: true },
      { id: 'def_5', name: 'Cupid', time: 12.15, arrows: 5, bullseyes: 2, score: 34, date: 'Expert', isDefault: true },
      { id: 'def_6', name: 'GreenArrow', time: 14.50, arrows: 6, bullseyes: 1, score: 30, date: 'Archer', isDefault: true },
      { id: 'def_7', name: 'Artemis', time: 16.80, arrows: 6, bullseyes: 1, score: 28, date: 'Novice', isDefault: true }
    ];
    this.records = this.loadRecords();
    this.updateHUDBestRecord();
  }

  loadRecords() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return this.sortRecords(parsed);
        }
      }
    } catch (e) {
      console.warn("Error reading leaderboard:", e);
    }
    // Return default records
    return [...this.defaultRecords];
  }

  saveRecords() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.records));
    } catch (e) {
      console.warn("Error saving leaderboard:", e);
    }
  }

  sortRecords(records) {
    return records.sort((a, b) => {
      // Primary: Lowest time wins
      if (Math.abs(a.time - b.time) > 0.001) {
        return a.time - b.time;
      }
      // Secondary: Higher score / bullseyes
      return (b.score || 0) - (a.score || 0);
    });
  }

  // Get current best time record
  getBestRecord() {
    return this.records[0] || this.defaultRecords[0];
  }

  // Calculate projected rank for a given clear time
  calculateRank(time) {
    let rank = 1;
    for (const rec of this.records) {
      if (time > rec.time) {
        rank++;
      } else {
        break;
      }
    }
    return rank;
  }

  // Add new completed speedrun
  addRecord(name, time, arrows, bullseyes, score) {
    const newEntry = {
      id: 'rec_' + Date.now(),
      name: (name || 'Archer').trim().slice(0, 16),
      time: parseFloat(time.toFixed(2)),
      arrows: arrows,
      bullseyes: bullseyes,
      score: score,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isDefault: false
    };

    this.sessionRecords.push(newEntry);
    this.sessionRecords = this.sortRecords(this.sessionRecords);

    this.records.push(newEntry);
    this.records = this.sortRecords(this.records);

    // Keep top 25 records
    if (this.records.length > 25) {
      this.records = this.records.slice(0, 25);
    }

    this.saveRecords();
    this.updateHUDBestRecord();

    const rank = this.records.findIndex(r => r.id === newEntry.id) + 1;
    return {
      entry: newEntry,
      rank: rank,
      isNewNumberOne: rank === 1
    };
  }

  updateHUDBestRecord() {
    const best = this.getBestRecord();
    const timeEl = document.getElementById('hud-best-time');
    const holderEl = document.getElementById('hud-best-holder');
    if (timeEl && holderEl && best) {
      timeEl.textContent = this.formatTime(best.time);
      holderEl.textContent = best.name;
    }
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const centis = Math.floor((seconds * 100) % 100);
    if (mins > 0) {
      return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
    }
    return `${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}s`;
  }

  renderTable(tab = 'all-time', highlightId = null) {
    const tbody = document.getElementById('leaderboard-body');
    if (!tbody) return;

    tbody.innerHTML = '';
    const dataset = tab === 'session' ? this.sessionRecords : this.records;

    if (dataset.length === 0) {
      const row = document.createElement('tr');
      row.innerHTML = `<td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">No session runs yet! Complete a 4-target speedrun to see your records here.</td>`;
      tbody.appendChild(row);
      return;
    }

    dataset.forEach((rec, idx) => {
      const rank = idx + 1;
      const tr = document.createElement('tr');
      if (highlightId && rec.id === highlightId) {
        tr.classList.add('highlight-player');
      }

      let rankBadgeClass = 'rank-other';
      let rankText = `#${rank}`;
      if (rank === 1) { rankBadgeClass = 'rank-1'; rankText = '🥇 1'; }
      else if (rank === 2) { rankBadgeClass = 'rank-2'; rankText = '🥈 2'; }
      else if (rank === 3) { rankBadgeClass = 'rank-3'; rankText = '🥉 3'; }

      // Calculate accuracy: 4 / arrows
      const accuracy = Math.min(100, Math.round((4 / Math.max(4, rec.arrows)) * 100));

      tr.innerHTML = `
        <td><span class="rank-badge ${rankBadgeClass}">${rankText}</span></td>
        <td><strong>${this.escapeHTML(rec.name)}</strong></td>
        <td><span class="time-tag">${this.formatTime(rec.time)}</span></td>
        <td>${accuracy}% (${rec.bullseyes || 0} Bullseyes)</td>
        <td><span style="color: var(--text-muted); font-size: 11px;">${rec.date || 'Today'}</span></td>
      `;
      tbody.appendChild(tr);
    });
  }

  escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  resetLeaderboard() {
    this.records = [...this.defaultRecords];
    this.sessionRecords = [];
    localStorage.removeItem(this.storageKey);
    this.updateHUDBestRecord();
    this.renderTable('all-time');
  }
}

window.leaderboardSystem = new LeaderboardSystem();
