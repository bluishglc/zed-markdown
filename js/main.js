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
