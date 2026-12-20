import images from "@/content/portfolio-images.json";

type PortfolioImageProps = {
  asset: keyof typeof images;
  alt: string;
};

// The static export has no runtime image optimizer. These candidates are
// produced from the same manifest by scripts/generate-home-images.mjs.
export function PortfolioImage({ asset, alt }: PortfolioImageProps) {
  const { widths, sizes, ratio } = images[asset];
  const src = (width: number) => `/assets/images/home/${asset}-${width}.webp`;
  const width = widths[0];
  return (
    <img
      src={src(width)}
      srcSet={widths.map((w) => `${src(w)} ${w}w`).join(", ")}
      sizes={sizes}
      width={width}
      height={Math.round(width * ratio[1] / ratio[0])}
      alt={alt}
      loading={asset === "portrait" ? "eager" : "lazy"}
    />
  );
}
