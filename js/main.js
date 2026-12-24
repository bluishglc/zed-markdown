(function () {
  document.documentElement.classList.add("js");

  // Remember the language the reader picks, and keep them at the same section.
  document.querySelectorAll("[data-set-lang]").forEach(function (link) {
    // Opened from disk, a folder shows its file list, so name the file.
    if (location.protocol === "file:") {
      link.href += "index.html";
    }
    link.addEventListener("click", function () {
      try {
        localStorage.setItem("zed-markdown-lang", link.dataset.setLang);
      } catch (e) {}
      link.hash = location.hash;
    });
  });

  // Count this visit with Vercount and show the total. Its own script gives up after 5 seconds,
  // which is too short on slow routes, so call the API directly and wait longer.
  // The cookie and storage names are Vercount's, so visitors it already knows are not counted as new.
  (function () {
    var box = document.querySelector(".visits");
    if (!box || !window.fetch || location.protocol === "file:") {
      return;
    }
    var value = box.querySelector("strong");
    var last = null;
    try {
      last = JSON.parse(localStorage.getItem("visitorCountData")).site_pv || null;
    } catch (e) {}
    if (last) {
      value.textContent = last;
    }
    box.hidden = false;

    var cookie = "vercount_uv_" + location.host.replace(/[^a-zA-Z0-9_-]/g, "_") + "=1";
    var isNew = document.cookie.split("; ").indexOf(cookie) < 0;
    if (isNew) {
      document.cookie = cookie + "; path=/; max-age=31536000; samesite=lax";
    }
    var abort = new AbortController();
    var timer = setTimeout(function () {
      abort.abort();
    }, 15000);
    // No retry: a request that timed out may still have been counted.
    fetch("https://events.vercount.one/api/v2/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: location.href, isNewUv: isNew }),
      signal: abort.signal,
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (result) {
        if (result.status !== "success" || !(result.data.site_pv > 0)) {
          throw new Error("no count");
        }
        value.textContent = result.data.site_pv;
        try {
          localStorage.setItem("visitorCountData", JSON.stringify(result.data));
        } catch (e) {}
      })
      .catch(function () {
        box.hidden = !last;
      })
      .then(function () {
        clearTimeout(timer);
      });
  })();

  // Readers who ask for reduced motion get the videos paused, with controls to play them themselves.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("video[autoplay]").forEach(function (video) {
      video.removeAttribute("autoplay");
      video.pause();
      video.controls = true;
    });
  }

  // Content already on screen shows at once, without waiting for the observer.
  var items = Array.prototype.filter.call(document.querySelectorAll(".reveal"), function (item) {
    if (item.getBoundingClientRect().top < window.innerHeight) {
      item.classList.add("is-visible");
      return false;
    }
    return true;
  });
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (item) {
      item.classList.add("is-visible");
    });
    return;
  }
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );
  items.forEach(function (item) {
    observer.observe(item);
  });
})();
