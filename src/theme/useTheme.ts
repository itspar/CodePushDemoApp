import { useColorScheme } from 'react-native';
import { getColors, Scheme, Colors } from './index';

export function useTheme(): { scheme: Scheme; colors: Colors; isDark: boolean } {
  const scheme: Scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, colors: getColors(scheme), isDark: scheme === 'dark' };
}
