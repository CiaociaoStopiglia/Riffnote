// src/app/layout.js
import './globals.css';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import AnalyticsTracker from './components/AnalyticsTracker';
import { ThemeProvider, THEME_BOOT_SCRIPT } from './context/ThemeContext';

export const metadata = {
    title: 'RiffNote. Toda Música Guardada.',
    description: 'Template do Codeverse',
};

export default function RootLayout({ children }) {
    return (
        <html lang="pt-BR" data-theme="dark" suppressHydrationWarning>
            <head>
                {/* aplica o tema salvo (claro/escuro) antes da primeira pintura */}
                {/* biome-ignore lint/security/noDangerouslySetInnerHtml: script fixo, sem dado do usuário */}
                <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
            </head>
            <body className="min-h-screen antialiased">
                <AuthProvider>
                    <AntdRegistry>
                        {/* ThemeProvider também aplica o tema do Ant Design */}
                        <ThemeProvider>{children}</ThemeProvider>
                    </AntdRegistry>
                    <Toaster />
                    <AnalyticsTracker />
                </AuthProvider>
            </body>
        </html>
    );
}
