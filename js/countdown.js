/**
 * Live Countdown & Calendar Export Module for Mazin & Fatima's Engagement
 * Target: Friday, December 11, 2026 at 6:30 PM (Asia/Baghdad, UTC+03:00)
 */
(function (global) {
  'use strict';

  const EVENT_TARGET_ISO = '2026-12-11T18:30:00+03:00';
  const EVENT_TARGET_MS = Date.parse(EVENT_TARGET_ISO);

  const EVENT_CONFIG = {
    title: 'ئاهەنگی مارەبڕین و ختۆبەی مازن و فاتیمە',
    location: 'هۆڵی شاهان، هەولێر، کوردستان',
    description:
      'بە خۆشحاڵییەوە بانگێشتتان دەکەین بۆ مەراسیمی مارەبڕین و ختۆبەی مازن و فاتیمە لە ڕۆژی هەینی ١١ی کانوونی یەکەمی ٢٠٢٦، کاتژمێر ٦:٣٠ی ئێوارە لە هۆڵی شاهان - هەولێر.',
    mapsQuery: 'هۆڵی شاهان هەولێر',
  };

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  class CountdownController {
    constructor(elements) {
      this.els = elements;
      this.timerId = null;
      this.prevValues = {};
    }

    start() {
      this._tick();
      this.timerId = setInterval(() => this._tick(), 1000);
    }

    stop() {
      if (this.timerId) clearInterval(this.timerId);
    }

    _updateUnit(key, el, ringEl, value, maxVal) {
      const text = pad2(value);
      if (el && this.prevValues[key] !== text) {
        el.textContent = text;
        el.classList.remove('tick-pop');
        void el.offsetWidth;
        el.classList.add('tick-pop');
        this.prevValues[key] = text;
      }
      if (ringEl) {
        const circumference = 2 * Math.PI * 44; // r=44 in SVG
        const ratio = Math.min(1, Math.max(0, value / maxVal));
        ringEl.style.strokeDashoffset = String(circumference * (1 - ratio));
      }
    }

    _tick() {
      const now = Date.now();
      const diff = EVENT_TARGET_MS - now;

      if (diff <= 0) {
        if (this.els.liveWrap) this.els.liveWrap.classList.add('is-hidden');
        if (this.els.arrivedNote) this.els.arrivedNote.classList.remove('is-hidden');
        this._updateUnit('days', this.els.days, this.els.ringDays, 0, 30);
        this._updateUnit('hours', this.els.hours, this.els.ringHours, 0, 24);
        this._updateUnit('minutes', this.els.minutes, this.els.ringMinutes, 0, 60);
        this._updateUnit('seconds', this.els.seconds, this.els.ringSeconds, 0, 60);
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      this._updateUnit('days', this.els.days, this.els.ringDays, days, Math.max(30, days));
      this._updateUnit('hours', this.els.hours, this.els.ringHours, hours, 24);
      this._updateUnit('minutes', this.els.minutes, this.els.ringMinutes, minutes, 60);
      this._updateUnit('seconds', this.els.seconds, this.els.ringSeconds, seconds, 60);
    }
  }

  function downloadICS() {
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Mazin & Fatima//Engagement Invitation//CKB',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:mazin-fatima-20261211@wedding-invitation',
      'DTSTAMP:20261205T120000Z',
      'DTSTART:20261211T153000Z',
      'DTEND:20261211T193000Z',
      `SUMMARY:${EVENT_CONFIG.title}`,
      `LOCATION:${EVENT_CONFIG.location}`,
      `DESCRIPTION:${EVENT_CONFIG.description}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ];
    const blob = new Blob([icsLines.join('\r\n')], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mazin-fatima-xtoba-2026-12-11.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getGoogleCalendarUrl() {
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: EVENT_CONFIG.title,
      dates: '20261211T153000Z/20261211T193000Z',
      details: EVENT_CONFIG.description,
      location: EVENT_CONFIG.location,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  global.InvitationCalendar = {
    EVENT_CONFIG,
    EVENT_TARGET_ISO,
    CountdownController,
    downloadICS,
    getGoogleCalendarUrl,
  };
})(window);
