// ===== Theme toggle: 遵循系统偏好，仅在用户覆盖与系统不同时持久化 =====
(function () {
  var meta = document.querySelector('meta[name="color-scheme"]');
  var btn = document.getElementById("themeToggle");
  var mq = window.matchMedia("(prefers-color-scheme: dark)");

  function getStored() {
    try {
      var val = localStorage.getItem("color-scheme");
      return val === "light" || val === "dark" ? val : null;
    } catch (e) {
      return null;
    }
  }

  function applyScheme(stored) {
    if (!meta) return;
    meta.content = stored || "light dark";
  }

  if (btn) {
    btn.addEventListener("click", function () {
      var system = mq.matches ? "dark" : "light";
      var current = getStored() || system;
      var target = current === "dark" ? "light" : "dark";

      try {
        if (target === system) {
          localStorage.removeItem("color-scheme");
          applyScheme(null);
        } else {
          localStorage.setItem("color-scheme", target);
          applyScheme(target);
        }
      } catch (e) {
        applyScheme(target);
      }
    });
  }

  window.addEventListener("storage", function (e) {
    if (e.key === "color-scheme") {
      applyScheme(getStored());
    }
  });
})();

// ===== Scroll reveal =====
(function () {
  var els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("in-view"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
  els.forEach(function (el) { io.observe(el); });
})();

// ===== Copy buttons =====
(function () {
  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text).then(function () {
        var prev = btn.textContent;
        btn.textContent = "已复制";
        btn.classList.add("copied");
        setTimeout(function () {
          btn.textContent = prev;
          btn.classList.remove("copied");
        }, 1600);
      });
    });
  });
})();
