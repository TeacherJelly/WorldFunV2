import React from 'react';
import { FileCode2, Globe, Layers } from 'lucide-react';
import { CustomGameMeta, CustomGameSourceType } from '../types';

export const COVER_ACCENT_PRESETS: Array<{
  id: NonNullable<CustomGameMeta['coverAccent']>;
  label: string;
  gradient: string;
  swatch: string;
  patternColor: string;
}> = [
  {
    id: 'coral',
    label: 'Sunset Coral',
    gradient: 'from-[#FF6B35] via-[#F97316] to-[#BE123C]',
    swatch: '#FF6B35',
    patternColor: 'rgba(255,255,255,0.16)',
  },
  {
    id: 'ocean',
    label: 'Deep Ocean',
    gradient: 'from-[#0284C7] via-[#2563EB] to-[#1E1B4B]',
    swatch: '#0284C7',
    patternColor: 'rgba(255,255,255,0.16)',
  },
  {
    id: 'emerald',
    label: 'Arcade Mint',
    gradient: 'from-[#059669] via-[#0D9488] to-[#064E3B]',
    swatch: '#059669',
    patternColor: 'rgba(255,255,255,0.16)',
  },
  {
    id: 'amber',
    label: 'Golden Sun',
    gradient: 'from-[#D97706] via-[#EA580C] to-[#78350F]',
    swatch: '#D97706',
    patternColor: 'rgba(255,255,255,0.18)',
  },
  {
    id: 'violet',
    label: 'Royal Dusk',
    gradient: 'from-[#4F46E5] via-[#6D28D9] to-[#1E1B4B]',
    swatch: '#4F46E5',
    patternColor: 'rgba(255,255,255,0.16)',
  },
  {
    id: 'rose',
    label: 'Berry Pop',
    gradient: 'from-[#E11D48] via-[#DB2777] to-[#831843]',
    swatch: '#E11D48',
    patternColor: 'rgba(255,255,255,0.16)',
  },
];

interface CustomGameCoverProps {
  title: string;
  sourceType: CustomGameSourceType;
  coverImage?: string;
  coverAccent?: CustomGameMeta['coverAccent'];
  compact?: boolean;
  className?: string;
}

export const CustomGameCover: React.FC<CustomGameCoverProps> = ({
  title,
  sourceType,
  coverImage,
  coverAccent = 'ocean',
  compact = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [coverImage]);

  if (coverImage && !imgFailed) {
    return (
      <img
        src={coverImage}
        alt={title}
        decoding="async"
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const preset =
    COVER_ACCENT_PRESETS.find(p => p.id === coverAccent) || COVER_ACCENT_PRESETS[1];
  const Icon =
    sourceType === 'vite_react_offline'
      ? Layers
      : sourceType === 'online_url'
        ? Globe
        : FileCode2;

  const typeCaption =
    sourceType === 'vite_react_offline'
      ? 'React · Vite'
      : sourceType === 'online_url'
        ? 'Online Web'
        : 'HTML Game';

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${preset.gradient} flex flex-col items-center justify-center overflow-hidden select-none ${
        compact ? 'p-1.5' : 'p-5'
      } ${className}`}
    >
      {/* Subtle geometric arcade grid artwork */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <pattern
            id={`wf-grid-${preset.id}-${compact ? 's' : 'l'}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={preset.patternColor}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect
          width="320"
          height="200"
          fill={`url(#wf-grid-${preset.id}-${compact ? 's' : 'l'})`}
        />
        <circle cx="272" cy="36" r="58" fill={preset.patternColor} />
        <circle cx="44" cy="172" r="46" fill={preset.patternColor} />
        <polygon
          points="160,18 174,42 146,42"
          fill="rgba(255,255,255,0.12)"
        />
      </svg>

      {compact ? (
        <Icon className="relative z-10 w-5 h-5 text-white drop-shadow" />
      ) : (
        <div className="relative z-10 flex flex-col items-center text-center gap-2 max-w-[90%]">
          <div className="w-12 h-12 rounded-2xl bg-black/22 border border-white/30 backdrop-blur-[2px] flex items-center justify-center shadow-md">
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className="font-display font-bold text-white text-lg sm:text-xl leading-tight line-clamp-2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]">
            {title || 'Untitled Game'}
          </div>
          <div className="text-[11px] font-bold tracking-wide text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
            {typeCaption}
          </div>
        </div>
      )}
    </div>
  );
};
