const nav = document.querySelector(".nav");
const toggle = document.querySelector(".menu-toggle");
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

toggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    projectCards.forEach((card) => {
      const tags = card.dataset.tags.split(" ");
      card.classList.toggle("is-hidden", filter !== "all" && !tags.includes(filter));
    });
  });
});

document.querySelectorAll("img[data-photo]").forEach((img) => {
  const photo = img.dataset.photo;
  const probe = new Image();
  probe.onload = () => {
    img.src = photo;
    img.classList.remove("is-placeholder");
  };
  probe.src = photo;
});

const actionVideos = document.querySelectorAll(".action-tile video");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

actionVideos.forEach((video) => {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  if (reduceMotion.matches) {
    video.pause();
    video.removeAttribute("autoplay");
    const poster = video.getAttribute("poster");
    if (poster) {
      const img = document.createElement("img");
      img.src = poster;
      img.alt = video.closest("figure")?.querySelector("figcaption")?.textContent || "";
      video.replaceWith(img);
    }
  }
});

if (!reduceMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.25 }
  );
  actionVideos.forEach((video) => observer.observe(video));
}
