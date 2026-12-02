import { MD3LightTheme, adaptNavigationTheme } from 'react-native-paper';
import { DefaultTheme } from '@react-navigation/native';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#1877F2',
    primaryContainer: '#DCE8FF',
    secondary: '#42B72A',
  },
};

export const navTheme = adaptNavigationTheme({
  reactNavigationLight: DefaultTheme,
  materialLight: theme,
}).LightTheme;
