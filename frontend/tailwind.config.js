/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Custom POS Color Palette
                pos: {
                    primary: '#1e40af',    // Deep Blue
                    secondary: '#64748b',  // Slate
                    success: '#16a34a',    // Rich Green
                    danger: '#dc2626',     // Bright Red
                    warning: '#d97706',    // Amber
                    info: '#0891b2',       // Cyan
                    dark: '#0f172a',       // Navy Dark
                    light: '#f8fafc',      // Cool Gray Light
                    surface: '#ffffff',    // Plain White
                    terminal: '#18181b',   // Zinc 900 for dark mode/terminal feel
                }
            },
            fontFamily: {
                'sans': ['Inter', 'system-ui', 'sans-serif'],
                'mono': ['JetBrains Mono', 'monospace'],
            },
        },
    },
    plugins: [],
}
