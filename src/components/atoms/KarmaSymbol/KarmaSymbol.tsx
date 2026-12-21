type KarmaSymbolProps = {
  radius: number;
  lightClassName: string;
  darkClassName: string;
};

/**
 * The yin-yang (karma) symbol, drawn around the origin of the SVG it is placed in; the parent
 * moves it with a transform. The two class names colour the light and the dark half, and each half
 * carries the opposite half's dot.
 */
export const KarmaSymbol = ({ radius, lightClassName, darkClassName }: KarmaSymbolProps) => {
  const half = radius / 2;

  return (
    <>
      <circle className={lightClassName} r={radius} />
      <path
        className={darkClassName}
        d={`M0-${radius}A${radius} ${radius} 0 0 1 0 ${radius}A${half} ${half} 0 0 1 0 0A${half} ${half} 0 0 0 0-${radius}z`}
      />
      <circle className={darkClassName} cy={-half} r={radius / 6} />
      <circle className={lightClassName} cy={half} r={radius / 6} />
    </>
  );
};
