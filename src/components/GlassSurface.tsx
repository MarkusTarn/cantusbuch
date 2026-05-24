import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

import { palette } from '../theme/tokens';

type GlassIntensity = 'thin' | 'regular' | 'thick';

type GlassSurfaceProps = ViewProps & {
  intensity?: GlassIntensity;
  radius?: number;
  bordered?: boolean;
};

const INTENSITY_FILL: Record<GlassIntensity, string> = {
  thin: palette.glass.thinFill,
  regular: palette.glass.regularFill,
  thick: palette.glass.thickFill,
};

const INTENSITY_BLUR: Record<GlassIntensity, number> = {
  thin: 20,
  regular: 30,
  thick: 40,
};

const GlassSurface = ({
  intensity = 'regular',
  radius = 14,
  bordered = true,
  style,
  children,
  ...rest
}: GlassSurfaceProps) => {
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    let isMounted = true;
    AccessibilityInfo.isReduceTransparencyEnabled?.().then((enabled) => {
      if (isMounted) setReduceTransparency(enabled);
    });
    const sub = AccessibilityInfo.addEventListener?.('reduceTransparencyChanged', (enabled) => {
      setReduceTransparency(enabled);
    });
    return () => {
      isMounted = false;
      sub?.remove?.();
    };
  }, []);

  const fill = INTENSITY_FILL[intensity];
  const blurAmount = INTENSITY_BLUR[intensity];
  const useOpaque = reduceTransparency || Platform.OS === 'web';

  const borderStyle = bordered
    ? { borderWidth: StyleSheet.hairlineWidth, borderColor: palette.glass.hairline }
    : null;

  if (useOpaque) {
    return (
      <View
        style={[
          { backgroundColor: palette.glass.opaqueFallback, borderRadius: radius },
          borderStyle,
          style,
        ]}
        {...rest}
      >
        {children}
      </View>
    );
  }

  return (
    <View style={[{ borderRadius: radius, overflow: 'hidden' }, borderStyle, style]} {...rest}>
      <BlurView
        intensity={blurAmount}
        tint="light"
        style={[StyleSheet.absoluteFillObject, { borderRadius: radius }]}
      />
      <View
        style={[StyleSheet.absoluteFillObject, { backgroundColor: fill, borderRadius: radius }]}
      />
      {children}
    </View>
  );
};

export default GlassSurface;
