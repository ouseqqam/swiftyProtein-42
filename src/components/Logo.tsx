import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '../theme';

type Props = { size: number; line?: string; atom?: string };

/** The letter S along two carbon rings, ending in two atoms. Same shape as assets/logo.svg. */
export default function Logo({ size, line = colors.onNavy, atom = colors.sky }: Props) {
  return (
    <Svg height={size} viewBox="-230 -230 460 460" width={size}>
      <Path
        d="M100-86.6 50-173.2-50-173.2-100-86.6-50 0 50 0 100 86.6 50 173.2-50 173.2-100 86.6"
        fill="none"
        stroke={line}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={48}
      />
      <Circle cx={100} cy={-86.6} fill={atom} r={50} />
      <Circle cx={-100} cy={86.6} fill={atom} r={50} />
    </Svg>
  );
}
