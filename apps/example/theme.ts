import { createTheme } from '@bawantharajapaksha/purenative';

const light = {
  paper: '#F6F4EE', surface: '#FFFFFF', ink: '#18382E', muted: '#52675E',
  accent: '#176A4C', onAccent: '#FFFFFF', pale: '#E1EBE3', border: '#9CADA1',
  error: '#A02620', placeholder: '#62766A',
};
const dark: typeof light = {
  paper: '#101F19', surface: '#1C3027', ink: '#F0F5EE', muted: '#B6C9BC',
  accent: '#A0D8B2', onAccent: '#102A1C', pale: '#2A4436', border: '#6E8777',
  error: '#FFB4AB', placeholder: '#A0B3A7',
};

export const AppTheme = createTheme({ light, dark });
