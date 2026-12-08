"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const SIDEBAR_COLLAPSED_KEY = "boarddocs:sidebar:rail-collapsed";
const TOC_COLLAPSED_KEY = "boarddocs:toc:collapsed";

interface DocsLayoutContextValue {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  tocCollapsed: boolean;
  toggleToc: () => void;
}

const DocsLayoutContext = createContext<DocsLayoutContextValue>({
  sidebarCollapsed: false,
  toggleSidebar: () => {},
  tocCollapsed: false,
  toggleToc: () => {},
});

export function DocsLayoutProvider({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tocCollapsed, setTocCollapsed] = useState(false);

  useEffect(() => {
    try {
      setSidebarCollapsed(
        window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1",
      );
      setTocCollapsed(window.localStorage.getItem(TOC_COLLAPSED_KEY) === "1");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleToc = useCallback(() => {
    setTocCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(TOC_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  return (
    <DocsLayoutContext.Provider
      value={{ sidebarCollapsed, toggleSidebar, tocCollapsed, toggleToc }}
    >
      {children}
    </DocsLayoutContext.Provider>
  );
}

export function useDocsLayout() {
  return useContext(DocsLayoutContext);
}
