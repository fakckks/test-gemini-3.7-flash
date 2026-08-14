// High-Precision Time Engine with Dual Timezone, Smooth Sweeping Hands & Complications
export class TimeEngine {
  constructor(options = {}) {
    this.tz1Iana = options.tz1Iana || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris';
    this.tz2Iana = options.tz2Iana || 'Asia/Tokyo';
    this.isSmooth = options.isSmooth !== undefined ? options.isSmooth : true;
    this.isManual = false;
    this.manualDate = new Date();
    this.manualOffsetMs = 0; // difference when manual time is scrubbed
    this.speedMultiplier = 1; // can fast forward time
    this.lastRealTimestamp = performance.now();
    this.simulatedTimeMs = Date.now();
  }

  setTimezone1(iana) {
    this.tz1Iana = iana;
  }

  setTimezone2(iana) {
    this.tz2Iana = iana;
  }

  setSmoothMode(enabled) {
    this.isSmooth = enabled;
  }

  setManualTime(dateOrTimestamp) {
    this.isManual = true;
    this.simulatedTimeMs = typeof dateOrTimestamp === 'number' ? dateOrTimestamp : dateOrTimestamp.getTime();
    this.lastRealTimestamp = performance.now();
  }

  setLiveMode() {
    this.isManual = false;
    this.speedMultiplier = 1;
  }

  setSpeedMultiplier(speed) {
    this.speedMultiplier = speed;
  }

  // Get current timestamp taking into account live/manual/fast-forward simulation
  getCurrentTimestamp() {
    const nowPerf = performance.now();
    const dt = nowPerf - this.lastRealTimestamp;
    this.lastRealTimestamp = nowPerf;

    if (!this.isManual && this.speedMultiplier === 1) {
      return Date.now();
    } else {
      this.simulatedTimeMs += dt * this.speedMultiplier;
      return this.simulatedTimeMs;
    }
  }

  // Extract decomposed time parts in a specific IANA timezone
  getTimeParts(iana, timestamp = this.getCurrentTimestamp()) {
    try {
      const date = new Date(timestamp);
      
      // Use Intl.DateTimeFormat with high precision
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: iana,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hour12: false
      });

      const parts = formatter.formatToParts(date);
      const map = {};
      for (const p of parts) {
        map[p.type] = p.value;
      }

      const hours = parseInt(map.hour, 10) % 24;
      const minutes = parseInt(map.minute, 10);
      const seconds = parseInt(map.second, 10);
      const milliseconds = date.getMilliseconds();
      const day = parseInt(map.day, 10);
      const month = parseInt(map.month, 10);
      const year = parseInt(map.year, 10);
      const weekday = map.weekday ? map.weekday.toUpperCase() : 'MON';

      // Full weekday name
      const fullWeekdayFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: iana,
        weekday: 'long'
      });
      const fullWeekday = fullWeekdayFormatter.format(date).toUpperCase();

      // Timezone abbreviation / offset
      const tzFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: iana,
        timeZoneName: 'shortOffset'
      });
      const tzParts = tzFormatter.formatToParts(date);
      const offsetPart = tzParts.find(p => p.type === 'timeZoneName');
      const offsetString = offsetPart ? offsetPart.value : 'UTC';

      return {
        hours,
        minutes,
        seconds,
        milliseconds,
        day,
        month,
        year,
        weekday,
        fullWeekday,
        offsetString,
        dateObj: date
      };
    } catch (e) {
      console.warn('Timezone calculation error for:', iana, e);
      const d = new Date(timestamp);
      return {
        hours: d.getHours(),
        minutes: d.getMinutes(),
        seconds: d.getSeconds(),
        milliseconds: d.getMilliseconds(),
        day: d.getDate(),
        month: d.getMonth() + 1,
        year: d.getFullYear(),
        weekday: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()],
        fullWeekday: ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'][d.getDay()],
        offsetString: 'UTC',
        dateObj: d
      };
    }
  }

  // Calculate angles for watch hands (in radians, 0 = 12 o'clock, clockwise)
  getWatchAngles() {
    const timestamp = this.getCurrentTimestamp();
    const t1 = this.getTimeParts(this.tz1Iana, timestamp);
    const t2 = this.getTimeParts(this.tz2Iana, timestamp);

    // Continuous fractional values
    const msFraction = this.isSmooth ? t1.milliseconds / 1000 : 0;
    const smoothSecond = t1.seconds + msFraction;
    const smoothMinute = t1.minutes + smoothSecond / 60;
    const smoothHour12 = (t1.hours % 12) + smoothMinute / 60;
    const smoothHour24 = t1.hours + smoothMinute / 60;

    // Timezone 2 smooth hour in 24-hour scale
    const msFraction2 = this.isSmooth ? t2.milliseconds / 1000 : 0;
    const smoothSecond2 = t2.seconds + msFraction2;
    const smoothMinute2 = t2.minutes + smoothSecond2 / 60;
    const smoothHour24_tz2 = t2.hours + smoothMinute2 / 60;
    const smoothHour12_tz2 = (t2.hours % 12) + smoothMinute2 / 60;

    // Standard watch angles (clockwise, 12 o'clock is 0 rad)
    // In 3D space, rotation around Z axis is negative for clockwise
    const secondAngle = (smoothSecond / 60) * Math.PI * 2;
    const minuteAngle = (smoothMinute / 60) * Math.PI * 2;
    const hourAngle = (smoothHour12 / 12) * Math.PI * 2;

    // GMT Hand angle (aligned with 12 Above, 3 Right, 6 Below, 21 Left bezel)
    const gmtHandAngle = (smoothHour12_tz2 / 12) * Math.PI * 2;

    // Subdial 24-hour angle (for 6 o'clock dual timezone subdial)
    const subdial24Angle = (smoothHour24_tz2 / 24) * Math.PI * 2;

    // Subdial 12-hour dual timezone hands
    const subdialHourAngle = (smoothHour12_tz2 / 12) * Math.PI * 2;
    const subdialMinuteAngle = (smoothMinute2 / 60) * Math.PI * 2;

    // Day / Night indicator disc angle (0 = Midnight / Moon, PI = Noon / Sun)
    const dayNightAngle = (smoothHour24_tz2 / 24) * Math.PI * 2;

    return {
      t1,
      t2,
      angles: {
        second: secondAngle,
        minute: minuteAngle,
        hour: hourAngle,
        gmt: gmtHandAngle,
        subdial24: subdial24Angle,
        subdialHour: subdialHourAngle,
        subdialMinute: subdialMinuteAngle,
        dayNight: dayNightAngle
      },
      raw: {
        smoothSecond,
        smoothMinute,
        smoothHour12,
        smoothHour24,
        smoothHour24_tz2
      }
    };
  }

  // Calculate time difference between timezone 1 and timezone 2
  getTimeDifference() {
    const timestamp = this.getCurrentTimestamp();
    const t1 = this.getTimeParts(this.tz1Iana, timestamp);
    const t2 = this.getTimeParts(this.tz2Iana, timestamp);

    // Approximate hours difference
    const diffMinutes = (t2.hours * 60 + t2.minutes) - (t1.hours * 60 + t1.minutes);
    const diffHours = (diffMinutes / 60);

    let formattedDiff = '';
    if (diffHours === 0) {
      formattedDiff = 'Same Time';
    } else if (diffHours > 0) {
      formattedDiff = `+${diffHours.toFixed(1).replace('.0', '')}h ahead`;
    } else {
      formattedDiff = `${diffHours.toFixed(1).replace('.0', '')}h behind`;
    }

    return {
      diffHours,
      formattedDiff,
      t1,
      t2
    };
  }
}
