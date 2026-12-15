import {useEffect, useState} from 'react';
import {WatermarkedImage} from './WatermarkedImage';

interface ProductVisualProps {
  imageUrl: string;
  alt: string;
  className?: string;
}

function BotanicalIllustration({variant}: {variant: string}) {
  if (variant === 'botanical:chanh-day') {
    return (
      <div className="relative w-full h-full bg-[#FBF8EE] flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="cd-bg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#FFFDF7" />
              <stop offset="100%" stopColor="#F2ECDA" />
            </radialGradient>
            <linearGradient id="cd-pulp" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5B041" />
              <stop offset="100%" stopColor="#D68910" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#cd-bg)" />
          <ellipse cx="160" cy="182" rx="95" ry="18" fill="#E4DCC4" opacity="0.6" />
          <circle cx="132" cy="118" r="56" fill="#7D3C5C" />
          <circle cx="132" cy="118" r="47" fill="#F9E79F" />
          <circle cx="132" cy="118" r="41" fill="url(#cd-pulp)" />
          <g fill="#2C1B18">
            <ellipse cx="118" cy="106" rx="3.2" ry="4.6" transform="rotate(-20 118 106)" />
            <ellipse cx="144" cy="102" rx="3.2" ry="4.6" transform="rotate(15 144 102)" />
            <ellipse cx="130" cy="120" rx="3.4" ry="4.8" transform="rotate(8 130 120)" />
            <ellipse cx="114" cy="132" rx="3.2" ry="4.5" transform="rotate(-12 114 132)" />
            <ellipse cx="148" cy="130" rx="3.2" ry="4.5" transform="rotate(25 148 130)" />
            <ellipse cx="132" cy="142" rx="3" ry="4.3" />
          </g>
          <path
            d="M168 124 C186 92, 232 94, 240 128 C246 155, 206 174, 174 156 C160 148, 160 135, 168 124 Z"
            fill="#E59824"
            opacity="0.92"
          />
          <path
            d="M178 128 C192 106, 224 108, 228 130 C232 148, 206 160, 184 148 Z"
            fill="#F7C96B"
            opacity="0.7"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'botanical:vo-buoi') {
    return (
      <div className="relative w-full h-full bg-[#F5F7F1] flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="vb-bg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E9EFE0" />
            </radialGradient>
            <linearGradient id="vb-peel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8DBF45" />
              <stop offset="100%" stopColor="#5B8C2A" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#vb-bg)" />
          <ellipse cx="160" cy="180" rx="92" ry="18" fill="#D4DEC7" opacity="0.7" />
          <path
            d="M78 148 C96 108, 152 98, 194 118 C176 138, 128 148, 86 164 Z"
            fill="url(#vb-peel)"
          />
          <path
            d="M108 162 C132 126, 188 122, 228 142 C204 162, 154 172, 114 176 Z"
            fill="#A6CE63"
          />
          <path
            d="M148 118 C172 90, 218 92, 242 118 C218 134, 178 136, 148 118 Z"
            fill="#6E9E35"
          />
          <circle cx="154" cy="134" r="2" fill="#EBF5DA" opacity="0.7" />
          <circle cx="172" cy="140" r="2" fill="#EBF5DA" opacity="0.7" />
          <circle cx="192" cy="136" r="2" fill="#EBF5DA" opacity="0.7" />
          <circle cx="128" cy="130" r="2" fill="#EBF5DA" opacity="0.6" />
        </svg>
      </div>
    );
  }

  if (variant === 'botanical:mang-cau') {
    return (
      <div className="relative w-full h-full bg-[#FAF8F2] flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="mc-bg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#ECE7D9" />
            </radialGradient>
          </defs>
          <rect width="320" height="240" fill="url(#mc-bg)" />
          <ellipse cx="160" cy="182" rx="94" ry="18" fill="#DCD6C4" opacity="0.65" />
          <path
            d="M106 132 C102 94, 142 74, 176 86 C206 96, 222 128, 206 156 C190 176, 128 176, 106 132 Z"
            fill="#567D46"
          />
          <path
            d="M118 130 C116 102, 146 88, 172 96 C196 104, 208 128, 194 148 C180 164, 134 164, 118 130 Z"
            fill="#FDFBF4"
          />
          <path
            d="M132 124 C146 112, 168 112, 180 126 C176 144, 142 148, 132 124 Z"
            fill="#F4EFE0"
          />
          <ellipse cx="148" cy="124" rx="4" ry="6.5" transform="rotate(-24 148 124)" fill="#3E2723" />
          <ellipse cx="166" cy="132" rx="4" ry="6.5" transform="rotate(20 166 132)" fill="#3E2723" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#F7F6F0] flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <defs>
          <radialGradient id="def-bg" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EAE8DC" />
          </radialGradient>
        </defs>
        <rect width="320" height="240" fill="url(#def-bg)" />
        <ellipse cx="160" cy="176" rx="88" ry="16" fill="#D6D3C4" opacity="0.65" />
        <path
          d="M110 144 C118 98, 176 76, 212 104 C202 146, 152 168, 110 144 Z"
          fill="#8DBF45"
        />
        <path
          d="M110 144 C146 124, 180 112, 212 104"
          stroke="#315C32"
          strokeWidth="2.5"
          fill="none"
        />
        <circle cx="136" cy="144" r="24" fill="#E9B44C" opacity="0.92" />
      </svg>
    </div>
  );
}

export function ProductVisual({imageUrl, alt, className = ''}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (!imageUrl || imageUrl.startsWith('botanical:') || failed) {
    return (
      <div className={`w-full h-full ${className}`} role="img" aria-label={alt}>
        <BotanicalIllustration
          variant={imageUrl?.startsWith('botanical:') ? imageUrl : 'botanical:default'}
        />
      </div>
    );
  }

  return (
    <WatermarkedImage
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
