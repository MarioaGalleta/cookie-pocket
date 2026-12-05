/* Iconos SVG y logotipo. */
const ICONS = {
      home: '<path d="M4 11.2 12 4l8 7.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
      calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
      calculator: '<rect x="5" y="3.5" width="14" height="17" rx="3"/><path d="M8.5 8h7"/><path stroke-width="2.4" d="M9 12.5h.01M12 12.5h.01M15 12.5h.01M9 16.5h.01M12 16.5h.01M15 16.5h.01"/>',
      briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="3"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 13h17"/>',
      folder: '<path d="M3.5 8.5A2.5 2.5 0 0 1 6 6h3.2c.5 0 .9.2 1.2.5l1 1.1c.3.3.7.4 1.1.4H18a2.5 2.5 0 0 1 2.5 2.5v6.5A2.5 2.5 0 0 1 18 19.5H6A2.5 2.5 0 0 1 3.5 17z"/>',
      archive: '<rect x="3.5" y="4.5" width="17" height="4.5" rx="1.8"/><path d="M5 9v8.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
      user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5"/>',
      userPlus: '<circle cx="10" cy="8.5" r="3.5"/><path d="M3.5 20c.6-3.6 3.2-5.5 6.5-5.5M18 8v6M15 11h6"/>',
      lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
      faceid: '<path d="M4 8V6.5A2.5 2.5 0 0 1 6.5 4H8M16 4h1.5A2.5 2.5 0 0 1 20 6.5V8M20 16v1.5a2.5 2.5 0 0 1-2.5 2.5H16M8 20H6.5A2.5 2.5 0 0 1 4 17.5V16M9 10v1.2M15 10v1.2M12 10v3.2h-.8M9.2 15.6c.8.8 1.7 1.2 2.8 1.2s2-.4 2.8-1.2"/>',
      idcard: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.5-1.5 1.7-2.2 3-2.2s2.5.7 3 2.2M14 10h4M14 13.5h3"/>',
      mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/>',
      phone: '<rect x="7" y="3" width="10" height="18" rx="2.8"/><path d="M10.8 17.8h2.4"/>',
      bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
      search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
      chevL: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
      chevR: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
      arrowUR: '<path d="M8 16 16 8M9.5 8H16v6.5"/>',
      arrowR: '<path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5"/>',
      logout: '<path d="M10 4.5H6.5A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5H10M15 8l4 4-4 4M19 12H9"/>',
      card: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h3"/>',
      image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 4.8-4.5 3.7 3.5 2.5-2.3L20 17"/>',
      clipboard: '<rect x="5.5" y="5" width="13" height="15.5" rx="3"/><rect x="9" y="3" width="6" height="4" rx="1.5"/><path d="M9 12h6M9 15.5h4"/>',
      trash: '<path d="M4.5 7h15M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7M6.5 7l.8 11.2a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8L17.5 7"/>',
      x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18"/>',
      moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
      monitor: '<rect x="3" y="4.5" width="18" height="12.5" rx="2.6"/><path d="M8.5 20.5h7M12 17v3.5"/>',
      pin: '<path d="M9 4.5h6l-.8 5 3 3.2H6.8l3-3.2zM12 12.7V20"/>',
      pencil: '<path d="m4.5 19.5.8-3.8L16 5a2.1 2.1 0 0 1 3 3L8.3 18.7zM14.5 6.5l3 3"/>',
      doc: '<path d="M7.5 3.5H13l5.5 5.5v9.5a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM13 3.5V9h5.5"/>',
      clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
      swap: '<path d="M5 8.5h13M14.5 5 18 8.5 14.5 12M19 15.5H6M9.5 12 6 15.5 9.5 19"/>',
      sparkle: '<path d="M12 4c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/>',
      sliders: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
      bank: '<path d="M3.5 9 12 4l8.5 5zM6 11.5v5.5M10 11.5v5.5M14 11.5v5.5M18 11.5v5.5M4 20h16"/>',
      cash: '<rect x="3" y="6.5" width="18" height="11" rx="3"/><circle cx="12" cy="12" r="2.6"/><path stroke-width="2.4" d="M6.5 12h.01M17.5 12h.01"/>',
      timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 10.5V14l2 1.5M9.5 3.5h5"/>',
      pie: '<circle cx="12" cy="12" r="8.5"/><path d="M12 12V3.5M12 12h8.5"/>',
      percent: '<path d="M18.5 5.5 5.5 18.5"/><circle cx="7" cy="7" r="2.4"/><circle cx="17" cy="17" r="2.4"/>',
      sort: '<path d="M8 19V5M4.5 8.5 8 5l3.5 3.5M16 5v14M12.5 15.5 16 19l3.5-3.5"/>',
      check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.5 2.5 4.5-5"/>',
      undo: '<path d="M4.5 9.5H15a4.5 4.5 0 0 1 0 9H8M8 5.5l-3.5 4L8 13.5"/>',
      heart: '<path d="M12 19.5s-7-4.2-7-9.5A4 4 0 0 1 12 7.8 4 4 0 0 1 19 10c0 5.3-7 9.5-7 9.5z"/>',
      bookmark: '<path d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-4.2L6 20V5.5a1 1 0 0 1 1-1z"/>',
      reel: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 9l5 3-5 3z"/>',
      star: '<path d="M12 4.2l2.4 5 5.4.7-4 3.8 1 5.4L12 16.4 7.2 19l1-5.4-4-3.8 5.4-.7z"/>',
      starFill: '<path fill="currentColor" d="M12 4.2l2.4 5 5.4.7-4 3.8 1 5.4L12 16.4 7.2 19l1-5.4-4-3.8 5.4-.7z"/>',
      share: '<path d="M20 4 10.5 13.5M20 4l-6 16-3.5-6.5L4 10z"/>',
      bookmarkFill: '<path fill="currentColor" d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-4.2L6 20V5.5a1 1 0 0 1 1-1z"/>',
      download: '<path d="M12 4.5v11M7.5 11.5 12 16l4.5-4.5M5 19.5h14"/>',
      more: '<path stroke-width="3" d="M5.5 12h.01M12 12h.01M18.5 12h.01"/>',
      camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.2-2h4.6l1.2 2h2A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.2"/>',
      whatsapp: '<path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"/><path d="M9.5 9.2c.3-.5.7-.5 1-.2l1 1.2c.2.3.2.6 0 .9l-.5.6c.6 1 1.4 1.8 2.4 2.4l.6-.5c.3-.2.6-.2.9 0l1.2 1c.3.3.3.7-.2 1-.7.5-1.7.7-2.8.2-1.8-.8-3.4-2.4-4.2-4.2-.5-1.1-.3-2.1.2-2.8z"/>',
      copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M5.5 15.5H5A2.5 2.5 0 0 1 2.5 13V5A2.5 2.5 0 0 1 5 2.5h8A2.5 2.5 0 0 1 15.5 5v.5"/>',
      grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
      list: '<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><path stroke-width="2.6" d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>'
    };

    function ic(name, size) {
      const body = ICONS[name] || "";
      const style = size ? ` style="width:${size}px;height:${size}px"` : "";
      return `<svg class="ic"${style} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
    }

let _lg = 0;
function logoSVG(size = 24, fg = "currentColor") {
      const id = "lgm" + (++_lg), pts = [];
      for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; pts.push([50 + 15 * Math.cos(a), 50 + 15 * Math.sin(a)]); }
      const lines = pts.map((v, i) => {
        const n = pts[(i + 1) % 6], dx = v[0] - n[0], dy = v[1] - n[1], l = Math.hypot(dx, dy);
        return `<line x1="${v[0].toFixed(1)}" y1="${v[1].toFixed(1)}" x2="${(v[0] + dx / l * 80).toFixed(1)}" y2="${(v[1] + dy / l * 80).toFixed(1)}"/>`;
      }).join("");
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100"><mask id="${id}"><rect width="100" height="100" fill="#fff"/><g stroke="#000" stroke-width="5">${lines}</g><polygon points="${pts.map(p => p.join(",")).join(" ")}" fill="#000"/></mask><circle cx="50" cy="50" r="48" fill="${fg}" mask="url(#${id})"/></svg>`;
    }
    function brandOf(p) { return (!p.brandName || p.brandName === "MI ESTUDIO CREATIVO") ? "Mario Pocket" : p.brandName; }
