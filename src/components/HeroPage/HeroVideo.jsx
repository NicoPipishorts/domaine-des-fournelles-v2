// -- IMPORT NPM
import React, { useRef, useState } from 'react';

// -- IMPORT ASSETS
import Video from '../../assets/videos/HeroVideo-720.mp4';

const HeroVideo = ({ pauseLabel, playLabel }) => {

  const video = useRef(null);
  // Visitors who ask their system for less motion get the still background.
  // No window: in the page written at build time, which must not start loading it.
  const [autoPlay] = useState(() => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [isPlaying, setIsPlaying] = useState(autoPlay);

  const toggle = () => (video.current.paused ? video.current.play() : video.current.pause());

  return (
    <>
      <video
        ref={video}
        src={Video}
        autoPlay={autoPlay}
        preload={autoPlay ? 'auto' : 'none'}
        loop
        playsInline
        muted
        aria-hidden="true"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <button
        type="button"
        className="container-hero__video-toggle"
        aria-label={isPlaying ? pauseLabel : playLabel}
        title={isPlaying ? pauseLabel : playLabel}
        onClick={toggle}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d={isPlaying ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M8 5v14l11-7z'} />
        </svg>
      </button>
    </>
  );

};

export default HeroVideo;
