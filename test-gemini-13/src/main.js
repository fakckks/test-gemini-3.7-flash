import { createIcons, icons } from 'lucide';
import { WatchScene } from './scene/WatchScene.js';
import { WatchModel } from './watch/WatchModel.js';
import { TimeEngine } from './clock/timeEngine.js';
import { TIMEZONE_LIST, getTimezoneByIana } from './clock/timezones.js';
import { EscapementAudio } from './audio/escapementSound.js';

class WatchApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    
    // Core systems
    this.sceneManager = new WatchScene(this.container);
    this.watchModel = new WatchModel();
    this.sceneManager.scene.add(this.watchModel.group);

    // Initial timezones (Local vs Tokyo or Geneva vs Tokyo)
    const localIana = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris';
    this.timeEngine = new TimeEngine({
      tz1Iana: localIana,
      tz2Iana: 'Asia/Tokyo',
      isSmooth: true
    });

    this.audioEngine = new EscapementAudio();

    // App state
    this.activeTimezoneTarget = 't1'; // 't1' or 't2' for timezone modal
    this.speedMultipliers = [1, 5, 60, 1440];
    this.currentSpeedIdx = 0;
    this.isLumeMode = false;
    this.isStandActive = false;
    this.lightingPresets = ['boutique', 'studio', 'golden', 'cyber'];
    this.currentLightIdx = 0;

    this.initUI();
    this.initEvents();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initUI() {
    // Initialize Lucide icons
    createIcons({ icons });

    // Update initial timezone labels
    this.updateTimezoneUI();
  }

  updateTimezoneUI() {
    const tz1Info = getTimezoneByIana(this.timeEngine.tz1Iana);
    const tz2Info = getTimezoneByIana(this.timeEngine.tz2Iana);

    const t1CityElem = document.getElementById('t1-city-name');
    const t2CityElem = document.getElementById('t2-city-name');

    if (t1CityElem) t1CityElem.textContent = tz1Info.city;
    if (t2CityElem) t2CityElem.textContent = tz2Info.city;
  }

  initEvents() {
    // 1. Timezone Change Modals
    const t1Btn = document.getElementById('t1-change-btn');
    const t2Btn = document.getElementById('t2-change-btn');
    const tzModal = document.getElementById('tz-modal');
    const tzCloseBtn = document.getElementById('btn-close-tz-modal');
    const tzSearch = document.getElementById('tz-search');
    const tzModalTitle = document.getElementById('tz-modal-title');

    t1Btn.addEventListener('click', () => {
      this.activeTimezoneTarget = 't1';
      tzModalTitle.textContent = 'Select Primary Timezone (T1)';
      this.renderTimezoneList();
      tzModal.classList.add('open');
      tzSearch.value = '';
      tzSearch.focus();
    });

    t2Btn.addEventListener('click', () => {
      this.activeTimezoneTarget = 't2';
      tzModalTitle.textContent = 'Select Dual Timezone (T2)';
      this.renderTimezoneList();
      tzModal.classList.add('open');
      tzSearch.value = '';
      tzSearch.focus();
    });

    tzCloseBtn.addEventListener('click', () => {
      tzModal.classList.remove('open');
    });

    tzModal.addEventListener('click', (e) => {
      if (e.target === tzModal) {
        tzModal.classList.remove('open');
      }
    });

    tzSearch.addEventListener('input', (e) => {
      this.renderTimezoneList(e.target.value);
    });

    // 2. Camera Preset Pills
    const camButtons = document.querySelectorAll('.preset-pill');
    camButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        camButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const camPreset = btn.getAttribute('data-cam');
        this.sceneManager.setCameraPreset(camPreset);
      });
    });

    // 3. Live Sync vs Time Travel Scrubber
    const liveBtn = document.getElementById('btn-live-toggle');
    const liveLabel = document.getElementById('live-label');
    const timeScrubber = document.getElementById('time-scrubber');

    liveBtn.addEventListener('click', () => {
      if (this.timeEngine.isManual) {
        this.timeEngine.setLiveMode();
        liveBtn.classList.add('live');
        liveLabel.textContent = 'LIVE SYNC';
      } else {
        // Switch to manual mode
        this.timeEngine.setManualTime(Date.now());
        liveBtn.classList.remove('live');
        liveLabel.textContent = 'MANUAL';
      }
    });

    timeScrubber.addEventListener('input', (e) => {
      const totalSeconds = parseInt(e.target.value, 10);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      const d = new Date();
      d.setHours(hours, minutes, seconds, 0);

      this.timeEngine.setManualTime(d);
      liveBtn.classList.remove('live');
      liveLabel.textContent = 'MANUAL';
    });

    // 4. Speed Multiplier Fast Forward
    const speedBtn = document.getElementById('btn-speed-toggle');
    const speedLabel = document.getElementById('speed-label');
    speedBtn.addEventListener('click', () => {
      this.currentSpeedIdx = (this.currentSpeedIdx + 1) % this.speedMultipliers.length;
      const speed = this.speedMultipliers[this.currentSpeedIdx];
      this.timeEngine.setSpeedMultiplier(speed);
      speedLabel.textContent = `${speed}x`;
      if (speed > 1 && !this.timeEngine.isManual) {
        liveBtn.classList.remove('live');
        liveLabel.textContent = 'SIMULATING';
      }
    });

    // 5. Escapement Sound Controls
    const soundBtn = document.getElementById('btn-sound-toggle');
    const soundIcon = document.getElementById('sound-icon');
    const volumeSlider = document.getElementById('sound-volume');

    soundBtn.addEventListener('click', () => {
      const isSoundOn = this.audioEngine.toggle();
      if (isSoundOn) {
        soundBtn.classList.add('active');
        soundIcon.setAttribute('data-lucide', 'volume-2');
      } else {
        soundBtn.classList.remove('active');
        soundIcon.setAttribute('data-lucide', 'volume-x');
      }
      createIcons({ icons });
    });

    volumeSlider.addEventListener('input', (e) => {
      this.audioEngine.setVolume(parseFloat(e.target.value));
    });

    // 6. Left Side Quick Action Buttons
    const lumeBtn = document.getElementById('btn-toggle-lume');
    lumeBtn.addEventListener('click', () => {
      this.isLumeMode = !this.isLumeMode;
      this.watchModel.setLumeMode(this.isLumeMode);
      if (this.isLumeMode) {
        lumeBtn.classList.add('lume-active');
        this.sceneManager.setLightingMode('lume');
      } else {
        lumeBtn.classList.remove('lume-active');
        this.sceneManager.setLightingMode(this.lightingPresets[this.currentLightIdx]);
      }
    });

    const sweepBtn = document.getElementById('btn-toggle-sweep');
    sweepBtn.addEventListener('click', () => {
      const newMode = !this.timeEngine.isSmooth;
      this.timeEngine.setSmoothMode(newMode);
      sweepBtn.classList.toggle('active', newMode);
    });
    sweepBtn.classList.add('active'); // Default smooth

    const standBtn = document.getElementById('btn-toggle-stand');
    standBtn.addEventListener('click', () => {
      this.isStandActive = !this.isStandActive;
      this.watchModel.toggleStand(this.isStandActive);
      standBtn.classList.toggle('active', this.isStandActive);
    });

    const resetViewBtn = document.getElementById('btn-reset-view');
    resetViewBtn.addEventListener('click', () => {
      this.sceneManager.setCameraPreset('front');
      camButtons.forEach(b => b.classList.remove('active'));
      const frontBtn = document.querySelector('.preset-pill[data-cam="front"]');
      if (frontBtn) frontBtn.classList.add('active');
    });

    // 7. Right Side Tool Buttons
    const customizerDrawer = document.getElementById('customizer-drawer');
    const customizerBtn = document.getElementById('btn-open-customizer');
    const closeCustomizerBtn = document.getElementById('btn-close-customizer');

    customizerBtn.addEventListener('click', () => {
      customizerDrawer.classList.toggle('open');
      customizerBtn.classList.toggle('active', customizerDrawer.classList.contains('open'));
    });

    closeCustomizerBtn.addEventListener('click', () => {
      customizerDrawer.classList.remove('open');
      customizerBtn.classList.remove('active');
    });

    const lightingCycleBtn = document.getElementById('btn-lighting-cycle');
    lightingCycleBtn.addEventListener('click', () => {
      if (this.isLumeMode) {
        this.isLumeMode = false;
        this.watchModel.setLumeMode(false);
        lumeBtn.classList.remove('lume-active');
      }
      this.currentLightIdx = (this.currentLightIdx + 1) % this.lightingPresets.length;
      const mode = this.lightingPresets[this.currentLightIdx];
      this.sceneManager.setLightingMode(mode);

      // Update active state in drawer
      document.querySelectorAll('[data-light]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-light') === mode);
      });
    });

    const autoRotateBtn = document.getElementById('btn-auto-rotate');
    autoRotateBtn.addEventListener('click', () => {
      const active = this.sceneManager.toggleAutoRotate();
      autoRotateBtn.classList.toggle('active', active);
    });

    // 8. Customizer Drawer Interactive Swatches
    // Case finish
    document.querySelectorAll('[data-case]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-case]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.watchModel.setCaseMaterial(btn.getAttribute('data-case'));
      });
    });

    // Dial color & style
    document.querySelectorAll('[data-dial]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-dial]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const color = btn.getAttribute('data-dial');
        const style = btn.getAttribute('data-style') || 'sunburst';
        this.watchModel.setDialColor(color, style);
      });
    });

    // Bezel theme
    document.querySelectorAll('[data-bezel]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-bezel]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.watchModel.setBezelTheme(btn.getAttribute('data-bezel'));
      });
    });

    // Strap
    document.querySelectorAll('[data-straptype]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-straptype]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const type = btn.getAttribute('data-straptype');
        const color = btn.getAttribute('data-strapcolor');
        this.watchModel.setStrapType(type);
        if (color) this.watchModel.setStrapColor(color);
      });
    });

    // Lighting Environment in drawer
    document.querySelectorAll('[data-light]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-light]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mode = btn.getAttribute('data-light');
        this.currentLightIdx = this.lightingPresets.indexOf(mode);
        this.sceneManager.setLightingMode(mode);
      });
    });
  }

  renderTimezoneList(query = '') {
    const listContainer = document.getElementById('tz-list-container');
    listContainer.innerHTML = '';

    const lower = query.toLowerCase().trim();
    const filtered = TIMEZONE_LIST.filter(tz => {
      return tz.name.toLowerCase().includes(lower) ||
             tz.city.toLowerCase().includes(lower) ||
             tz.region.toLowerCase().includes(lower) ||
             tz.iana.toLowerCase().includes(lower);
    });

    filtered.forEach(tz => {
      const item = document.createElement('button');
      item.className = 'tz-item';
      const isCurrent = (this.activeTimezoneTarget === 't1' && this.timeEngine.tz1Iana === tz.iana) ||
                        (this.activeTimezoneTarget === 't2' && this.timeEngine.tz2Iana === tz.iana);

      if (isCurrent) item.classList.add('active');

      const parts = this.timeEngine.getTimeParts(tz.iana);
      const timeStr = `${parts.hours.toString().padStart(2, '0')}:${parts.minutes.toString().padStart(2, '0')}`;

      item.innerHTML = `
        <div>
          <div class="tz-item-name">${tz.name}</div>
          <div class="tz-item-region">${tz.region} • ${parts.offsetString}</div>
        </div>
        <div class="tz-item-time">${timeStr}</div>
      `;

      item.addEventListener('click', () => {
        if (this.activeTimezoneTarget === 't1') {
          this.timeEngine.setTimezone1(tz.iana);
        } else {
          this.timeEngine.setTimezone2(tz.iana);
        }
        this.updateTimezoneUI();
        document.getElementById('tz-modal').classList.remove('open');
      });

      listContainer.appendChild(item);
    });
  }

  updateDigitalHUD() {
    const { t1, t2 } = this.timeEngine.getTimeDifference();
    const anglesData = this.timeEngine.getWatchAngles();

    // Primary Timezone T1
    const t1TimeElem = document.getElementById('t1-digital-time');
    const t1MsElem = document.getElementById('t1-digital-ms');
    const t1DateElem = document.getElementById('t1-date-str');
    const t1OffsetElem = document.getElementById('t1-offset-tag');

    if (t1TimeElem) {
      const h = t1.hours.toString().padStart(2, '0');
      const m = t1.minutes.toString().padStart(2, '0');
      const s = t1.seconds.toString().padStart(2, '0');
      t1TimeElem.textContent = `${h}:${m}:${s}`;
    }
    if (t1MsElem) {
      const ms = Math.floor(t1.milliseconds / 10).toString().padStart(2, '0');
      t1MsElem.textContent = `.${ms}`;
    }
    if (t1DateElem) {
      const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      t1DateElem.textContent = `${t1.weekday} ${t1.day} ${monthNames[t1.month - 1]} ${t1.year}`;
    }
    if (t1OffsetElem) {
      t1OffsetElem.textContent = t1.offsetString;
    }

    // Secondary Timezone T2
    const t2TimeElem = document.getElementById('t2-digital-time');
    const t2MsElem = document.getElementById('t2-digital-ms');
    const t2DateElem = document.getElementById('t2-date-str');
    const t2DiffElem = document.getElementById('t2-diff-tag');

    if (t2TimeElem) {
      const h2 = t2.hours.toString().padStart(2, '0');
      const m2 = t2.minutes.toString().padStart(2, '0');
      const s2 = t2.seconds.toString().padStart(2, '0');
      t2TimeElem.textContent = `${h2}:${m2}:${s2}`;
    }
    if (t2MsElem) {
      const ms2 = Math.floor(t2.milliseconds / 10).toString().padStart(2, '0');
      t2MsElem.textContent = `.${ms2}`;
    }
    if (t2DateElem) {
      const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      t2DateElem.textContent = `${t2.weekday} ${t2.day} ${monthNames[t2.month - 1]}`;
    }
    if (t2DiffElem) {
      const diffData = this.timeEngine.getTimeDifference();
      t2DiffElem.textContent = diffData.formattedDiff;
    }

    // Update scrubber slider if in live mode
    if (!this.timeEngine.isManual) {
      const totalSec = t1.hours * 3600 + t1.minutes * 60 + t1.seconds;
      const scrubber = document.getElementById('time-scrubber');
      if (scrubber && document.activeElement !== scrubber) {
        scrubber.value = totalSec;
      }
    }
  }

  animate(timestamp) {
    requestAnimationFrame(this.animate);

    const timeSeconds = timestamp * 0.001;

    // Update 3D watch model (hands, complications, rotor physics)
    if (this.watchModel) {
      const camZ = this.sceneManager.camera ? this.sceneManager.camera.position.z : 10;
      const isBackView = camZ < -1.0;
      if (this.watchModel.watchMovement) {
        this.watchModel.watchMovement.group.visible = isBackView;
      }
      const cameraRotY = this.sceneManager.camera ? this.sceneManager.camera.position.x : 0;
      this.watchModel.update(this.timeEngine, timeSeconds, cameraRotY);
    }

    // Update Digital HUD
    this.updateDigitalHUD();

    // Render Scene & Controls
    this.sceneManager.update();
  }
}

// Instantiate application once DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  window.watchApp = new WatchApp();
});
