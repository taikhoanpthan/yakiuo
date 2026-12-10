import { BrowserRouter } from "react-router-dom";
import { ConfigProvider, theme as antdTheme } from "antd";
import { QueryClientProvider } from "@tanstack/react-query";

import { AuthProvider } from "./store/AuthContext";
import AppRouter from "./routes/AppRouter";
import { queryClient } from "./lib/queryClient";
import { ThemeProvider, useTheme } from "./store/ThemeContext";

function AppContent() {
  const { isDark } = useTheme();

  return (
    <QueryClientProvider client={queryClient}>
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: isDark ? "#bd8b61" : "#7a5236",
          colorInfo: isDark ? "#bd8b61" : "#7a5236",
          colorText: isDark ? "#f3eae2" : "#27231f",
          colorTextSecondary: isDark ? "#c4b5a8" : "#76675a",
          colorBorder: isDark ? "#554940" : "#dfd1c1",
          colorBgBase: isDark ? "#28231f" : "#f7f5f1",
          colorBgContainer: isDark ? "#342d28" : "#ffffff",
          colorBgElevated: isDark ? "#33271f" : "#fffaf5",
          colorFillAlter: isDark ? "#382b23" : "#f3ebe2",
          borderRadius: 12,
          fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        },

        components: {
          Card: {
            paddingLG: 20,
          },

          Table: {
            headerBg: isDark ? "#382b23" : "#f4ede5",
          },
        },
      }}
    >
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ConfigProvider>
    </QueryClientProvider>
  );
}

function App() {
  return <BrowserRouter><ThemeProvider><AppContent /></ThemeProvider></BrowserRouter>;
}

export default App;
