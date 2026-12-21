'use client';

import { useEffect, useState } from 'react';
import { profile } from '@/data/profile';

const slots = [750, 780, 810, 840, 870, 900, 960, 1110];
const day = 86400000;
const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' });
const month = format({ month: 'long', year: 'numeric' });
const weekday = format({ month: 'short', day: 'numeric', weekday: 'short' });
const fullDate = format({ dateStyle: 'full' });

function nextDate() {
  // Store calendar days as UTC midnights, using Kolkata's fixed UTC+05:30 offset.
  const next = (Math.floor((Date.now() + 330 * 60000) / day) + 1) * day;
  return new Date(next).getUTCDay() === 0 ? next + day : next;
}
function monthStart(stamp: number, shift = 0) {
  const date = new Date(stamp);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + shift, 1);
}
function slotLabel(minutes: number, clock24: boolean) {
  const h = Math.floor(minutes / 60);
  return (clock24 ? String(h).padStart(2, '0') : String(h % 12 || 12)) +
    ':' + String(minutes % 60).padStart(2, '0') + (clock24 ? '' : h < 12 ? ' AM' : ' PM');
}

export default function Booking() {
  const [minimum, setMinimum] = useState(0);
  const [selected, setSelected] = useState(0);
  const [slot, setSlot] = useState(slots[0]);
  const [clock24, setClock24] = useState(false);
  const [topic, setTopic] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    function refresh() {
      const first = nextDate();
      setMinimum(first);
      setSelected(current => Math.max(current, first));
    }
    let timer: number;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      refresh();
      setTopic(new URLSearchParams(location.search).get('topic')?.slice(0, 320) || '');
      window.addEventListener('focus', refresh);
      timer = window.setInterval(refresh, 60000);
    }, { rootMargin: '120% 0px' });
    observer.observe(document.getElementById('book')!);
    return () => {
      observer.disconnect();
      window.removeEventListener('focus', refresh);
      clearInterval(timer);
    };
  }, []);

  const start = monthStart(selected);
  const total = (monthStart(start, 1) - start) / day;
  const when = fullDate.format(selected) + ' at ' + slotLabel(slot, false) + ' IST';
  const message = 'Hi Sayed,\n\nCould we meet for 30 minutes on ' + when + '?\n\n' + topic.trim() + '\n\nThanks!';
  function changeMonth(delta: number) {
    let first = Math.max(minimum, monthStart(start, delta));
    if (new Date(first).getUTCDay() === 0) first += day;
    setSelected(first);
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const first = nextDate();
    if (selected < first) {
      setMinimum(first);
      setSelected(first);
      setFeedback('The day changed in India. Please check the new date.');
      return;
    }
    window.location.href = 'mailto:' + profile.email + '?subject=' + encodeURIComponent('30-minute call request') +
      '&body=' + encodeURIComponent(message);
    setFeedback('Send the draft in your email app. If it didn’t open, copy the request and email ' + profile.email + '.');
  }
  return <form id="book" className="booking" onSubmit={submit} onChange={() => setFeedback('')}>
    <div className="meeting">
      <h3>30-minute call</h3>
      <p>Google Meet &nbsp; · &nbsp; Asia/Kolkata (IST)</p>
    </div>
    {!minimum ? <p className="calendar-loading">For a call, email <a href={'mailto:' + profile.email}>{profile.email}</a>.</p> : <>
      <div className="booking-grid" onClick={() => setFeedback('')}>
        <div>
          <div className="month-line">
            <h4 aria-live="polite">{month.format(start)}</h4>
            <button type="button" aria-label="Previous month" disabled={start === monthStart(minimum)} onClick={() => changeMonth(-1)}>‹</button>
            <button type="button" aria-label="Next month" onClick={() => changeMonth(1)}>›</button>
          </div>
          <div className="calendar" role="group" aria-label="Choose a day">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(name => <span key={name}>{name}</span>)}
            {Array.from({length: total}, (_, i) => {
              const date = start + i * day;
              const column = new Date(date).getUTCDay();
              return <button type="button" key={date}
                style={{gridColumnStart: column + 1}}
                aria-label={fullDate.format(date)} aria-pressed={selected === date}
                disabled={date < minimum || column === 0} onClick={() => setSelected(date)}>{i + 1}</button>;
            })}
          </div>
        </div>
        <div>
          <div className="slot-head">
            <h4>{weekday.format(selected)}</h4>
            {[false,true].map(value => <button key={String(value)} type="button"
              aria-pressed={clock24 === value} onClick={() => setClock24(value)}>{value ? '24h' : '12h'}</button>)}
          </div>
          <div className="slots" role="group" aria-label="Choose a time in India">
            {slots.map(value => <button type="button" key={value} aria-pressed={value === slot}
              onClick={() => setSlot(value)}>{slotLabel(value, clock24)}</button>)}
          </div>
        </div>
      </div>
      <label className="block" htmlFor="topic">What would you like to discuss?</label>
      <textarea id="topic" rows={2} value={topic} onChange={e => setTopic(e.target.value)}
        placeholder="A project, a mentoring session…" maxLength={320} />
      <p role="status" className="when">{when}</p>
      <div className="request-actions">
        <button type="submit">Open email draft ↗</button>
        <button type="button" onClick={async () => {
          try {
            await navigator.clipboard.writeText(message);
            setFeedback('Request copied. Send it to ' + profile.email + '.');
          } catch { setFeedback('Email ' + profile.email + ' with your preferred time and topic.'); }
        }}>Copy request</button>
      </div>
      <p className="booking-feedback" aria-live="polite">{feedback}</p>
    </>}
  </form>;
}
