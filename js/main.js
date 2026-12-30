const nav = document.querySelector(".nav");
const toggle = document.querySelector(".menu-toggle");
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");
const projectModal = document.querySelector("#project-modal");
const projectModalDialog = projectModal?.querySelector(".project-modal-dialog");
const projectModalContent = projectModal?.querySelector(".project-modal-content");
let lastFocusedCard = null;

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

function applyProjectFilter(filter) {
  filterButtons.forEach((item) => item.classList.toggle("is-active", item.dataset.filter === filter));
  projectCards.forEach((card) => {
    const tags = card.dataset.tags.split(" ");
    card.classList.toggle("is-hidden", filter !== "all" && !tags.includes(filter));
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyProjectFilter(button.dataset.filter);
  });
});

applyProjectFilter("recent");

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

function youtubeId(url) {
  try {
    const parsed = new URL(url, window.location.href);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "");
    }
    return parsed.searchParams.get("v");
  } catch {
    return null;
  }
}

function showStageMedia(stage, item) {
  stage.replaceChildren();
  const kind = item.dataset.kind;
  const src = item.dataset.src;
  const label = item.dataset.label || "";

  if (kind === "video") {
    const video = document.createElement("video");
    video.src = src;
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    if (item.dataset.poster) {
      video.poster = item.dataset.poster;
    }
    video.setAttribute("aria-label", label);
    stage.append(video);
    return;
  }

  if (kind === "youtube") {
    const id = youtubeId(src);
    const iframe = document.createElement("iframe");
    iframe.src = id ? `https://www.youtube.com/embed/${id}` : src;
    iframe.title = label;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    stage.append(iframe);
    return;
  }

  if (kind === "pdf") {
    const iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.title = label;
    stage.append(iframe);
    return;
  }

  const img = document.createElement("img");
  img.src = src;
  img.alt = label;
  stage.append(img);
}

function openProjectModal(card) {
  const template = card.querySelector(".project-detail");
  if (!projectModal || !projectModalContent || !template) {
    return;
  }

  lastFocusedCard = card;
  projectModalContent.replaceChildren(template.content.cloneNode(true));

  const title = projectModalContent.querySelector("h3");
  if (title) {
    title.id = "project-modal-title";
  }

  const chips = card.querySelector(".chip-row");
  if (chips) {
    const modalChips = chips.cloneNode(true);
    const dates = projectModalContent.querySelector(".project-dates");
    if (dates) {
      dates.after(modalChips);
    } else {
      title?.after(modalChips);
    }
  }

  const gallery = projectModalContent.querySelector(".project-gallery");
  if (gallery) {
    const items = [...gallery.querySelectorAll("[data-kind]")];
    const stage = document.createElement("div");
    stage.className = "project-modal-stage";
    const thumbs = document.createElement("div");
    thumbs.className = "project-thumbs";

    items.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "project-thumb";
      button.setAttribute("aria-label", item.dataset.label || `Media ${index + 1}`);
      const thumb = document.createElement("img");
      thumb.src = item.dataset.thumb || item.dataset.poster || item.dataset.src;
      thumb.alt = "";
      const caption = document.createElement("span");
      caption.textContent = item.dataset.label || "";
      button.append(thumb, caption);
      button.addEventListener("click", () => {
        thumbs.querySelectorAll(".project-thumb").forEach((node) => node.classList.remove("is-active"));
        button.classList.add("is-active");
        showStageMedia(stage, item);
      });
      thumbs.append(button);
      if (index === 0) {
        button.classList.add("is-active");
        showStageMedia(stage, item);
      }
    });

    gallery.remove();
    const media = document.createElement("div");
    media.className = items.length > 1 ? "project-modal-media" : "project-modal-media is-single";
    if (items.length > 1) {
      media.append(thumbs, stage);
    } else {
      media.append(stage);
    }
    projectModalContent.append(media);
  }

  projectModal.hidden = false;
  document.body.classList.add("modal-open");
  projectModalDialog?.focus();
}

function closeProjectModal() {
  if (!projectModal || projectModal.hidden) {
    return;
  }
  projectModal.hidden = true;
  document.body.classList.remove("modal-open");
  projectModalContent?.replaceChildren();
  lastFocusedCard?.focus();
  lastFocusedCard = null;
}

projectCards.forEach((card) => {
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.setAttribute("aria-haspopup", "dialog");
  const title = card.querySelector("h3")?.textContent?.trim();
  if (title) {
    card.setAttribute("aria-label", `${title} details`);
  }
  card.addEventListener("click", () => openProjectModal(card));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProjectModal(card);
    }
  });
});

projectModal?.addEventListener("click", (event) => {
  if (event.target.closest("[data-close-modal]")) {
    closeProjectModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeProjectModal();
    return;
  }

  if (event.key !== "Tab" || !projectModal || projectModal.hidden || !projectModalDialog) {
    return;
  }

  const focusable = [...projectModalDialog.querySelectorAll("button, a, iframe, video, [tabindex]:not([tabindex='-1'])")].filter(
    (node) => !node.hasAttribute("disabled")
  );
  if (!focusable.length) {
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
