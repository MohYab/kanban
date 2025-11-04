import React, { createContext, useContext, useEffect, useState } from "react";

type ThemeState = {
  theme: "light" | "dark" | "blue";
  background?: string;
  setTheme: (t: ThemeState["theme"]) => void;
  setBackground: (url?: string) => void;
};

const ThemeContext = createContext<ThemeState | undefined>(undefined);

export const ThemeProvider: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const [theme, setThemeState] = useState<ThemeState["theme"]>("light");
  const [background, setBackgroundState] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    document.body.dataset.theme = theme;
    if (background) {
      document.body.style.backgroundImage = `url(${background})`;
      document.body.style.backgroundSize = "cover";
    } else {
      document.body.style.backgroundImage = "";
    }
  }, [theme, background]);

  const setTheme = (t: ThemeState["theme"]) => setThemeState(t);
  const setBackground = (url?: string) => setBackgroundState(url);

  return (
    <ThemeContext.Provider
      value={{ theme, background, setTheme, setBackground }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
};
