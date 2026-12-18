"use client";

import { useEffect, useRef, useState } from "react";
import { Section } from "./section";

export type Clip = { file: string; hive: string; queenless: boolean; date: string; time: string; seconds: number };

const RATE = 16000;
const SIZE = 1024;
const HOP = 256;
const TOP_HZ = 2000;
const BINS = Math.round((TOP_HZ / RATE) * SIZE);
const RANGE_DB = 50;

/* Reads the 16-bit mono PCM written by scripts/make_clips.py. */
function readWav(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  let at = 12;
  while (at + 8 <= view.byteLength) {
    const id = String.fromCharCode(...new Uint8Array(buffer, at, 4));
    const size = view.getUint32(at + 4, true);
    if (id === "data") {
      const out = new Float32Array(Math.floor(size / 2));
      for (let i = 0; i < out.length; i++) out[i] = view.getInt16(at + 8 + i * 2, true) / 32768;
      return out;
    }
    at += 8 + size + (size % 2);
  }
  throw new Error("No audio data");
}

function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const angle = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(angle * k);
        const s = Math.sin(angle * k);
        const a = i + k;
        const b = a + len / 2;
        const tr = re[b] * c - im[b] * s;
        const ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
}

/* Power in dB for 0 to 2 kHz, one column per 16 ms. */
function spectrogram(x: Float32Array) {
  const frames = Math.max(1, Math.floor((x.length - SIZE) / HOP) + 1);
  const db = new Float32Array(frames * BINS);
  const re = new Float64Array(SIZE);
  const im = new Float64Array(SIZE);
  for (let f = 0; f < frames; f++) {
    for (let i = 0; i < SIZE; i++) {
      re[i] = (x[f * HOP + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (SIZE - 1)));
      im[i] = 0;
    }
    fft(re, im);
    for (let b = 0; b < BINS; b++) db[f * BINS + b] = 10 * Math.log10(re[b] ** 2 + im[b] ** 2 + 1e-12);
  }
  return { frames, db };
}

/* White to deep pink to ink, the page's sequential ramp for sound. */
const ramp = [
  [255, 255, 255],
  [253, 227, 238],
  [240, 139, 182],
  [214, 36, 110],
  [143, 10, 72],
  [26, 16, 48],
];
function color(t: number) {
  const x = Math.min(1, Math.max(0, t)) * (ramp.length - 1);
  const i = Math.min(ramp.length - 2, Math.floor(x));
  return ramp[i].map((c, k) => Math.round(c + (ramp[i + 1][k] - c) * (x - i)));
}

type Image = { frames: number; db: Float32Array };

function percentile(values: number[], q: number) {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
}

const day = (date: string) =>
  `${Number(date.slice(8))} ${new Date(`${date}T12:00:00`).toLocaleString("en-GB", { month: "long" })} ${date.slice(0, 4)}`;

export function ListenSection({ clips }: { clips: Clip[] }) {
  const [images, setImages] = useState<Image[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    Promise.all(clips.map((c) => fetch(`/${c.file}`).then((r) => r.arrayBuffer())))
      .then((buffers) => setImages(buffers.map((b) => spectrogram(readWav(b)))))
      .catch(() => setFailed(true));
  }, [clips]);

  /* One color scale for every clip, so darker always means louder. The top is the
     99.5th percentile rather than the maximum, so a few clicks do not wash out the rest. */
  const top = images
    ? percentile(
        images.flatMap((im) => Array.from(im.db.filter((_, i) => i % 7 === 0))),
        0.995,
      )
    : 0;
  const sameTime = clips.every((c) => c.date === clips[0].date && c.time === clips[0].time);

  return (
    <Section
      id="listen"
      title="Listen to two hives"
      note={sameTime ? `${day(clips[0].date)}, ${clips[0].time}` : undefined}
    >
      {failed && <p className="text-xl">The audio could not be loaded.</p>}
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2">
        {clips.map((c, i) => (
          <Player key={c.file} clip={c} image={images?.[i]} top={top} />
        ))}
      </div>
    </Section>
  );
}

function Player({ clip, image, top }: { clip: Clip; image?: Image; top: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !image) return;
    el.width = image.frames;
    el.height = BINS;
    const pixels = ctx.createImageData(image.frames, BINS);
    for (let f = 0; f < image.frames; f++) {
      for (let b = 0; b < BINS; b++) {
        const [r, g, bl] = color((image.db[f * BINS + b] - (top - RANGE_DB)) / RANGE_DB);
        const p = ((BINS - 1 - b) * image.frames + f) * 4;
        pixels.data.set([r, g, bl, 255], p);
      }
    }
    ctx.putImageData(pixels, 0, 0);
  }, [image, top]);

  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const tick = () => {
      setTime(audio.current?.currentTime ?? 0);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) {
      document.querySelectorAll("audio").forEach((other) => other !== el && other.pause());
      void el.play();
    } else el.pause();
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = audio.current;
    if (!el) return;
    const box = e.currentTarget.getBoundingClientRect();
    el.currentTime = ((e.clientX - box.left) / box.width) * clip.seconds;
    setTime(el.currentTime);
  };

  const label = clip.queenless ? "Queenless" : "With queen";
  return (
    <figure className={`border-t-8 pt-4 ${clip.queenless ? "border-queen-500" : "border-context"}`}>
      <figcaption className="flex items-center justify-between gap-4">
        <span className="display text-[clamp(2.2rem,3.4vw,3.6rem)]">Hive {clip.hive}</span>
        <span
          className={`px-3 py-1 text-xl font-bold ${clip.queenless ? "bg-queen-500 text-white" : "bg-context-100"}`}
        >
          {label}
        </span>
      </figcaption>
      <div className="mt-4 grid grid-cols-[3.5rem_1fr] gap-x-3">
        <div aria-hidden className="relative text-base text-ink-soft">
          <span className="absolute top-0 right-0">2 kHz</span>
          <span className="absolute top-1/2 right-0 -translate-y-1/2">1 kHz</span>
          <span className="absolute right-0 bottom-0">0</span>
        </div>
        <div
          role="img"
          aria-label={`Spectrogram of hive ${clip.hive}, ${label.toLowerCase()}, 0 to 2 kHz`}
          onClick={seek}
          className="relative aspect-[5/2] cursor-pointer bg-mist"
        >
          <canvas ref={canvas} className="size-full" />
          <span
            aria-hidden
            className="absolute inset-y-0 w-1 -translate-x-1/2 bg-ink"
            style={{ left: `${(time / clip.seconds) * 100}%` }}
          />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4 pl-[4.25rem]">
        <button
          type="button"
          onClick={toggle}
          aria-label={`${playing ? "Pause" : "Play"} hive ${clip.hive}`}
          className="grid size-16 place-items-center rounded-full bg-ink text-white hover:bg-ink-soft"
        >
          <svg viewBox="0 0 24 24" className="size-7 fill-current" aria-hidden>
            {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4l13 8-13 8z" />}
          </svg>
        </button>
        <span className="num text-3xl">
          0:{String(Math.floor(time)).padStart(2, "0")} / 0:{String(Math.round(clip.seconds)).padStart(2, "0")}
        </span>
      </div>
      <audio
        ref={audio}
        src={`/${clip.file}`}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setTime(0);
        }}
      />
    </figure>
  );
}
