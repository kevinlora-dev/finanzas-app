type MichiVariant = 'default' | 'sleep' | 'gift';

/** Sandra's cream tabby and black cat, drawn together as lightweight animated SVG. */
export function Michi({
  variant = 'default',
  className = '',
}: {
  variant?: MichiVariant;
  className?: string;
}) {
  const sleeping = variant === 'sleep';

  return (
    <svg
      className={`michi-illustration michi-duo michi-duo--${variant} ${className}`}
      viewBox="0 0 300 240"
      role="img"
      aria-label={
        sleeping
          ? 'Los dos gatitos de Sandra descansando juntos: uno crema y otro negro'
          : 'Los gatitos de Sandra: un atigrado crema y un gatito negro de ojos verdes'
      }
    >
      <ellipse cx="150" cy="217" rx="119" ry="12" fill="#a492ba" opacity=".14" />

      {/* The darker cat sits a little taller, like the cat in Sandra's photo. */}
      <g className="michi-black">
        <path
          d="M223 199c49 5 59-37 38-43-13-4-23 10-14 18"
          fill="none"
          stroke="#35343b"
          strokeWidth="17"
          strokeLinecap="round"
        />
        <path
          d="M165 117c-17 18-28 51-23 80 3 18 22 22 52 22 29 0 48-5 48-22 1-31-14-63-29-81Z"
          fill="#35343b"
          stroke="#292932"
          strokeWidth="2.3"
        />
        <path d="M178 148c-9 21-10 49-4 62h37c6-15 1-42-7-61" fill="#424047" />
        <path d="m179 126 7 15 7-7 8 8 8-17" fill="#504b52" opacity=".75" />
        <path
          d="m147 67-2-43q0-8 7-3l32 25q15-3 29 2l29-25q6-6 6 3l-3 47c13 20 10 45-7 59-18 15-65 16-84-2-17-17-19-42-7-63Z"
          fill="#35343b"
          stroke="#292932"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="m153 33 2 28 20-13Zm88 1-20 17 17 12Z" fill="#75636f" />
        <path d="m158 39 1 15 11-7Zm78 1-10 10 8 5Z" fill="#a1828d" opacity=".55" />
        <path d="m180 51 9 14m6-15 2 13" stroke="#48464d" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M147 102c5-10 13-14 20-12m68 12c-4-9-10-12-16-12"
          fill="none"
          stroke="#49454d"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {sleeping ? (
          <g fill="none" stroke="#c6b9ca" strokeWidth="2.6" strokeLinecap="round">
            <path d="M161 94q8 8 16 0m32 0q8 8 16 0" />
          </g>
        ) : (
          <g className="michi-eyes michi-eyes--black">
            <path
              d="M157 91q12-13 24 0c-3 18-19 18-24 0Zm47 0q12-13 24 0c-4 18-20 18-24 0Z"
              fill="#b6cda5"
            />
            <path
              d="M160 92q10-8 18 0m29 0q10-8 18 0"
              fill="none"
              stroke="#d7e2bc"
              strokeWidth="2"
            />
            <ellipse cx="170" cy="94" rx="4.4" ry="9" fill="#22272c" />
            <ellipse cx="216" cy="94" rx="4.4" ry="9" fill="#22272c" />
            <circle cx="167" cy="90" r="2.3" fill="#fffaf0" />
            <circle cx="213" cy="90" r="2.3" fill="#fffaf0" />
          </g>
        )}
        <path
          d="m187 111 6 4 6-4"
          fill="#aa8993"
          stroke="#aa8993"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M193 115v4m0 0q-5 6-10 1m10-1q5 6 10 1"
          fill="none"
          stroke="#c0a8b7"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="m142 109 15 2m-16 8 16-2m69-6 16-2m-16 8 16 2"
          stroke="#827580"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="m169 179-2 25m49-25 3 25"
          stroke="#282831"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path d="M162 211h15m31 0h14" stroke="#605560" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Soft peach ears and subtle tabby stripes echo the sleeping cream cat. */}
      <g className="michi-cream">
        <path
          d="M67 192c-36 12-50-7-42-23 5-10 17-8 20-2"
          fill="none"
          stroke="#d7b991"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path d="m29 173-5 8m20 15 4-8" stroke="#bd9c77" strokeWidth="6" strokeLinecap="round" />
        <path
          d="M75 132c-15 15-28 43-26 67 2 17 24 22 52 22 32 0 55-6 54-23-2-27-13-51-29-66Z"
          fill="#eee0c9"
          stroke="#a58b76"
          strokeWidth="2.3"
        />
        <path d="M86 157c-9 16-12 38-7 54h47c6-18-2-40-10-54Z" fill="#f9efdd" />
        <path
          d="m53 173 11 5m-13 7 11 4m78-17-11 7m15 5-12 6"
          stroke="#d2b38c"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <g transform="rotate(-8 103 105)">
          <path
            d="m53 91-3-43q0-8 7-3l30 24q15-4 29-1l31-24q6-4 6 3l-2 46c13 18 11 41-6 55-18 16-65 17-85 1-18-15-21-39-7-58Z"
            fill="#f1e4ce"
            stroke="#a58b76"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="m58 58 2 25 18-13Zm87-3-20 17 19 11Z" fill="#d8a894" />
          <path d="m64 65 1 12 9-6Zm76-2-10 9 10 6Z" fill="#edc1ac" />
          <path
            d="m88 72 5 16m9-18v20m12-18-5 15"
            stroke="#d1ad7e"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="m48 103 11 3m-12 7 11 3m87-13 10-4m-9 13 11-3"
            stroke="#d4b58f"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M76 128c7-10 17-12 26-6 10-6 19-4 26 6-2 20-48 23-52 0Z" fill="#fff4e1" />
          {sleeping ? (
            <g fill="none" stroke="#987b65" strokeWidth="2.7" strokeLinecap="round">
              <path d="M69 112q8 7 16-1m33 0q8 8 16 0" />
            </g>
          ) : (
            <g className="michi-eyes michi-eyes--cream" fill="#806c5b">
              <ellipse cx="78" cy="110" rx="4" ry="5.8" />
              <ellipse cx="126" cy="110" rx="4" ry="5.8" />
              <circle cx="76.8" cy="108.3" r="1.3" fill="#fff8ed" />
              <circle cx="124.8" cy="108.3" r="1.3" fill="#fff8ed" />
            </g>
          )}
          <ellipse cx="66" cy="124" rx="8" ry="4.5" fill="#e8b8a7" opacity=".55" />
          <ellipse cx="138" cy="124" rx="8" ry="4.5" fill="#e8b8a7" opacity=".55" />
          <path
            d="m97 125 5 4 5-4"
            fill="#c39181"
            stroke="#c39181"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M102 129v4m0 0q-5 6-10 1m10-1q5 6 10 1"
            fill="none"
            stroke="#9c7d69"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="m43 123 15 2m-15 6 15-1m88-7 15-3m-14 10 15 1"
            stroke="#b79b80"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </g>
        <path
          d="m78 180-3 25m49-25 3 25"
          stroke="#c6ad8e"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path d="M70 212h15m31 0h15" stroke="#c6ad8e" strokeWidth="2" strokeLinecap="round" />
      </g>

      {variant === 'gift' && (
        <g>
          <rect
            x="120"
            y="175"
            width="62"
            height="43"
            rx="6"
            fill="#b7a0df"
            stroke="#967cba"
            strokeWidth="1.5"
          />
          <rect x="116" y="169" width="70" height="12" rx="4" fill="#9980c7" />
          <path
            d="M151 170v47m0-47c-29 0-23-20-11-14Zm0 0c29 0 23-20 11-14Z"
            stroke="#f7e6bc"
            strokeWidth="4.5"
            fill="none"
          />
          <path
            d="M118 183q-10-6-13 1c-2 8 7 13 16 10"
            fill="#f1e4ce"
            stroke="#a58b76"
            strokeWidth="1.8"
          />
          <path
            d="M184 183q10-6 13 1c2 8-7 13-16 10"
            fill="#35343b"
            stroke="#292932"
            strokeWidth="1.8"
          />
        </g>
      )}
      {variant === 'default' && (
        <g>
          <circle cx="153" cy="195" r="22" fill="#f1d295" stroke="#c5a26d" strokeWidth="1.8" />
          <circle cx="153" cy="195" r="17.5" fill="none" stroke="#fbebc5" strokeWidth="1.2" />
          <text x="153" y="201" textAnchor="middle" fill="#a2824f" fontSize="17" fontWeight="700">
            S/
          </text>
          <path
            d="M132 188c-12-9-17 6-3 12"
            fill="#f1e4ce"
            stroke="#a58b76"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M174 188c12-9 17 6 3 12"
            fill="#35343b"
            stroke="#292932"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}

      <path
        className="michi-heart"
        d="M111 42c-13-8-17-18-10-22 5-3 9 1 10 4 2-4 6-7 11-4 7 4 2 15-11 22Z"
        fill="#c4a6d5"
        opacity=".8"
      />
      <path d="m27 89 2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5Z" fill="#d1bce4" />
      <path d="m267 119 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#e4bf87" />
    </svg>
  );
}
