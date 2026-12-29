// Premium Phosphor Duotone & Glass Stroke Icon System (2027 Spec)
import React from 'react';
import Svg, { Path, Circle, Rect, Line, Polyline, Polygon, G } from 'react-native-svg';

const C: Record<string, any> = { Path, Circle, Rect, Line, Polyline, Polygon, G };

type Kid = { c: string; p: Record<string, string> };
const DEFS: Record<string, { vb: string; kids: Kid[] }> = {
  // --- Tab Icons: Duotone & Glass Line Art ---
  "bell": {
    "vb": "0 0 24 24",
    "kids": [
      {
        "c": "Path",
        "p": {
          "fill": "none",
          "stroke": "currentColor",
          "strokeWidth": "2",
          "strokeLinecap": "round",
          "strokeLinejoin": "round",
          "d": "M12 2a6 6 0 0 0-6 6v3.586l-.707.707A1 1 0 0 0 5 13v2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2a1 1 0 0 0-.293-.707L18 11.586V8a6 6 0 0 0-6-6zM9.5 17a2.5 2.5 0 0 0 5 0"
        }
      }
    ]
  },
  "bell-fill": {
    "vb": "0 0 24 24",
    "kids": [
      {
        "c": "Path",
        "p": {
          "fill": "currentColor",
          "opacity": "0.18",
          "d": "M12 2a6 6 0 0 0-6 6v3.586l-.707.707A1 1 0 0 0 5 13v2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2a1 1 0 0 0-.293-.707L18 11.586V8a6 6 0 0 0-6-6z"
        }
      },
      {
        "c": "Path",
        "p": {
          "fill": "none",
          "stroke": "currentColor",
          "strokeWidth": "2.2",
          "strokeLinecap": "round",
          "strokeLinejoin": "round",
          "d": "M12 2a6 6 0 0 0-6 6v3.586l-.707.707A1 1 0 0 0 5 13v2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2a1 1 0 0 0-.293-.707L18 11.586V8a6 6 0 0 0-6-6zM9.5 17a2.5 2.5 0 0 0 5 0"
        }
      },
      {
        "c": "Circle",
        "p": {
          "fill": "#F97316",
          "cx": "18",
          "cy": "5",
          "r": "3.5"
        }
      }
    ]
  },

  "logout": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" } }
    ]
  },

  // --- Craft Specific Icons (الخدمات والحرف الأساسية) ---
  "sabaka": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M4 12h5l3-3h4a3 3 0 0 1 3 3v6M12 9V5a2 2 0 0 1 2-2h3M7 12v5a3 3 0 0 0 3 3h4" } },
      { "c": "Circle", "p": { "fill": "currentColor", "cx": "17", "cy": "15", "r": "1.5" } }
    ]
  },
  "plumb": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M4 12h5l3-3h4a3 3 0 0 1 3 3v6M12 9V5a2 2 0 0 1 2-2h3M7 12v5a3 3 0 0 0 3 3h4" } }
    ]
  },
  "pipe": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M4 12h5l3-3h4a3 3 0 0 1 3 3v6M12 9V5a2 2 0 0 1 2-2h3M7 12v5a3 3 0 0 0 3 3h4" } }
    ]
  },

  "kahraba": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M13 2L3 14h8l-1 8 11-12h-8l1-8z" } }
    ]
  },
  "bolt": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M13 2L3 14h8l-1 8 11-12h-8l1-8z" } }
    ]
  },
  "elec": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M13 2L3 14h8l-1 8 11-12h-8l1-8z" } }
    ]
  },

  "takyeef": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Rect", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "x": "3", "y": "4", "width": "18", "height": "9", "rx": "2.2" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "d": "M6 17c1.5 1 3 1 4.5 0s3-1 4.5 0M6 20c1.5 1 3 1 4.5 0s3-1 4.5 0M7 9h10" } }
    ]
  },
  "ac": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Rect", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "x": "3", "y": "4", "width": "18", "height": "9", "rx": "2.2" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "d": "M6 17c1.5 1 3 1 4.5 0s3-1 4.5 0M6 20c1.5 1 3 1 4.5 0s3-1 4.5 0M7 9h10" } }
    ]
  },

  "nagara": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M3 18h18M4 14l3.5-3.5 2 2 3.5-3.5 2 2 4-4M4 5h16v5H4z" } }
    ]
  },
  "carp": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M3 18h18M4 14l3.5-3.5 2 2 3.5-3.5 2 2 4-4M4 5h16v5H4z" } }
    ]
  },
  "saw": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M3 18h18M4 14l3.5-3.5 2 2 3.5-3.5 2 2 4-4M4 5h16v5H4z" } }
    ]
  },

  "dehanat": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Rect", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "x": "4", "y": "3", "width": "16", "height": "6", "rx": "2" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 9v4a2 2 0 0 1-2 2H8.5v6.5" } }
    ]
  },
  "paint": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Rect", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "x": "4", "y": "3", "width": "16", "height": "6", "rx": "2" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 9v4a2 2 0 0 1-2 2H8.5v6.5" } }
    ]
  },
  "roller": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Rect", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "x": "4", "y": "3", "width": "16", "height": "6", "rx": "2" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 9v4a2 2 0 0 1-2 2H8.5v6.5" } }
    ]
  },

  "aluminum": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Rect", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "x": "3", "y": "3", "width": "18", "height": "18", "rx": "2.2" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "d": "M12 3v18M3 12h18" } }
    ]
  },
  "alu": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Rect", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "x": "3", "y": "3", "width": "18", "height": "18", "rx": "2.2" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "d": "M12 3v18M3 12h18" } }
    ]
  },
  "window": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Rect", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "x": "3", "y": "3", "width": "18", "height": "18", "rx": "2.2" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "d": "M12 3v18M3 12h18" } }
    ]
  },

  "mahara": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 3L3 12l4 4 9-9zM14 11l4 4a2 2 0 0 1 0 2.8l-1.2 1.2a2 2 0 0 1-2.8 0L10 15" } }
    ]
  },
  "plaster": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 3L3 12l4 4 9-9zM14 11l4 4a2 2 0 0 1 0 2.8l-1.2 1.2a2 2 0 0 1-2.8 0L10 15" } }
    ]
  },
  "trowel": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 3L3 12l4 4 9-9zM14 11l4 4a2 2 0 0 1 0 2.8l-1.2 1.2a2 2 0 0 1-2.8 0L10 15" } }
    ]
  },

  "tanzif": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 2l2.2 5.3L19.5 9.5l-5.3 2.2L12 17l-2.2-5.3L4.5 9.5l5.3-2.2zM19 15.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" } }
    ]
  },
  "clean": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 2l2.2 5.3L19.5 9.5l-5.3 2.2L12 17l-2.2-5.3L4.5 9.5l5.3-2.2zM19 15.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" } }
    ]
  },
  "sparkle": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 2l2.2 5.3L19.5 9.5l-5.3 2.2L12 17l-2.2-5.3L4.5 9.5l5.3-2.2zM19 15.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" } }
    ]
  },

  // --- General Icons ---
  "sun": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Circle", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "cx": "12", "cy": "12", "r": "4" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "d": "M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" } }
    ]
  },
  "moon": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" } }
    ]
  },
  "arrow": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2.2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M19 12H5M11 18l-6-6 6-6" } }
    ]
  },
  "star": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "currentColor", "stroke": "currentColor", "strokeWidth": "1.2", "strokeLinejoin": "round", "d": "m12 2.5 3 6.1 6.7.9-4.8 4.7 1.1 6.7L12 17.7l-6 3.2 1.1-6.7-4.8-4.7 6.7-.9z" } }
    ]
  },
  "shield": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "d": "M12 3l7 3v5.5c0 4.3-2.9 7.7-7 9.5-4.1-1.8-7-5.2-7-9.5V6z" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "m9 12 2.2 2.2L15.5 10" } }
    ]
  },
  "check": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2.5", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "m5 12.5 4.5 4.5L19 7" } }
    ]
  },
  "clock": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Circle", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "cx": "12", "cy": "12", "r": "8.5" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 7.5V12l3 2" } }
    ]
  },
  "pin": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "d": "M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15 12 21 12 21z" } },
      { "c": "Circle", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "cx": "12", "cy": "10", "r": "2.4" } }
    ]
  },
  "phone": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "d": "M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v14A1.5 1.5 0 0 1 17 20.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "d": "M10.5 17.5h3" } }
    ]
  },
  "info": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Circle", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "cx": "12", "cy": "12", "r": "9" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "d": "M12 11v5.5M12 7.8v.4" } }
    ]
  },
  "alert": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "strokeLinejoin": "round", "d": "M12 3.8 21 19.5H3z" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinecap": "round", "d": "M12 9.5v4.2M12 16.6v.4" } }
    ]
  },
  "cash": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Rect", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "x": "3", "y": "5.5", "width": "18", "height": "13", "rx": "2.4" } },
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "strokeLinejoin": "round", "d": "M3 10h18" } },
      { "c": "Circle", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2", "cx": "12", "cy": "14", "r": "2" } }
    ]
  },
  "x": {
    "vb": "0 0 24 24",
    "kids": [
      { "c": "Path", "p": { "fill": "none", "stroke": "currentColor", "strokeWidth": "2.2", "strokeLinecap": "round", "d": "m6 6 12 12M18 6 6 18" } }
    ]
  }
};

export type IconName = keyof typeof DEFS | string;

export function Icon({ name, size = 20, color = '#1B2230' }: { name: IconName; size?: number; color?: string }) {
  const def = DEFS[name] || DEFS['wrench'];
  return (
    <Svg width={size} height={size} viewBox={def.vb} fill="none">
      {def.kids.map((k, i) => {
        const Comp = C[k.c] || Path;
        const p: Record<string, any> = {};
        for (const key of Object.keys(k.p)) {
          const v = k.p[key];
          p[key] = v === 'currentColor' ? color : v;
        }
        return <Comp key={i} {...p} />;
      })}
    </Svg>
  );
}

export function PhosphorIcon(props: { name: IconName; size?: number; color?: string }) {
  return <Icon {...props} />;
}
