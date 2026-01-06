import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: '#2563eb', // Royal Blue
            light: '#60a5fa',
            dark: '#1d4ed8',
            contrastText: '#ffffff',
        },
        secondary: {
            main: '#0ea5e9', // Cyan
            light: '#38bdf8',
            dark: '#0284c7',
        },
        background: {
            default: '#0a192f', // Deep Navy
            paper: '#112240',
        },
        text: {
            primary: '#f8fafc',
            secondary: '#94a3b8',
        },
        divider: 'rgba(255, 255, 255, 0.12)',
    },
    typography: {
        fontFamily: '"Inter", "Outfit", sans-serif',
        h1: { fontFamily: 'Outfit', fontWeight: 700 },
        h2: { fontFamily: 'Outfit', fontWeight: 700 },
        h3: { fontFamily: 'Outfit', fontWeight: 700 },
        h4: { fontFamily: 'Outfit', fontWeight: 800 },
        h5: { fontFamily: 'Outfit', fontWeight: 700 },
        h6: { fontFamily: 'Outfit', fontWeight: 700 },
        button: {
            textTransform: 'none',
            fontWeight: 600,
        },
    },
    shape: {
        borderRadius: 12,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    scrollbarColor: "#6b7280 #0a192f",
                    "&::-webkit-scrollbar, & *::-webkit-scrollbar": {
                        width: 8,
                        height: 8,
                    },
                    "&::-webkit-scrollbar-track, & *::-webkit-scrollbar-track": {
                        background: "rgba(10, 25, 47, 0.5)",
                    },
                    "&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb": {
                        background: "rgba(255, 255, 255, 0.1)",
                        borderRadius: 10,
                        border: "2px solid transparent",
                        backgroundClip: "content-box",
                    },
                    "&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover": {
                        background: "rgba(37, 99, 235, 0.5)",
                    },
                },
                input: {
                    "&:-webkit-autofill": {
                        WebkitBoxShadow: "0 0 0 1000px #112240 inset !important",
                        WebkitTextFillColor: "#f8fafc !important",
                        transition: "background-color 5000s ease-in-out 0s",
                    },
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    padding: '10px 24px',
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: '0 8px 16px rgba(37, 99, 235, 0.2)',
                    },
                },
                containedPrimary: {
                    background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: '#112240',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                },
            },
        },
    },
});

export default theme;
