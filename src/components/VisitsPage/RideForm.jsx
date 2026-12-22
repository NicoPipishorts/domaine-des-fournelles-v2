// -- IMPORT NPM
import { useEffect, useRef, useState } from 'react';

const FORM_URL = 'https://tally.so/embed/peAdlE?domaine=fournelles';
const FORM_OPTIONS = '&alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1';
const FORM_SCRIPT = 'https://tally.so/widgets/embed.js';

// The form belongs to Loisirs Motorsport and opens with a photo, a very large
// logo and an introduction that this page already gives. They cannot be turned
// off from here, so the top of the form is cut off.
//
// For each width: [width, height of the whole form, where the fields start].
// Measured on 2026-12-22. The cut is only made when the height is the expected
// one, so if the form is changed it shows whole again, with nothing missing.
// ponytail: remove this table and the cut once Loisirs Motorsport trims the form.
const SIZES = [
  [280, 2620, 1245], [300, 2640, 1265], [320, 2660, 1285], [340, 2566, 1209],
  [360, 2586, 1229], [390, 2567, 1210], [420, 2597, 1240], [480, 2585, 1252],
  [560, 2617, 1284], [640, 2402, 1292], [700, 2462, 1352], [760, 2549, 1417],
];
const TOLERANCE = 12;
const SPACE_ABOVE = 16;

const RideForm = ({ title, link }) => {

  const box = useRef(null);
  const frame = useRef(null);
  const [size, setSize] = useState(null);
  const [cut, setCut] = useState(false);

  // Tally's own script: loads the form when it comes near the screen, and
  // gives it the height of its contents.
  useEffect(() => {
    if (window.Tally) {
      window.Tally.loadEmbeds();
      return;
    }

    const script = document.createElement('script');
    script.src = FORM_SCRIPT;
    script.onload = () => window.Tally?.loadEmbeds();
    document.body.appendChild(script);
  }, []);

  // The widest measured width that fits
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setSize(SIZES.findLast(([width]) => width <= contentRect.width) || null);
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  // Shorter than expected: another version of the form, or the thank-you page.
  // Taller once cut: error messages under the fields.
  useEffect(() => {
    setCut(false);

    if (!size) {
      return undefined;
    }

    const observer = new ResizeObserver(([{ contentRect: { height } }]) => {
      setCut((isCut) => height >= size[1] - TOLERANCE && (isCut || height <= size[1] + TOLERANCE));
    });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [size]);

  return (
    <div className="visitspage__form">
      <div ref={box} className="visitspage__form-box">
        <iframe
          ref={frame}
          data-tally-src={FORM_URL + FORM_OPTIONS}
          title={title}
          height="900"
          style={{ width: size ? `${size[0]}px` : '100%', marginTop: cut ? `${SPACE_ABOVE - size[2]}px` : 0 }}
        />
      </div>
      <a href={FORM_URL} target="_blank" rel="noopener">{link}</a>
    </div>
  );

};

export default RideForm;
