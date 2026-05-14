import { useCallback, useEffect, useState } from 'react';
import { useAsyncStorage } from '@react-native-async-storage/async-storage';

type Theme = {
  palette: {
    primary: string;
    secondary: string;
    background: string;
    textPrimary: string;
  };
  sizing: {
    spacing: (value: number) => number;
    fontSize: (value: number) => number;
    radius: number;
  };
  shadows: {
    outset: string;
    inset: string;
  };
};

const defaultTheme: Theme = {
  palette: {
    primary: '#986ABC',
    secondary: '#596E95',
    background: '#E5E5E5',
    textPrimary: '#586E75',
  },
  sizing: {
    spacing: (value) => 8 * value,
    fontSize: (value) => value,
    radius: 5,
  },
  shadows: {
    outset: '-1px -1px 3px #FFFFFF, 1.5px 1.5px 3px rgba(174, 174, 192, 0.4)',
    inset: '4px 4px 8px rgba(255, 255, 255, 0.75), inset 2px 2px 8px #BDC3C7',
  },
};

const isTheme = (value: unknown): value is Theme => {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<Theme>;
  return Boolean(candidate.palette && candidate.sizing && candidate.shadows);
};

const useTheme = () => {
  const [theme, setTheme] = useState(defaultTheme);
  const { getItem, setItem } = useAsyncStorage('@settings');

  useEffect(() => {
    let isMounted = true;

    const readThemeSettingsFromStorage = async () => {
      const savedTheme = await getItem();
      if (!savedTheme) return;

      try {
        const parsedTheme = JSON.parse(savedTheme);
        if (isMounted && isTheme(parsedTheme)) {
          setTheme(parsedTheme);
        }
      } catch {
        // Ignore invalid persisted settings and continue with the default theme.
      }
    };

    readThemeSettingsFromStorage();

    return () => {
      isMounted = false;
    };
  }, [getItem]);

  const changeTheme = useCallback(
    async (newSettings: Theme) => {
      await setItem(JSON.stringify(newSettings));
      setTheme(newSettings);
    },
    [setItem],
  );

  return { theme, changeTheme };
};

export default useTheme;
