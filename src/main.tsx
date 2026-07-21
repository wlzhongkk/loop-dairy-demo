import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { FluentProvider, webLightTheme, type Theme } from "@fluentui/react-components";
import { HashRouter } from "react-router-dom";
import { App } from "./App";
import { LanguageProvider } from "./i18n/LanguageContext";
import { DemoProvider } from "./store/DemoContext";
import "./styles.css";

const dairyTheme: Theme = {
  ...webLightTheme,
  colorBrandBackground: "#0e5f4f",
  colorBrandBackgroundHover: "#0a4f42",
  colorBrandBackgroundPressed: "#073f35",
  colorBrandForeground1: "#0e5f4f",
  colorBrandForeground2: "#0a4f42",
  colorCompoundBrandForeground1: "#0e5f4f",
  colorCompoundBrandForeground1Hover: "#0a4f42",
  colorCompoundBrandStroke: "#0e5f4f",
  colorNeutralBackground1: "#fbfcfa",
  colorNeutralBackground2: "#f3f5f2",
  colorNeutralBackground3: "#eaeeea",
  colorNeutralForeground1: "#17211e",
  colorNeutralForeground2: "#51605b",
  colorNeutralStroke1: "#d8dfdb",
  colorNeutralStroke2: "#e6ebe8",
  fontFamilyBase: "'Manrope Variable', sans-serif",
  fontFamilyMonospace: "'IBM Plex Mono', monospace",
  borderRadiusMedium: "8px",
  borderRadiusLarge: "12px",
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <FluentProvider theme={dairyTheme}>
      <HashRouter>
        <LanguageProvider>
          <DemoProvider>
            <App />
          </DemoProvider>
        </LanguageProvider>
      </HashRouter>
    </FluentProvider>
  </React.StrictMode>,
);
