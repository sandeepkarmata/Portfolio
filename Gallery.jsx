import React from "react";
import { Maximize2 } from "lucide-react";
import PhotoSwipe from "photoswipe";
import "photoswipe/style.css";
import "./gallery.css";

const photos = {
  ncc: "Sandeep in NCC uniform",
  aws: "Group photograph at AWS Community Day Vadodara",
  mun: "Sandeep receiving an award at DPS Jamnagar Model United Nations",
  guitar: "Sandeep playing an electric guitar",
  speaker: "Sandeep speaking into a microphone during a presentation",
};
const posters = {
  art: ["Art", 1080, 1920],
  "make-it-happen": ["Make It Happen", 1080, 1350],
  "nothing-is-permanent": ["Nothing Is Permanent", 1080, 1350],
  "kaleshi-fufa": ["Kaleshi Fufa", 1080, 1350],
  "stay-sharp": ["Stay Sharp", 1080, 1920],
};
const source = (id) => import.meta.env.BASE_URL + "gallery/" + id + ".webp";

function openViewer(id) {
  const dataSource = Object.entries(posters).map(
    ([key, [alt, width, height]]) => ({ src: source(key), alt, width, height }),
  );
  const viewer = new PhotoSwipe({
    dataSource,
    index: Object.keys(posters).indexOf(id),
    zoom: false,
    wheelToZoom: true,
    bgOpacity: 0.96,
    paddingFn: ({ x, y }) => {
      const horizontal = Math.max(x * 0.06, (x - 1050) / 2);
      const vertical = Math.min(y * 0.24, Math.max(80, y * 0.13));
      return {
        top: vertical,
        bottom: vertical,
        left: horizontal,
        right: horizontal,
      };
    },
    showHideAnimationType: "fade",
    counter: false,
    arrowPrev: false,
    arrowNext: false,
    maxZoomLevel: (level) => Math.max(2, level.fit * 5),
  });
  const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : 180;
  function zoom(factor) {
    const slide = viewer.currSlide;
    if (slide)
      slide.zoomTo(
        factor ? slide.currZoomLevel * factor : slide.zoomLevels.initial,
        undefined,
        duration,
      );
  }
  viewer.on("uiRegister", () => {
    viewer.ui.registerElement({
      name: "download",
      title: "Download design",
      order: 15,
      isButton: true,
      html: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>',
      onClick: () => {
        const design = dataSource[viewer.currIndex];
        const link = document.createElement("a");
        link.href = design.src;
        link.download = design.alt + ".webp";
        link.click();
      },
    });
    viewer.ui.registerElement({
      name: "navigation",
      appendTo: "wrapper",
      onInit: (element) => {
        const caption = document.createElement("span");
        caption.setAttribute("aria-live", "polite");
        function arrow(label, symbol, action) {
          const button = document.createElement("button");
          button.type = "button";
          button.setAttribute("aria-label", label);
          button.textContent = symbol;
          button.onclick = action;
          return button;
        }
        element.append(
          arrow("Previous image", "←", () => viewer.prev()),
          caption,
          arrow("Next image", "→", () => viewer.next()),
        );
        const update = () => {
          caption.textContent =
            viewer.currIndex +
            1 +
            " / " +
            dataSource.length +
            " · " +
            dataSource[viewer.currIndex].alt;
        };
        update();
        viewer.on("change", update);
      },
    });
    for (const [name, title, html, factor, order] of [
      ["less", "Zoom out", "&minus;", 1 / 1.4, 10],
      ["fit", "Reset zoom", "Fit", 0, 11],
      ["more", "Zoom in", "+", 1.4, 12],
    ])
      viewer.ui.registerElement({
        name,
        title,
        html,
        order,
        isButton: true,
        onClick: () => zoom(factor),
      });
  });
  viewer.on("keydown", ({ originalEvent: e }) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "+" || e.key === "=") zoom(1.4);
    if (e.key === "-") zoom(1 / 1.4);
    if (e.key === "0") zoom(0);
  });
  viewer.init();
}

export function Picture({ id }) {
  return (
    <div
      className={"picture photo " + id}
      onContextMenu={(event) => event.preventDefault()}
    >
      <img loading="lazy" draggable={false} src={source(id)} alt={photos[id]} />
    </div>
  );
}

function Design({ id }) {
  const [label] = posters[id];
  return (
    <button
      type="button"
      className={"picture " + id}
      onClick={() => openViewer(id)}
      aria-haspopup="dialog"
      aria-label={"Enlarge " + label}
    >
      <img loading="lazy" src={source(id)} alt={label} />
      <Maximize2 size={17} aria-hidden="true" />
    </button>
  );
}

export function Posters() {
  return (
    <div className="posters">
      <h3>Design Work</h3>
      <div>
        {Object.keys(posters).map((id) => (
          <Design key={id} id={id} />
        ))}
      </div>
    </div>
  );
}
