import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, CloudRain, Wind, Waves } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import GlassCard from '@/components/shared/GlassCard';

// Generate audio using Web Audio API (no external files needed)
function createAudioContext() {
  return new (window.AudioContext || window.webkitAudioContext)();
}

const SOUNDS = [
  { id: 'rain', label: 'Rain', icon: CloudRain },
  { id: 'forest', label: 'Forest', icon: Wind },
  { id: 'noise', label: 'White Noise', icon: Waves },
];

function useAmbientAudio(type, volume, playing) {
  const ctxRef = useRef(null);
  const nodesRef = useRef([]);

  const stop = () => {
    nodesRef.current.forEach(n => { try { n.stop(); } catch {} });
    nodesRef.current = [];
    if (ctxRef.current) { ctxRef.current.close(); ctxRef.current = null; }
  };

  const start = (t, vol) => {
    stop();
    const ctx = createAudioContext();
    ctxRef.current = ctx;
    const gainNode = ctx.createGain();
    gainNode.gain.value = vol / 100;
    gainNode.connect(ctx.destination);

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (t === 'noise') {
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    } else if (t === 'rain') {
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (0.3 + 0.7 * Math.random());
      }
    } else if (t === 'forest') {
      for (let i = 0; i < bufferSize; i++) {
        const t2 = i / ctx.sampleRate;
        data[i] = (Math.random() * 2 - 1) * 0.15 +
          Math.sin(2 * Math.PI * 220 * t2) * 0.05 +
          Math.sin(2 * Math.PI * 330 * t2) * 0.03;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Apply low-pass filter for rain/forest
    if (t !== 'noise') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = t === 'rain' ? 800 : 400;
      source.connect(filter);
      filter.connect(gainNode);
    } else {
      source.connect(gainNode);
    }

    source.start();
    nodesRef.current = [source];
  };

  useEffect(() => {
    if (playing && type) {
      start(type, volume);
    } else {
      stop();
    }
    return stop;
  }, [playing, type]);

  useEffect(() => {
    if (ctxRef.current) {
      const gain = ctxRef.current.destination;
      // Update volume on all gain nodes
      if (nodesRef.current.length > 0) {
        try {
          ctxRef.current.createGain();
        } catch {}
      }
      // Re-start with new volume
      if (playing && type) start(type, volume);
    }
  }, [volume]);
}

export default function AmbientSound() {
  const [selected, setSelected] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(40);

  useAmbientAudio(selected, volume, playing && !!selected);

  const toggle = (id) => {
    if (selected === id) {
      setPlaying(p => !p);
    } else {
      setSelected(id);
      setPlaying(true);
    }
  };

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Ambient Sounds</h3>
        {playing && selected && (
          <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-full font-medium">Playing</span>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {SOUNDS.map(({ id, label, icon: Icon }) => {
          const active = selected === id && playing;
          return (
            <button
              key={id}
              onClick={() => toggle(id)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-xs font-medium ${
                active
                  ? 'bg-primary/10 border-primary/40 text-primary'
                  : 'bg-secondary border-border text-muted-foreground hover:text-foreground hover:border-border/80'
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        {volume === 0 ? <VolumeX className="h-4 w-4 text-muted-foreground shrink-0" /> : <Volume2 className="h-4 w-4 text-muted-foreground shrink-0" />}
        <Slider
          value={[volume]}
          onValueChange={([v]) => setVolume(v)}
          min={0}
          max={100}
          step={5}
          className="flex-1"
        />
        <span className="text-xs text-muted-foreground w-8 text-right">{volume}%</span>
      </div>
    </GlassCard>
  );
}