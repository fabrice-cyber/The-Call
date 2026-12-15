'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

// Shows the video's picture with a play button, and loads YouTube only when it is clicked.
// Pages open faster (the YouTube player is heavy), and without JavaScript the link opens YouTube.
export default function YouTubePlayer({ id, title, thumbnail, watchUrl, playLabel }) {
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef(null);

  useEffect(() => {
    if (playing) frameRef.current?.focus();
  }, [playing]);

  if (playing) {
    return (
      <iframe
        ref={frameRef}
        className="media-frame"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  return (
    <a
      className="video-facade"
      href={watchUrl}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        setPlaying(true);
      }}
    >
      {thumbnail && <img src={thumbnail} alt="" />}
      <span className="video-facade-play" aria-hidden="true">
        <Icon name="play" size={34} />
      </span>
      <span className="video-facade-label">
        {playLabel}
        <span className="visually-hidden">: {title}</span>
      </span>
    </a>
  );
}
