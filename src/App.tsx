import { useEffect, useMemo, useState } from "react";

import { ThemeProvider } from "@mui/material/styles";

import Box from "@mui/material/Box";

import TsuruToolbar from "./components/base/TsuruToolbar";
import TsuruRouter from "./views/router";
import TsuruSidebar from "./components/base/TsuruSidebar";
import { BrowserRouter, useLocation } from "react-router-dom";
import config from "./config";
import { AuthContextProvider } from "./contexts/auth";
import { CssBaseline, styled, useMediaQuery, useTheme } from "@mui/material";
import { createMaterialTheme } from "./style";
import { ThemeModeProvider, useThemeMode } from "./contexts/themeMode";

const sideBarOpenOnBoot = window.localStorage.tsuruSideBarOpen !== "false";

function App() {
  return (
    <ThemeModeProvider>
      <ThemedApp />
    </ThemeModeProvider>
  );
}

function ThemedApp() {
  const { mode } = useThemeMode();
  const theme = useMemo(() => createMaterialTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <AuthContextProvider>
        <BrowserRouter basename={config.prefix}>
          <AppContent />
        </BrowserRouter>
      </AuthContextProvider>
    </ThemeProvider>
  );
}

const MainBox = styled("main", {
  shouldForwardProp: (prop) => prop !== "expanded",
})<{
  expanded?: boolean;
}>(({ expanded }) => ({
  flexGrow: 1,
  // Lets wide content shrink instead of pushing the page sideways.
  minWidth: 0,
  paddingTop: "70px",
  paddingLeft: "10px",
  paddingRight: "10px",
  overflow: "auto",
  height: "100vh",
  transition: "margin-left 325ms cubic-bezier(0.4, 0, 0.6, 1) 0ms",
  marginLeft: "10px",
}));

const AppContent = () => {
  const [sideBarOpen, setSideBarOpenState] = useState(sideBarOpenOnBoot);
  // On small screens the sidebar is an overlay, closed until asked for.
  const isMobile = useMediaQuery(useTheme().breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setMobileOpen(false), [location.pathname]);

  const setSideBarOpen = (b: boolean) => {
    window.localStorage.tsuruSideBarOpen = b;
    setSideBarOpenState(b);
  };

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <CssBaseline />
      <TsuruToolbar
        onMenuClick={() => {
          if (isMobile) setMobileOpen(!mobileOpen);
          else setSideBarOpen(!sideBarOpen);
        }}
      />
      <TsuruSidebar
        expanded={isMobile || sideBarOpen}
        mobile={isMobile}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <MainBox expanded={sideBarOpen}>
        <TsuruRouter />
      </MainBox>
    </Box>
  );
};

export default App;
