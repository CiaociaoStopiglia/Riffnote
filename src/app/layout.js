// src/app/layout.js
import './globals.css';
import 'riffo/style.css';
import { Inter, Inter_Tight, Space_Mono } from 'next/font/google';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import AgeGate from './components/AgeGate';
import { NavHistory } from './components/BackLink';
import AnalyticsTracker from './components/AnalyticsTracker';
import SiteRiffo from './components/SiteRiffo';
import { ThemeProvider, THEME_BOOT_SCRIPT } from './context/ThemeContext';
import Natal from './components/natal/Natal';
import { SEASON } from './lib/season';

// Baixadas no build e servidas pelo próprio site: o navegador de quem visita
// não fala com o Google Fonts (que receberia o IP da pessoa).
const inter = Inter({ subsets: ['latin'], variable: '--ff-inter' });
const interTight = Inter_Tight({ subsets: ['latin'], variable: '--ff-inter-tight', preload: false });
const spaceMono = Space_Mono({
    subsets: ['latin'],
    weight: ['400', '700'],
    variable: '--ff-space-mono',
    preload: false,
});

export const metadata = {
    title: 'RiffNote. Toda Música Guardada.',
    description: 'Template do Codeverse',
};

export default function RootLayout({ children }) {
    return (
        <html
            lang="pt-BR"
            data-theme="dark"
            data-season={SEASON || undefined}
            className={`${inter.variable} ${interTight.variable} ${spaceMono.variable}`}
            suppressHydrationWarning
        >
            <head>
                {/* aplica o tema salvo (claro/escuro) antes da primeira pintura */}
                {/* biome-ignore lint/security/noDangerouslySetInnerHtml: script fixo, sem dado do usuário */}
                <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
            </head>
            <body className="min-h-screen antialiased">
                <AuthProvider>
                    <AntdRegistry>
                        {/* ThemeProvider também aplica o tema do Ant Design */}
                        <ThemeProvider>
                            {/* Riffo: pacote privado `riffo`, ligado ao site em SiteRiffo */}
                            <SiteRiffo>{children}</SiteRiffo>
                            {SEASON === 'natal' && <Natal />}
                            <AgeGate />
                            <NavHistory />
                        </ThemeProvider>
                    </AntdRegistry>
                    <Toaster />
                    <AnalyticsTracker />
                </AuthProvider>
            </body>
        </html>
    );
}
