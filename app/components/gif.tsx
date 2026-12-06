// one of the site's gifs (public/gifs/, drawn by scripts/draw-gifs.py).
// `animated` ones have a still png beside them, served instead to visitors
// who ask for reduced motion: a gif cannot be paused from css.
export function Gif({
  name,
  width,
  height,
  alt,
  animated = false,
}: {
  name: string;
  width: number;
  height: number;
  alt: string;
  animated?: boolean;
}) {
  return (
    <picture>
      {animated && <source srcSet={`/gifs/${name}-still.png`} media="(prefers-reduced-motion: reduce)" />}
      {/* a plain img on purpose: next/image would re-encode the pixels */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/gifs/${name}.gif`}
        width={width}
        height={height}
        alt={alt}
        style={{ imageRendering: "pixelated", display: "inline-block" }}
      />
    </picture>
  );
}
