'use client';

import { useEffect, useRef, useState } from 'react';
import { t } from '@/lib/format';
import Icon from './Icon';

const SPEEDS = [1, 1.25, 1.5, 1.75, 2, 0.75];
const SPEED_KEY = 'sermonSpeed';
const SKIP_SECONDS = 15;

/** 75 -> "1:15", 3725 -> "1:02:05" */
function clock(seconds) {
  const s = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${rest}` : `${m}:${rest}`;
}

/** Remembers where the listener stopped, so they can carry on later */
function savePosition(audio, key) {
  try {
    const left = audio.duration - audio.currentTime;
    if (audio.ended || left < 15) localStorage.removeItem(key);
    else if (audio.currentTime > 10) localStorage.setItem(key, String(Math.floor(audio.currentTime)));
  } catch {
    /* storage blocked: nothing to remember */
  }
}

// Sermon player with large, touch-friendly buttons: skip 15 s, speed, mute, and "resume where you stopped".
// Until JavaScript runs (or without it) the browser's own player is shown.
export default function AudioPlayer({ src, title, artist, artwork, storageKey, labels }) {
  const audioRef = useRef(null);
  const [enhanced, setEnhanced] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [resumeAt, setResumeAt] = useState(null);

  // Switch to our controls and read what was saved last time
  useEffect(() => {
    setEnhanced(true);
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (saved > 10) setResumeAt(saved);
      const savedSpeed = Number(localStorage.getItem(SPEED_KEY));
      if (SPEEDS.includes(savedSpeed)) setSpeed(savedSpeed);
    } catch {
      /* storage blocked */
    }
  }, [storageKey]);

  // Follow what the audio element is doing
  useEffect(() => {
    const audio = audioRef.current;
    const sync = () => {
      setPlaying(!audio.paused);
      setCurrent(audio.currentTime);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setMuted(audio.muted);
      if (audio.buffered.length) setBuffered(audio.buffered.end(audio.buffered.length - 1));
    };
    const onWaiting = () => setWaiting(true);
    const onReady = () => setWaiting(false);
    const events = ['play', 'pause', 'timeupdate', 'durationchange', 'loadedmetadata', 'progress', 'volumechange', 'seeked', 'ended', 'emptied'];
    events.forEach((name) => audio.addEventListener(name, sync));
    audio.addEventListener('waiting', onWaiting);
    ['playing', 'canplay', 'pause', 'error'].forEach((name) => audio.addEventListener(name, onReady));
    sync();
    return () => {
      events.forEach((name) => audio.removeEventListener(name, sync));
      audio.removeEventListener('waiting', onWaiting);
      ['playing', 'canplay', 'pause', 'error'].forEach((name) => audio.removeEventListener(name, onReady));
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    audio.defaultPlaybackRate = speed;
    audio.playbackRate = speed;
  }, [speed]);

  // Save the position every few seconds while playing, and when stopping or leaving the page
  useEffect(() => {
    if (!playing) return undefined;
    const audio = audioRef.current;
    const id = setInterval(() => savePosition(audio, storageKey), 5000);
    return () => {
      clearInterval(id);
      savePosition(audio, storageKey);
    };
  }, [playing, storageKey]);

  // Title and controls on the phone's lock screen
  useEffect(() => {
    if (!playing || !('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    const audio = audioRef.current;
    navigator.mediaSession.metadata = new MediaMetadata({
      title,
      artist: artist || '',
      artwork: artwork ? [{ src: new URL(artwork, window.location.href).href }] : [],
    });
    const handlers = {
      play: () => audio.play(),
      pause: () => audio.pause(),
      seekbackward: () => { audio.currentTime = Math.max(0, audio.currentTime - SKIP_SECONDS); },
      seekforward: () => { audio.currentTime += SKIP_SECONDS; },
    };
    for (const [action, handler] of Object.entries(handlers)) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        /* action not supported on this device */
      }
    }
  }, [playing, title, artist, artwork]);

  const getAudio = () => audioRef.current;

  function toggle() {
    const a = getAudio();
    if (a.paused) {
      setResumeAt(null);
      a.play().catch(() => {});
    } else {
      a.pause();
    }
  }

  function skip(seconds) {
    const a = getAudio();
    const end = Number.isFinite(a.duration) ? a.duration : Infinity;
    a.currentTime = Math.min(Math.max(0, a.currentTime + seconds), end);
  }

  function seek(e) {
    const value = Number(e.target.value);
    getAudio().currentTime = value;
    setCurrent(value);
  }

  function changeSpeed() {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(next);
    try {
      localStorage.setItem(SPEED_KEY, String(next));
    } catch {
      /* storage blocked */
    }
  }

  function resume() {
    const a = getAudio();
    a.currentTime = resumeAt;
    setResumeAt(null);
    a.play().catch(() => {});
  }

  const played = duration ? (Math.min(current, duration) / duration) * 100 : 0;
  const loaded = duration ? Math.min(100, (buffered / duration) * 100) : 0;

  return (
    <div className="player" data-enhanced={enhanced ? 'true' : undefined} data-playing={playing ? 'true' : undefined}>
      <audio ref={audioRef} src={src} preload="metadata" controls={!enhanced}>
        {labels.unsupported}
      </audio>

      {enhanced && (
        <div role="group" aria-label={title}>
          <input
            type="range"
            className="player-range"
            min="0"
            max={duration || 0}
            step="any"
            value={Math.min(current, duration || 0)}
            onChange={seek}
            disabled={!duration}
            aria-label={labels.seek}
            aria-valuetext={`${clock(current)} / ${clock(duration)}`}
            style={{ '--played': `${played}%`, '--buffered': `${Math.max(loaded, played)}%` }}
          />
          <div className="player-times" aria-hidden="true">
            <span>{clock(current)}</span>
            <span>{duration ? clock(duration) : '--:--'}</span>
          </div>

          <div className="player-controls">
            <button type="button" className="player-btn player-speed" onClick={changeSpeed} aria-label={`${labels.speed}: ${speed}×`} title={labels.speed}>
              {speed}×
            </button>
            <button type="button" className="player-btn" onClick={() => skip(-SKIP_SECONDS)} aria-label={labels.rewind} title={labels.rewind}>
              <Icon name="rewind15" size={26} />
            </button>
            <button type="button" className="player-play" onClick={toggle} aria-label={playing ? labels.pause : labels.play}>
              {playing && waiting ? <span className="spinner" aria-hidden="true" /> : <Icon name={playing ? 'pause' : 'play'} size={28} />}
            </button>
            <button type="button" className="player-btn" onClick={() => skip(SKIP_SECONDS)} aria-label={labels.forward} title={labels.forward}>
              <Icon name="forward15" size={26} />
            </button>
            <button
              type="button"
              className="player-btn"
              onClick={() => { getAudio().muted = !muted; }}
              aria-label={muted ? labels.unmute : labels.mute}
              title={muted ? labels.unmute : labels.mute}
            >
              <Icon name={muted ? 'volumeOff' : 'volume'} size={22} />
            </button>
          </div>

          {resumeAt && !playing && current < 1 && (
            <button type="button" className="player-resume" onClick={resume}>
              <Icon name="play" size={14} />
              {t(labels.resume, { time: clock(resumeAt) })}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
