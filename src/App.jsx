import React, { useState, useEffect } from "react";
import { Route, Switch } from "wouter";
import Landing from "./pages/Landing";
import WhiteboardPage from "./pages/WhiteboardPage";

function App() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <Switch>
      <Route path="/" component={Landing} />

      <Route path="/whiteboard/:id">
        {(params) => (
          <WhiteboardPage
            roomId={params.id}
            theme={theme}
            toggleTheme={toggleTheme}
          />
        )}
      </Route>

      <Route>
        <div style={{ padding: "20px", textAlign: "center" }}>
          <h1>404 - Board Not Found</h1>
          <a href="/">Go Home</a>
        </div>
      </Route>
    </Switch>
  );
}

export default App;
