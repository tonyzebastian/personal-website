'use client';

import { useEffect, useRef, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { ArrowCounterClockwise, ArrowsOutSimple, Pause, Play, SpeakerHigh, SpeakerSlash, X } from '@phosphor-icons/react';

// A YouTube video that shows only a cover until it is played. YouTube's
// player (and its cookies) load on click, from the privacy-enhanced domain.
//   poster   optional still (an image path) used as the cover in place of
//            YouTube's thumbnail, filling the frame edge to edge under a grain
//            (`.poster-grain`), with a small play button: a dark green arrow on
//            a 40% white disc that turns 80% on hover.
//   vimeo    { id, hash } of a Vimeo video to play instead (needs a poster);
//            its player loads on click, without tracking (dnt)
//   aspect   the frame's width / height when it isn't 16:9 (e.g. 1600 / 1036)
//   src      a video file of our own to play instead of YouTube (needs a
//            poster): the cover swaps to it with our own controls (see
//            OwnVideo and VideoSurface below)
//   startMuted  a `src` video starts with its sound off (the speaker button
//            turns it on); films start with sound
//   silent   a `src` video with no sound at all: muted, without the speaker
//            button
// The frame, with a hairline drawn over its edge (above the cover and the
// player) so a near-white frame still reads against the page.
const FRAME =
  'group/frame relative aspect-video w-full overflow-hidden rounded-xl bg-body/[0.06] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]';

export default function YouTubeEmbed({ id, src, vimeo, title, poster, aspect, startMuted, silent }) {
  const [playing, setPlaying] = useState(false);

  const player = src ? (
    <OwnVideo src={src} title={title} startMuted={startMuted} silent={silent} />
  ) : vimeo ? (
    <iframe
      src={`https://player.vimeo.com/video/${vimeo.id}?h=${vimeo.hash}&autoplay=1&dnt=1&title=0&byline=0&portrait=0`}
      title={title}
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
      className="absolute inset-0 size-full"
    />
  ) : (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      className="absolute inset-0 size-full"
    />
  );

  const shape = aspect ? { aspectRatio: aspect } : undefined;

  if (poster) {
    return (
      <div className={FRAME} style={shape}>
        {playing ? (
          player
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${title}`}
            data-cursor="Play"
            className="group absolute inset-0 size-full"
          >
            <span className="relative block size-full">
              <img
                src={poster}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-[scale] duration-300 ease-snappy group-hover:scale-[1.02]"
              />
              <span aria-hidden className="poster-grain" />
              <span className="absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/40 text-green-900 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.3)] backdrop-blur-sm transition-[scale,background-color] duration-200 ease-snappy group-hover:scale-105 group-hover:bg-white/80 group-focus-visible:bg-white/80 group-active:scale-95">
                <Play size={18} weight="fill" aria-hidden />
              </span>
            </span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={FRAME} style={shape}>
      {playing ? (
        player
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${title}`}
          data-cursor="Play"
          className="group absolute inset-0 size-full"
        >
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
          <span className="absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 text-white backdrop-blur-sm transition-colors group-hover:bg-ink/85">
            <Play size={24} weight="fill" className="ml-0.5" aria-hidden />
          </span>
        </button>
      )}
    </div>
  );
}

// Our own video, playing in its frame with our own controls (VideoSurface),
// and a button that opens it larger in a lightbox over a blurred, grained
// page (the storybook's backdrop). The larger copy picks up where the small
// one was; on close the small one sits paused at that point. Sound on or off
// carries across.
function OwnVideo({ src, title, startMuted = false, silent = false }) {
  const small = useRef(null);
  const large = useRef(null);
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(startMuted || silent);
  const handoff = useRef({ time: 0, playing: true });

  const expand = () => {
    const video = small.current;
    handoff.current = { time: video.currentTime, playing: !video.paused };
    video.pause();
    setOpen(true);
  };

  const onOpenChange = (next) => {
    if (!next && large.current) {
      handoff.current = { time: large.current.currentTime, playing: false };
      large.current.pause();
    }
    setOpen(next);
  };

  // Esc closes the lightbox only; marking it handled keeps the panel open.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onOpenChange(false);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Back in the frame: paused where the larger copy stopped.
  useEffect(() => {
    if (open || !small.current) return;
    const video = small.current;
    if (Math.abs(video.currentTime - handoff.current.time) > 0.25) video.currentTime = handoff.current.time;
  }, [open]);

  return (
    <>
      <VideoSurface
        videoRef={small}
        src={src}
        title={title}
        autoPlay
        muted={muted}
        onMute={silent ? undefined : setMuted}
        className="absolute inset-0"
        corner={
          <button type="button" onClick={expand} aria-label={`Watch ${title} larger`} title="Watch larger" className={CORNER_BUTTON}>
            <ArrowsOutSimple weight="bold" aria-hidden className="size-4" />
          </button>
        }
      />

      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Backdrop className="book-backdrop fixed inset-0 z-[80] bg-canvas/20 backdrop-blur-[6px] transition-opacity duration-300 ease-snappy data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-[81] w-[min(92vw,calc((100dvh-8rem)*16/9))] -translate-x-1/2 -translate-y-1/2 outline-none transition-[opacity,scale] duration-300 ease-snappy data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0">
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            <VideoSurface
              videoRef={large}
              src={src}
              title={title}
              autoPlay={handoff.current.playing}
              startAt={handoff.current.time}
              muted={muted}
              onMute={silent ? undefined : setMuted}
              className="relative aspect-video w-full overflow-hidden rounded-xl shadow-2xl"
              corner={
                <Dialog.Close aria-label="Close" title="Close" className={CORNER_BUTTON}>
                  <X weight="bold" aria-hidden className="size-4" />
                </Dialog.Close>
              }
            />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

// Light like the play button: translucent white with dark icons.
const CORNER_BUTTON =
  'grid size-8 place-items-center rounded-lg bg-white/60 text-ink/80 shadow-[0_4px_12px_-6px_rgb(0_0_0/0.3)] backdrop-blur-sm transition-colors outline-none hover:bg-white/85 hover:text-ink focus-visible:bg-white/85 focus-visible:ring-2 focus-visible:ring-ring/50';

// A video with our own controls in place of the browser's: play/pause in the
// middle (the cover's button), restart and sound on/off in the top right
// beside `corner` (expand, or close in the lightbox), and a thin timeline
// flush with the bottom edge that only shows progress. While it plays the buttons fade out
// until the pointer is over it; clicking the picture also plays or pauses.
// Without `onMute` (a silent video) there is no sound button.
function VideoSurface({ videoRef, src, title, autoPlay, startAt = 0, muted, onMute, corner, className }) {
  const bar = useRef(null);
  const [playing, setPlaying] = useState(false);

  // The timeline follows the video every frame while it plays.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    let frame = 0;
    const draw = () => {
      if (bar.current && video.duration) bar.current.style.transform = `scaleX(${video.currentTime / video.duration})`;
    };
    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      setPlaying(true);
      cancelAnimationFrame(frame);
      loop();
    };
    const stop = () => {
      setPlaying(false);
      cancelAnimationFrame(frame);
      draw();
    };
    video.addEventListener('play', start);
    video.addEventListener('pause', stop);
    video.addEventListener('ended', stop);
    video.addEventListener('seeked', draw);
    video.addEventListener('loadedmetadata', draw);
    if (!video.paused) start();
    return () => {
      cancelAnimationFrame(frame);
      video.removeEventListener('play', start);
      video.removeEventListener('pause', stop);
      video.removeEventListener('ended', stop);
      video.removeEventListener('seeked', draw);
      video.removeEventListener('loadedmetadata', draw);
    };
  }, [videoRef]);

  const toggle = () => {
    const video = videoRef.current;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  // Hidden while playing unless the pointer is over it (always on touch).
  // Only keyboard focus keeps them up: the lightbox moves focus onto a button
  // when it opens, which would otherwise pin them on screen.
  const reveal = playing
    ? 'opacity-0 group-hover/video:opacity-100 focus-visible:opacity-100 has-focus-visible:opacity-100 [@media(hover:none)]:opacity-100'
    : 'opacity-100';

  return (
    <div className={`group/video bg-black ${className}`}>
      <video
        ref={videoRef}
        src={src}
        title={title}
        autoPlay={autoPlay}
        muted={muted}
        playsInline
        onLoadedMetadata={(event) => {
          if (startAt) event.currentTarget.currentTime = startAt;
        }}
        onClick={toggle}
        className="size-full object-contain"
      />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        className={`absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/40 text-green-900 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.3)] backdrop-blur-sm transition-[opacity,scale,background-color] duration-200 ease-snappy outline-none hover:scale-105 hover:bg-white/80 focus-visible:bg-white/80 focus-visible:ring-2 focus-visible:ring-white/70 active:scale-95 ${reveal}`}
      >
        {playing ? <Pause size={18} weight="fill" aria-hidden /> : <Play size={18} weight="fill" aria-hidden />}
      </button>

      <div className={`absolute top-3 right-3 z-10 flex gap-1.5 transition-opacity duration-150 ease-snappy ${reveal}`}>
        <button
          type="button"
          onClick={() => {
            const video = videoRef.current;
            video.currentTime = 0;
            video.play().catch(() => {});
          }}
          aria-label={`Restart ${title}`}
          title="Restart"
          className={CORNER_BUTTON}
        >
          <ArrowCounterClockwise weight="bold" aria-hidden className="size-4" />
        </button>
        {onMute && (
          <button
            type="button"
            onClick={() => onMute(!muted)}
            aria-label={muted ? 'Turn sound on' : 'Mute'}
            title={muted ? 'Sound on' : 'Mute'}
            className={CORNER_BUTTON}
          >
            {muted ? <SpeakerSlash weight="bold" aria-hidden className="size-4" /> : <SpeakerHigh weight="bold" aria-hidden className="size-4" />}
          </button>
        )}
        {corner}
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/30">
        <div ref={bar} className="h-full origin-left bg-green-600" style={{ transform: 'scaleX(0)' }} />
      </div>
    </div>
  );
}
