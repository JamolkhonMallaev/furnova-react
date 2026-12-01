import { createTheme } from '@mui/material/styles';
import { common } from '@mui/material/colors';
import shadow from './shadow';
import typography from './typography';

/**
 * FURNOVA ARCHITECTURAL LIGHT THEME
 */
const light = {
	palette: {
		type: 'light',
		background: {
			default: '#F8F7F4',
			paper: common.white,
		},
		primary: {
			contrastText: '#FFFFFF',
			main: '#C86D51',
		},
		secondary: {
			contrastText: '#1E1E1E',
			main: '#E8E1D5',
		},
		text: {
			primary: '#1E1E1E',
			secondary: '#6B6862',
			dark: common.black,
		},
	},
	components: {
		MuiContainer: {
			styleOverrides: {
				root: {
					height: '100%',
				},
			},
		},
		MuiCssBaseline: {
			styleOverrides: {
				html: { height: '100%' },
				body: {
					background: '#F8F7F4',
					color: '#1E1E1E',
					height: '100%',
					minHeight: '100%',
				},
			},
		},
	},
	shadow,
	typography,
};

let theme = createTheme(light);
theme = createTheme(theme, {
	components: {
		MuiContainer: {
			styleOverrides: {
				maxWidthLg: {
					[theme.breakpoints.up('lg')]: {
						maxWidth: '1300px',
					},
				},
			},
		},
	},
});

export default theme;