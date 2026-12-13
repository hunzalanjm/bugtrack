try {
  if (window.localStorage.getItem("bugtrack-theme") === "dark") {
    document.documentElement.classList.add("dark");
  }
} catch {}
