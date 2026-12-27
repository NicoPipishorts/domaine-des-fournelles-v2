// The message leaves: a letter slides into its envelope, which closes, takes a
// red seal and flies off. Still, it shows the envelope at the end of its way.
const WAY = 'M160,118 C150,182 38,170 44,104 C50,44 150,38 172,88 C188,126 240,92 284,34';

const MailAway = () => (
  <svg className="mail-away" viewBox="0 0 320 190" aria-hidden="true">
    <mask id="mail-away-way">
      <path className="mail-away__reveal" d={WAY} pathLength="1" fill="none" stroke="#fff" strokeWidth="8" />
    </mask>
    <path className="mail-away__way" d={WAY} mask="url(#mail-away-way)" />

    <g className="mail-away__flight" style={{ offsetPath: `path('${WAY}')` }}>
      <g className="mail-away__envelope">
        <rect className="mail-away__inside" x="-60" y="-40" width="120" height="80" />
        <path className="mail-away__flap mail-away__flap--open" d="M-60,-40 L0,-88 L60,-40 z" />
        <g className="mail-away__letter">
          <rect x="-50" y="-34" width="100" height="70" fill="#fefefe" />
          <path d="M-38,-20 h50 M-38,-8 h76 M-38,4 h64" stroke="#9F2032" strokeWidth="3" />
        </g>
        <path className="mail-away__pocket" d="M-60,-40 L0,8 L60,-40 V40 H-60 z" />
        <path className="mail-away__flap mail-away__flap--closed" d="M-60,-40 L0,16 L60,-40 z" />
        <circle className="mail-away__seal" cy="12" r="11" />
      </g>
    </g>
  </svg>
);

export default MailAway;
