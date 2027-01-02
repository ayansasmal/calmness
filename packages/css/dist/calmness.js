/*! CALMness v0.16.0 — Common App Language & Motion · github.com/ayansasmal/calmness */
/* CALMness behaviours — dependency-free, framework-agnostic.
   Everything is driven by classes and data attributes, so plain HTML, the Pi kiosk
   and React all share it. Auto-initialises on DOMContentLoaded and watches for new nodes.
   Icons: Lucide (ISC licence) — https://lucide.dev */
(function (global) {
  'use strict';
  var ICONS = {"arrow-down":"<path d=\"M12 5v14\" /> <path d=\"m19 12-7 7-7-7\" />","arrow-left":"<path d=\"m12 19-7-7 7-7\" /><path d=\"M19 12H5\" />","arrow-right":"<path d=\"M5 12h14\" /> <path d=\"m12 5 7 7-7 7\" />","arrow-up":"<path d=\"m5 12 7-7 7 7\" /> <path d=\"M12 19V5\" />","audio-lines":"<path d=\"M2 10v3\" /><path d=\"M6 6v11\" /><path d=\"M10 3v18\" /><path d=\"M14 8v7\" /><path d=\"M18 5v13\" /><path d=\"M22 10v3\" />","banknote":"<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" /><circle cx=\"12\" cy=\"12\" r=\"2\" /><path d=\"M6 12h.01M18 12h.01\" />","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />","blinds":"<path d=\"M3 3h18\" /> <path d=\"M20 7H8\" /> <path d=\"M20 11H8\" /> <path d=\"M10 19h10\" /> <path d=\"M8 15h12\" /> <path d=\"M4 3v14\" /> <circle cx=\"4\" cy=\"19\" r=\"2\" />","bus":"<path d=\"M8 6v6\" /><path d=\"M15 6v6\" /><path d=\"M2 12h19.6\" /><path d=\"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3\" /><circle cx=\"7\" cy=\"18\" r=\"2\" /><path d=\"M9 18h5\" /><circle cx=\"16\" cy=\"18\" r=\"2\" />","calendar":"<path d=\"M8 2v4\" /> <path d=\"M16 2v4\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M3 10h18\" />","camera":"<path d=\"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z\" /><circle cx=\"12\" cy=\"13\" r=\"3\" />","car":"<path d=\"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2\" /><circle cx=\"7\" cy=\"17\" r=\"2\" /><path d=\"M9 17h6\" /><circle cx=\"17\" cy=\"17\" r=\"2\" />","chart-pie":"<path d=\"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z\" /> <path d=\"M21.21 15.89A10 10 0 1 1 8 2.83\" />","check":"<path d=\"M20 6 9 17l-5-5\" />","chevron-down":"<path d=\"m6 9 6 6 6-6\" />","chevron-left":"<path d=\"m15 18-6-6 6-6\" />","chevron-right":"<path d=\"m9 18 6-6-6-6\" />","chevron-up":"<path d=\"m18 15-6-6-6 6\" />","circle-alert":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\" /> <line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\" />","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m9 12 2 2 4-4\" />","circle-help":"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\" /><path d=\"M12 17h.01\" />","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <polyline points=\"12 6 12 12 16 14\" />","cloud-sun":"<path d=\"M12 2v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"M20 12h2\" /> <path d=\"m19.07 4.93-1.41 1.41\" /> <path d=\"M15.947 12.65a4 4 0 0 0-5.925-4.128\" /> <path d=\"M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z\" />","coffee":"<path d=\"M10 2v2\" /> <path d=\"M14 2v2\" /> <path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\" /> <path d=\"M6 2v2\" />","command":"<path d=\"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3\" />","cpu":"<path d=\"M12 20v2\" /> <path d=\"M12 2v2\" /> <path d=\"M17 20v2\" /> <path d=\"M17 2v2\" /> <path d=\"M2 12h2\" /> <path d=\"M2 17h2\" /> <path d=\"M2 7h2\" /> <path d=\"M20 12h2\" /> <path d=\"M20 17h2\" /> <path d=\"M20 7h2\" /> <path d=\"M7 20v2\" /> <path d=\"M7 2v2\" /> <rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\" /> <rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\" />","credit-card":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\" /><line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\" />","eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />","eye-off":"<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49\" /> <path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\" /> <path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\" /> <path d=\"m2 2 20 20\" />","fan":"<path d=\"M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z\" /> <path d=\"M12 12v.01\" />","film":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M7 3v18\" /> <path d=\"M3 7.5h4\" /> <path d=\"M3 12h18\" /> <path d=\"M3 16.5h4\" /> <path d=\"M17 3v18\" /> <path d=\"M17 7.5h4\" /> <path d=\"M17 16.5h4\" />","gift":"<rect x=\"3\" y=\"8\" width=\"18\" height=\"4\" rx=\"1\" /><path d=\"M12 8v13\" /><path d=\"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7\" /><path d=\"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5\" />","heart":"<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" />","heart-pulse":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" /> <path d=\"M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\" />","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />","info":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 16v-4\" /> <path d=\"M12 8h.01\" />","keyboard":"<path d=\"M10 8h.01\" /><path d=\"M12 12h.01\" /><path d=\"M14 8h.01\" /><path d=\"M16 12h.01\" /><path d=\"M18 8h.01\" /><path d=\"M6 8h.01\" /><path d=\"M7 16h10\" /><path d=\"M8 12h.01\" /><rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\" />","landmark":"<line x1=\"3\" x2=\"21\" y1=\"22\" y2=\"22\" /><line x1=\"6\" x2=\"6\" y1=\"18\" y2=\"11\" /><line x1=\"10\" x2=\"10\" y1=\"18\" y2=\"11\" /><line x1=\"14\" x2=\"14\" y1=\"18\" y2=\"11\" /><line x1=\"18\" x2=\"18\" y1=\"18\" y2=\"11\" /><polygon points=\"12 2 20 7 4 7\" />","layers":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />","lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\" /> <path d=\"M9 18h6\" /> <path d=\"M10 22h4\" />","loader":"<path d=\"M12 2v4\" /> <path d=\"m16.2 7.8 2.9-2.9\" /> <path d=\"M18 12h4\" /> <path d=\"m16.2 16.2 2.9 2.9\" /> <path d=\"M12 18v4\" /> <path d=\"m4.9 19.1 2.9-2.9\" /> <path d=\"M2 12h4\" /> <path d=\"m4.9 4.9 2.9 2.9\" />","loader-circle":"<path d=\"M21 12a9 9 0 1 1-6.219-8.56\" />","lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /><path d=\"M7 11V7a5 5 0 0 1 10 0v4\" />","lock-open":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /><path d=\"M7 11V7a5 5 0 0 1 9.9-1\" />","mic":"<path d=\"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z\" /><path d=\"M19 10v2a7 7 0 0 1-14 0v-2\" /><line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\" />","mic-off":"<path d=\"M12 19v3\" /><path d=\"M15 9.34V5a3 3 0 0 0-5.68-1.33\" /><path d=\"M16.95 16.95A7 7 0 0 1 5 12v-2\" /><path d=\"M18.89 13.23A7 7 0 0 0 19 12v-2\" /><path d=\"m2 2 20 20\" /><path d=\"M9 9v3a3 3 0 0 0 5.12 2.12\" />","monitor":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\" /> <line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\" /> <line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\" />","moon":"<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\" />","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /><path d=\"m15 5 4 4\" />","piggy-bank":"<path d=\"M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z\" /> <path d=\"M2 9v1c0 1.1.9 2 2 2h1\" /> <path d=\"M16 11h.01\" />","pin":"<path d=\"M12 17v5\" /><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\" />","plane":"<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2\" />","plus":"<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />","receipt":"<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\" /> <path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\" /> <path d=\"M12 17.5v-11\" />","refrigerator":"<path d=\"M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6Z\" /> <path d=\"M5 10h14\" /> <path d=\"M15 7v6\" />","repeat":"<path d=\"m17 2 4 4-4 4\" /><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\" /><path d=\"m7 22-4-4 4-4\" /><path d=\"M21 13v1a4 4 0 0 1-4 4H3\" />","search":"<circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" />","settings":"<path d=\"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />","shield":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />","shirt":"<path d=\"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23\" />","shopping-cart":"<circle cx=\"8\" cy=\"21\" r=\"1\" /><circle cx=\"19\" cy=\"21\" r=\"1\" /><path d=\"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12\" />","sparkles":"<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" /> <path d=\"M4 17v2\" /> <path d=\"M5 18H3\" />","square":"<rect width=\"12\" height=\"12\" x=\"6\" y=\"6\" rx=\"2\" fill=\"currentColor\" />","store":"<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" /> <path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" /> <path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />","tag":"<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\" /> <circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />","thermometer":"<path d=\"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z\" />","train-front":"<path d=\"M8 3.1V7a4 4 0 0 0 8 0V3.1\" /> <path d=\"m9 15-1-1\" /> <path d=\"m15 15 1-1\" /> <path d=\"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z\" /> <path d=\"m8 19-2 3\" /> <path d=\"m16 19 2 3\" />","trending-down":"<polyline points=\"22 17 13.5 8.5 8.5 13.5 2 7\" /> <polyline points=\"16 17 22 17 22 11\" />","trending-up":"<polyline points=\"22 7 13.5 15.5 8.5 10.5 2 17\" /> <polyline points=\"16 7 22 7 22 13\" />","triangle-alert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />","undo-2":"<path d=\"M9 14 4 9l5-5\" /><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\" />","utensils":"<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\" /><path d=\"M7 2v20\" /><path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7\" />","volume-x":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" /><line x1=\"22\" x2=\"16\" y1=\"9\" y2=\"15\" /><line x1=\"16\" x2=\"22\" y1=\"9\" y2=\"15\" />","wallet":"<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" /> <path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />","washing-machine":"<path d=\"M3 6h3\" /> <path d=\"M17 6h.01\" /> <rect width=\"18\" height=\"20\" x=\"3\" y=\"2\" rx=\"2\" /> <circle cx=\"12\" cy=\"13\" r=\"5\" /> <path d=\"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5\" />","wifi":"<path d=\"M12 20h.01\" /><path d=\"M2 8.82a15 15 0 0 1 20 0\" /><path d=\"M5 12.859a10 10 0 0 1 14 0\" /><path d=\"M8.5 16.429a5 5 0 0 1 7 0\" />","x":"<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />","zap":"<path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\" />","minus":"<path d=\"M5 12h14\" />","upload":"<path d=\"M12 3v12\" /><path d=\"m17 8-5-5-5 5\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />","file":"<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\" /><path d=\"M14 2v4a2 2 0 0 0 2 2h4\" />","rotate-cw":"<path d=\"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8\" /><path d=\"M21 3v5h-5\" />","wifi-off":"<path d=\"M12 20h.01\" /><path d=\"M8.5 16.429a5 5 0 0 1 7 0\" /><path d=\"M5 12.859a10 10 0 0 1 5.17-2.69\" /><path d=\"M19 12.859a10 10 0 0 0-2.007-1.523\" /><path d=\"M2 8.82a15 15 0 0 1 4.177-2.643\" /><path d=\"M22 8.82a15 15 0 0 0-11.288-3.764\" /><path d=\"m2 2 20 20\" />"};
  var doc = global.document;
  var reduced = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: function () {} };
  var DONE = '__calm';
  var listeners = [];

  // Anything inside [data-calm-managed] belongs to a framework (e.g. @calmness/react): calmness.js never touches it.
  function managed(el) { return !!(el.closest && el.closest('[data-calm-managed]')); }
  function $$(root, sel) {
    var out = []; if (root.matches && root.matches(sel)) out.push(root);
    return out.concat([].slice.call(root.querySelectorAll ? root.querySelectorAll(sel) : [])).filter(function (el) { return !managed(el); });
  }
  function once(el, key) { el[DONE] = el[DONE] || {}; if (el[DONE][key]) return false; el[DONE][key] = true; return true; }
  function emit(el, name, detail) { el.dispatchEvent(new CustomEvent('calm:' + name, { bubbles: true, detail: detail })); }

  // ---------- icons ----------
  function icon(name, extra) {
    var body = ICONS[name]; if (!body) return '';
    return '<svg class="calm-icon' + (extra ? ' ' + extra : '') + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }
  function initIcons(root) {
    $$(root, '[data-icon]').forEach(function (el) {
      // Only placeholders become icons; an <option data-icon> (smart dropdown) keeps its text.
      if (el.tagName === 'svg' || el.tagName === 'OPTION' || el.tagName === 'SELECT' || !once(el, 'icon')) return;
      var html = icon(el.getAttribute('data-icon'), el.getAttribute('class') || '');
      if (el.getAttribute('style')) html = html.replace('<svg ', '<svg style="' + el.getAttribute('style').replace(/"/g, '&quot;') + '" ');
      el.outerHTML = html;
    });
  }

  // ---------- sliding indicator (segmented + tabs + nav) ----------
  function moveInk(container, active, ink) {
    if (!active || !ink) return;
    var c = container.getBoundingClientRect(), a = active.getBoundingClientRect();
    ink.style.setProperty('--_x', (a.left - c.left + container.scrollLeft) + 'px');
    ink.style.setProperty('--_w', a.width + 'px');
  }
  function initSeg(root) {
    $$(root, '.calm-seg').forEach(function (seg) {
      if (!once(seg, 'seg')) return;
      var thumb = seg.querySelector('.calm-seg__thumb');
      if (!thumb) { thumb = doc.createElement('span'); thumb.className = 'calm-seg__thumb'; seg.prepend(thumb); }
      var opts = [].slice.call(seg.querySelectorAll('.calm-seg__opt'));
      function sync() { moveInk(seg, seg.querySelector('[aria-pressed="true"]') || opts[0], thumb); }
      opts.forEach(function (o) {
        o.addEventListener('click', function () {
          opts.forEach(function (x) { x.setAttribute('aria-pressed', String(x === o)); });
          sync(); emit(seg, 'change', { value: o.value || o.textContent.trim() });
        });
      });
      thumb.style.transition = 'none'; sync(); thumb.offsetWidth; thumb.style.transition = '';
      new ResizeObserver(sync).observe(seg);
    });
  }
  function initTabs(root) {
    $$(root, '.calm-tabs').forEach(function (tabs) {
      if (!once(tabs, 'tabs')) return;
      var list = tabs.querySelector('.calm-tabs__list');
      var ink = list.querySelector('.calm-tabs__ink');
      if (!ink) { ink = doc.createElement('span'); ink.className = 'calm-tabs__ink'; list.appendChild(ink); }
      var tabEls = [].slice.call(list.querySelectorAll('.calm-tabs__tab'));
      function select(t, focus) {
        tabEls.forEach(function (x) {
          var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
          var p = doc.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on;
        });
        if (focus) t.focus();
        moveInk(list, t, ink); emit(tabs, 'change', { tab: t.id });
      }
      tabEls.forEach(function (t, i) {
        t.setAttribute('role', 'tab');
        t.addEventListener('click', function () { select(t); });
        t.addEventListener('keydown', function (e) {
          var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (d) { e.preventDefault(); select(tabEls[(i + d + tabEls.length) % tabEls.length], true); }
        });
      });
      list.setAttribute('role', 'tablist');
      ink.style.transition = 'none';
      select(list.querySelector('[aria-selected="true"]') || tabEls[0]);
      ink.offsetWidth; ink.style.transition = '';
      new ResizeObserver(function () { moveInk(list, list.querySelector('[aria-selected="true"]'), ink); }).observe(list);
    });
  }

  // ---------- fields, slider, stepper ----------
  var fieldId = 0;
  function initFields(root) {
    // The label alone names the control; the hint and the error describe it, and an error marks it invalid.
    $$(root, '.calm-field').forEach(function (f) {
      if (!once(f, 'field')) return;
      function link() {
        var c = f.querySelector(':scope > .calm-field__control > :is(input, select, textarea)'), label = f.querySelector(':scope > .calm-field__label');
        if (!c || c.closest('.calm-combo')) return;
        var id = function (el) { return el.id || (el.id = 'calm-f' + (++fieldId)); };
        if (label && f.tagName === 'LABEL' && !c.hasAttribute('aria-label') && !c.hasAttribute('aria-labelledby')) c.setAttribute('aria-labelledby', id(label));
        var notes = [].slice.call(f.querySelectorAll(':scope > .calm-field__hint, :scope > .calm-field__error')).map(id);
        var own = (c.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && !/^calm-f\d/.test(x) && notes.indexOf(x) < 0; });
        var all = own.concat(notes).join(' ');
        if (all !== (c.getAttribute('aria-describedby') || '')) { if (all) c.setAttribute('aria-describedby', all); else c.removeAttribute('aria-describedby'); }
        if (f.hasAttribute('data-invalid')) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid');
        var err = f.querySelector(':scope > .calm-field__error'); if (err && !err.hasAttribute('role')) err.setAttribute('role', 'alert');
      }
      link();
      new MutationObserver(link).observe(f, { attributes: true, attributeFilter: ['data-invalid'], childList: true });
    });
    $$(root, '.calm-slider').forEach(function (s) {
      var i = s.querySelector('input[type="range"]'); if (!i || !once(s, 'slider')) return;
      var out = s.querySelector('.calm-slider__value');
      function show() {
        var lo = +i.min || 0, hi = i.max === '' ? 100 : +i.max, text = (s.dataset.prefix || '') + i.value + (s.dataset.suffix || '');
        i.style.setProperty('--_p', (hi > lo ? (i.value - lo) / (hi - lo) * 100 : 0) + '%');
        if (out) out.textContent = text; i.setAttribute('aria-valuetext', text);
      }
      show(); i.addEventListener('input', show); i.addEventListener('calm:sync', show); // after setting value from code
      i.addEventListener('change', function () { emit(s, 'change', { value: +i.value }); });
    });
    $$(root, '.calm-stepper').forEach(function (s) {
      var i = s.querySelector('input'); if (!i || !once(s, 'stepper')) return;
      var name = s.dataset.name || i.getAttribute('aria-label') || 'number';
      if (!i.hasAttribute('aria-label') && !i.labels.length) i.setAttribute('aria-label', name);
      function make(what, ic) { var b = doc.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', what + ' ' + name); b.innerHTML = icon(ic); return b; }
      var less = make('Less', 'minus'), more = make('More', 'plus');
      s.prepend(less); s.append(more);
      function ends() { var v = +i.value; less.disabled = i.disabled || (i.min !== '' && v <= +i.min); more.disabled = i.disabled || (i.max !== '' && v >= +i.max); }
      function changed() { ends(); emit(s, 'change', { value: +i.value }); }
      function step(up) { if (up) i.stepUp(); else i.stepDown(); i.dispatchEvent(new Event('input', { bubbles: true })); changed(); }
      less.addEventListener('click', function () { step(false); }); more.addEventListener('click', function () { step(true); });
      i.addEventListener('change', function () {
        var v = i.value === '' ? +i.min || 0 : +i.value; if (i.min !== '') v = Math.max(+i.min, v); if (i.max !== '') v = Math.min(+i.max, v);
        i.value = v; changed();
      });
      i.addEventListener('input', ends); ends();
    });
  }

  // ---------- switch & device tile ----------
  function initToggles(root) {
    $$(root, '.calm-switch__track').forEach(function (t) {
      if (!once(t, 'switch')) return;
      t.setAttribute('role', 'switch');
      if (!t.hasAttribute('aria-checked')) t.setAttribute('aria-checked', 'false');
      t.addEventListener('click', function () {
        var on = t.getAttribute('aria-checked') !== 'true'; t.setAttribute('aria-checked', String(on)); emit(t, 'change', { checked: on });
      });
    });
    $$(root, '.calm-tile').forEach(function (t) {
      if (!once(t, 'tile')) return;
      if (!t.hasAttribute('aria-pressed')) t.setAttribute('aria-pressed', 'false');
      t.addEventListener('pointerdown', function (e) {
        var r = t.getBoundingClientRect();
        t.style.setProperty('--_x', (e.clientX - r.left) + 'px'); t.style.setProperty('--_y', (e.clientY - r.top) + 'px');
      });
      t.addEventListener('click', function () {
        var on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', String(on));
        var s = t.querySelector('.calm-tile__state'); if (s && s.dataset.on) s.textContent = on ? s.dataset.on : s.dataset.off;
        emit(t, 'change', { on: on });
      });
    });
  }

  // ---------- in-view: reveals, counters, rings, bars ----------
  var io = global.IntersectionObserver ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); play(e.target); });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 }) : null;

  function play(el) {
    if (el.classList.contains('calm-reveal')) el.setAttribute('data-in', '');
    if (el.hasAttribute('data-calm-count')) countUp(el);
    if (el.classList.contains('calm-bar')) { var f = el.querySelector('.calm-bar__fill'); if (f) f.style.setProperty('--_v', Math.min(1, +el.dataset.value || 0)); }
    if (el.classList.contains('calm-ring')) { var c = el.querySelector('.calm-ring__value'); if (c) c.style.strokeDashoffset = c.dataset.target; }
  }
  function fmt(el, n) {
    var dp = +(el.dataset.decimals || 0);
    var s = Number(n).toLocaleString('en-AU', { minimumFractionDigits: dp, maximumFractionDigits: dp });
    return (el.dataset.prefix || '') + s + (el.dataset.suffix || '');
  }
  function countUp(el) {
    var target = +el.getAttribute('data-calm-count');
    if (reduced.matches) { el.textContent = fmt(el, target); return; }
    var start = performance.now(), dur = 900;
    (function step(now) {
      var t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(el, target * e);
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }
  function initInView(root) {
    $$(root, '[data-stagger]').forEach(function (p) {
      [].slice.call(p.children).forEach(function (c, i) { c.style.setProperty('--_i', i); });
    });
    $$(root, '.calm-ring').forEach(function (r) {
      if (!once(r, 'ring')) return;
      var size = +(r.dataset.size || 96), stroke = +(r.dataset.stroke || 8), v = Math.max(0, Math.min(1, +r.dataset.value || 0));
      var rad = (size - stroke) / 2, len = 2 * Math.PI * rad;
      var label = r.innerHTML;
      r.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" fill="none" stroke-width="' + stroke + '">' +
        '<circle class="calm-ring__track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + rad + '"/>' +
        '<circle class="calm-ring__value" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + rad + '" stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '" data-target="' + len * (1 - v) + '"/></svg>' +
        '<div class="calm-ring__label">' + label + '</div>';
    });
    $$(root, '.calm-reveal, [data-calm-count], .calm-bar, .calm-ring').forEach(function (el) {
      if (!once(el, 'view')) return;
      if (el.hasAttribute('data-calm-count')) el.textContent = fmt(el, 0);
      if (io && !reduced.matches) io.observe(el); else play(el);
    });
  }

  // ---------- carousel ----------
  function initCarousels(root) {
    $$(root, '.calm-carousel').forEach(function (car) {
      if (!once(car, 'carousel')) return;
      var track = car.querySelector('.calm-carousel__track');
      var slides = [].slice.call(track.children);
      var dots = car.querySelector('.calm-carousel__dots');
      var current = 0, timer = null, paused = false;
      if (dots) {
        dots.innerHTML = '';
        slides.forEach(function (s, i) {
          var b = doc.createElement('button'); b.type = 'button'; b.className = 'calm-carousel__dot';
          b.setAttribute('aria-label', 'Slide ' + (i + 1)); b.addEventListener('click', function () { go(i); }); dots.appendChild(b);
        });
      }
      function mark(i) {
        current = i;
        if (dots) [].slice.call(dots.children).forEach(function (d, j) { d.setAttribute('aria-current', String(i === j)); });
        emit(car, 'change', { index: i });
      }
      function go(i) {
        i = (i + slides.length) % slides.length;
        track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft - 2, behavior: reduced.matches ? 'auto' : 'smooth' });
        mark(i);
      }
      var obs = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > 0.6) mark(slides.indexOf(e.target)); });
      }, { root: track, threshold: [0.6] });
      slides.forEach(function (s) { obs.observe(s); });
      var prev = car.querySelector('[data-calm-prev]'), next = car.querySelector('[data-calm-next]');
      if (prev) prev.addEventListener('click', function () { go(current - 1); });
      if (next) next.addEventListener('click', function () { go(current + 1); });
      track.tabIndex = 0;
      track.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
      });
      var ms = +car.dataset.autoplay;
      function tick() { if (!paused && !reduced.matches && !doc.hidden) go(current + 1); }
      function setAuto() { clearInterval(timer); timer = null; if (ms && !reduced.matches) timer = setInterval(tick, ms); }
      ['pointerenter', 'focusin', 'touchstart'].forEach(function (ev) { car.addEventListener(ev, function () { paused = true; }, { passive: true }); });
      ['pointerleave', 'focusout'].forEach(function (ev) { car.addEventListener(ev, function () { paused = false; }); });
      car.addEventListener('touchend', function () { setTimeout(function () { paused = false; }, ms || 0); }, { passive: true });
      listeners.push(setAuto); setAuto(); mark(0);
    });
  }

  // ---------- dialogs & sheets ----------
  function initDialogs(root) {
    $$(root, '[data-calm-open]').forEach(function (b) {
      if (!once(b, 'open')) return;
      b.addEventListener('click', function () { var d = doc.querySelector(b.getAttribute('data-calm-open')); if (d && d.showModal) d.showModal(); });
    });
    $$(root, 'dialog.calm-dialog').forEach(function (d) {
      if (!once(d, 'dialog')) return;
      d.addEventListener('click', function (e) {
        if (e.target.closest('[data-calm-close]')) { d.close(e.target.closest('[data-calm-close]').value || ''); return; }
        if (e.target === d) { var r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); }
      });
    });
  }

  // ---------- popovers: menus & tooltips (anchored by JS for wide support) ----------
  function place(pop, anchor, where) {
    // offset sizes, because the popover is still scaled down while it opens
    var a = anchor.getBoundingClientRect(), p = { width: pop.offsetWidth, height: pop.offsetHeight }, gap = 6;
    if (where === 'right') {
      pop.style.setProperty('--_top', (a.top + a.height / 2 - p.height / 2) + 'px');
      pop.style.setProperty('--_left', (a.right + 10 + p.width / 2) + 'px');
      return;
    }
    if (where === 'bottom') {
      var cx = Math.min(Math.max(a.left + a.width / 2, p.width / 2 + 8), global.innerWidth - p.width / 2 - 8);
      var by = a.bottom + 8;
      if (by + p.height > global.innerHeight - 8) { by = a.top - p.height - 8; pop.setAttribute('data-flipped', ''); } else pop.removeAttribute('data-flipped');
      pop.style.setProperty('--_top', by + 'px'); pop.style.setProperty('--_left', cx + 'px');
      return;
    }
    var top = where === 'top' ? a.top - p.height - gap : a.bottom + gap;
    var left = where === 'top' ? a.left + a.width / 2 : a.left;
    if (where !== 'top' && left + p.width > global.innerWidth - 8) left = Math.max(8, a.right - p.width);
    if (where !== 'top' && top + p.height > global.innerHeight - 8) top = Math.max(8, a.top - p.height - gap);
    pop.style.setProperty('--_top', top + 'px'); pop.style.setProperty('--_left', left + 'px');
  }
  // Pointed bubble: above or below the button (whichever has room), centred on it, kept on screen, tip aimed at its centre.
  function placeBubble(pop, anchor) {
    var a = anchor.getBoundingClientRect(), vw = global.innerWidth, vh = global.innerHeight, gap = 12, m = 8;
    var room = { below: vh - a.bottom - gap - m, above: a.top - gap - m };
    var body = pop.querySelector('.calm-menu__body');
    pop.style.setProperty('--_maxh', Math.max(room.below, room.above) + 'px');
    var h = pop.offsetHeight, w = pop.offsetWidth; // not the rect: the menu is still scaled down while it opens
    var up = h > room.below && room.above > room.below;
    if (body) body.style.setProperty('--_maxh', (up ? room.above : room.below) + 'px');
    h = pop.offsetHeight;
    var cx = a.left + a.width / 2, left = Math.min(Math.max(cx - w / 2, m), vw - w - m);
    pop.setAttribute('data-side', up ? 'top' : 'bottom');
    pop.style.setProperty('--_top', (up ? a.top - gap - h : a.bottom + gap) + 'px');
    pop.style.setProperty('--_left', left + 'px');
    pop.style.setProperty('--_tip', Math.min(Math.max(cx - left, 22), w - 22) + 'px');
  }
  var invoker = {};
  if (doc) doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[popovertarget]'); if (b) invoker[b.getAttribute('popovertarget')] = b;
  }, true);
  function initPopovers(root) {
    $$(root, '.calm-menu[popover], .calm-menu[data-dock-at]').forEach(function (m) {
      if (!once(m, 'menu')) return;
      if (m.hasAttribute('data-pointed') && !m.querySelector(':scope > .calm-menu__body')) {
        var body = doc.createElement('div'); body.className = 'calm-menu__body';
        while (m.firstChild) body.appendChild(m.firstChild);
        m.appendChild(body);
      }
      [].forEach.call(m.querySelectorAll('.calm-menu__sep'), function (sep) {
        sep.setAttribute('role', 'separator');
        if (sep.textContent.trim()) sep.setAttribute('aria-label', sep.textContent.trim());
      });
      var anchorOf = function (e) { return (e && e.source) || invoker[m.id] || doc.querySelector('[popovertarget="' + m.id + '"]'); };
      var reposition = function () { var t = anchorOf(); if (t && m.matches(':popover-open')) placeBubble(m, t); };
      m.addEventListener('calm:reposition', function () { requestAnimationFrame(reposition); });
      m.addEventListener('beforetoggle', function (e) {
        if (e.newState !== 'open') { global.removeEventListener('resize', reposition); doc.removeEventListener('scroll', reposition, true); return; }
        var trig = anchorOf(e);
        if (!trig) return;
        if (m.hasAttribute('data-pointed')) { requestAnimationFrame(function () { placeBubble(m, trig); }); global.addEventListener('resize', reposition); doc.addEventListener('scroll', reposition, true); }
        else requestAnimationFrame(function () { place(m, trig, 'bottom'); });
      });
      m.addEventListener('toggle', function (e) {
        if (e.newState === 'open') {
          // A search at the top gets focus where there's a keyboard; on touch, focus the current place (no keyboard popping up).
          // Same rule as the search field: touch-only screens are voice-first, everything else has a keyboard.
          var mq = function (q) { return !!(global.matchMedia && global.matchMedia(q).matches); }, forced = m.closest('[data-calm-input]');
          var voiceFirst = forced ? forced.getAttribute('data-calm-input') === 'voice' : mq('(pointer: coarse)') && !mq('(any-pointer: fine)');
          var srch = m.querySelector('.calm-search__input'), fine = !voiceFirst;
          var f = (srch && fine && srch) || m.querySelector('.calm-menu__item[aria-current="page"]') || m.querySelector('.calm-menu__item:not(.calm-menu__back)');
          if (f) f.focus({ preventScroll: true });
        }
      });
      m.addEventListener('click', function (e) {
        var it = e.target.closest('.calm-menu__item'); if (!it) return;
        if (it.getAttribute('role') === 'menuitemradio') {
          [].slice.call(m.querySelectorAll('[role="menuitemradio"]')).forEach(function (x) { x.setAttribute('aria-checked', String(x === it)); });
        }
        emit(m, 'select', { value: it.dataset.value || it.textContent.trim() });
        if (!it.hasAttribute('data-keep-open') && m.matches(':popover-open')) m.hidePopover();
      });
      m.addEventListener('keydown', function (e) {
        var items = [].slice.call(m.querySelectorAll('.calm-menu__item')).filter(function (x) { return x.offsetParent !== null; }), i = items.indexOf(doc.activeElement);
        if (!items.length) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
        if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
        if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
      });
    });
    // Tooltips: any element with data-calm-tip, plus side-nav items (they get a tip only while collapsed).
    $$(root, '[data-calm-tip], .calm-sidenav__item').forEach(function (el) {
      if (!once(el, 'tip') || !HTMLElement.prototype.showPopover) return;
      var t;
      function show() {
        var text = el.getAttribute('data-calm-tip'); if (!text) return;
        clearTimeout(t);
        t = setTimeout(function () {
          var tip = sharedTip(); tip.textContent = text;
          var side = el.getAttribute('data-calm-tip-side') || (el.closest('.calm-sidenav') ? 'right' : 'bottom');
          tip.setAttribute('data-side', side);
          if (!tip.matches(':popover-open')) tip.showPopover();
          place(tip, el, side);
        }, el.closest('.calm-sidenav') ? 120 : 350);
      }
      function hide() { clearTimeout(t); var tip = doc.querySelector('.calm-tip'); if (tip && tip.matches(':popover-open')) tip.hidePopover(); }
      el.addEventListener('pointerenter', show); el.addEventListener('focus', show);
      el.addEventListener('pointerleave', hide); el.addEventListener('blur', hide); el.addEventListener('click', hide);
    });
  }
  function sharedTip() {
    var tip = doc.querySelector('.calm-tip');
    if (!tip) { tip = doc.createElement('div'); tip.className = 'calm-tip'; tip.setAttribute('popover', 'manual'); tip.setAttribute('role', 'tooltip'); doc.body.appendChild(tip); }
    return tip;
  }

  // ---------- toasts ----------
  function toaster() {
    var t = doc.querySelector('.calm-toaster');
    if (!t) { t = doc.createElement('div'); t.className = 'calm-toaster'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); if (t.showPopover) t.setAttribute('popover', 'manual'); doc.body.appendChild(t); }
    // re-enter the top layer so toasts sit above any open dialog
    if (t.showPopover) { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); }
    return t;
  }
  // Toasts. Calm.toast({ title, body, tone, icon, duration, actions, undo, loading, id, position })
  //   tone: info | success | warning | danger (danger is announced assertively and waits until dismissed)
  //   actions: [{ label, onClick, variant }]; undo: fn adds an "Undo" action and shows the time left to use it
  //   loading: true shows a spinner and waits; update it later with t.update({ title, tone, loading: false })
  //   id: a toast with the same id is updated in place instead of stacking a new one
  //   Timers pause while the pointer or focus is on the toast, or the page is hidden.
  var TONE_ICON = { success: 'circle-check', danger: 'triangle-alert', warning: 'triangle-alert', info: 'info' };
  var live = {};
  function toast(opts) {
    opts = typeof opts === 'string' ? { title: opts } : Object.assign({}, opts || {});
    if (opts.id && live[opts.id]) return live[opts.id].update(opts);
    var el = doc.createElement('div'); el.className = 'calm-toast';
    var urgent = false, timer = null, left = 0, started = 0, total = 0, paused = false, api;
    el.innerHTML = '<span class="calm-toast__icon"></span><div class="calm-toast__text"><div class="calm-toast__title"></div><div class="calm-toast__body"></div><div class="calm-toast__route" hidden></div></div>' +
      '<div class="calm-toast__actions"></div><button class="calm-btn calm-toast__close" data-variant="ghost" data-size="sm" data-icon-only aria-label="Dismiss" data-calm-tip="Dismiss">' + icon('x') + '</button>' +
      '<span class="calm-toast__time" aria-hidden="true"></span>';
    function render(o) {
      var tone = o.tone || el.dataset.tone || 'info';
      el.dataset.tone = tone;
      el.toggleAttribute('data-loading', !!o.loading);
      urgent = tone === 'danger';
      el.setAttribute('role', urgent ? 'alert' : 'status');
      el.querySelector('.calm-toast__icon').innerHTML = o.loading ? icon('loader-circle') : icon(o.icon || TONE_ICON[tone] || 'info');
      if (o.title != null) el.querySelector('.calm-toast__title').textContent = o.title;
      var b = el.querySelector('.calm-toast__body'); if (o.body !== undefined) { b.textContent = o.body || ''; b.hidden = !o.body; }
      // route: where the screen just opened lives, so next time it can be found without asking
      if (o.route !== undefined) {
        var r = el.querySelector('.calm-toast__route'), steps = [].concat(o.route || []);
        r.hidden = !steps.length; r.innerHTML = '';
        if (steps.length) r.setAttribute('aria-label', 'Lives in ' + steps.join(', then '));
        steps.forEach(function (step, i) {
          if (i) r.insertAdjacentHTML('beforeend', icon('chevron-right'));
          var sp = doc.createElement('span'); sp.textContent = step; r.appendChild(sp);
        });
      }
      var acts = o.actions ? o.actions.slice() : null;
      if (o.undo) (acts = acts || []).unshift({ label: 'Undo', onClick: o.undo, variant: 'soft' });
      if (acts) {
        var box = el.querySelector('.calm-toast__actions'); box.innerHTML = '';
        acts.forEach(function (a) {
          var btn = doc.createElement('button'); btn.className = 'calm-btn'; btn.dataset.size = 'sm'; btn.dataset.variant = a.variant || 'ghost'; btn.textContent = a.label;
          btn.addEventListener('click', function () { var keep = a.onClick && a.onClick(api) === false; if (!keep) dismiss('action'); });
          box.appendChild(btn);
        });
        el.toggleAttribute('data-has-actions', acts.length > 0);
      }
      // timing: loading and danger wait for you; undo gets longer by default
      var ms = o.duration != null ? o.duration : (o.loading || urgent) ? 0 : (o.undo ? 6000 : (acts && acts.length) ? 8000 : 4200);
      start(ms);
    }
    function start(ms) {
      clearTimeout(timer); total = left = ms; el.toggleAttribute('data-timed', ms > 0);
      var bar = el.querySelector('.calm-toast__time'); bar.style.animation = 'none'; void bar.offsetWidth;
      if (ms > 0) { bar.style.animation = 'calm-toast-time ' + ms + 'ms linear forwards'; resume(); }
    }
    function pause() { if (!total || paused) return; paused = true; clearTimeout(timer); left -= Date.now() - started; el.setAttribute('data-paused', ''); }
    function resume() { if (!total) return; paused = false; el.removeAttribute('data-paused'); started = Date.now(); clearTimeout(timer); timer = setTimeout(function () { dismiss('timeout'); }, Math.max(0, left)); }
    function dismiss(why) {
      if (el.hasAttribute('data-leaving')) return; clearTimeout(timer); el.setAttribute('data-leaving', '');
      if (opts.id) delete live[opts.id];
      setTimeout(function () { el.remove(); }, reduced.matches ? 0 : 240);
      if (opts.onDismiss) opts.onDismiss(why || 'closed');
    }
    el.querySelector('.calm-toast__close').addEventListener('click', function () { dismiss('closed'); });
    ['pointerenter', 'focusin'].forEach(function (t) { el.addEventListener(t, pause); });
    el.addEventListener('pointerleave', function () { if (!el.contains(doc.activeElement)) resume(); });
    el.addEventListener('focusout', function (e) { if (!el.contains(e.relatedTarget)) resume(); });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) pause(); else if (!el.matches(':hover')) resume(); });
    var x0 = null;
    el.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; x0 = e.clientX; el.setPointerCapture(e.pointerId); el.setAttribute('data-dragging', ''); });
    el.addEventListener('pointermove', function (e) { if (x0 !== null) el.style.setProperty('--_dx', (e.clientX - x0) + 'px'); });
    el.addEventListener('pointerup', function (e) {
      if (x0 === null) return; var dx = e.clientX - x0; x0 = null; el.removeAttribute('data-dragging');
      if (Math.abs(dx) > 80) { el.style.setProperty('--_dx', (dx > 0 ? 480 : -480) + 'px'); dismiss('swiped'); } else el.style.setProperty('--_dx', '0px');
    });
    var host = toaster(); if (opts.position) host.dataset.position = opts.position;
    host.appendChild(el);
    // three at most: the oldest goes first, but an alert waiting for an answer is never pushed out by a confirmation
    while (host.children.length > 3) { var kids = [].slice.call(host.children); (kids.filter(function (k) { return k.getAttribute('role') !== 'alert'; })[0] || kids[0]).remove(); }
    api = { el: el, dismiss: function () { dismiss('api'); }, update: function (o) { o = typeof o === 'string' ? { title: o } : o || {}; if (o.loading === undefined) o.loading = false; render(o); return api; }, pause: pause, resume: resume };
    if (opts.id) live[opts.id] = api;
    render(opts);
    return api;
  }
  // Calm.toast.promise(p, { loading, success, error }) → one toast that follows the promise.
  toast.promise = function (p, msgs) {
    msgs = msgs || {};
    var t = toast(Object.assign({ loading: true }, typeof msgs.loading === 'string' ? { title: msgs.loading } : msgs.loading || { title: 'Working…' }));
    var as = function (m, v, tone) { m = typeof m === 'function' ? m(v) : m; return Object.assign({ tone: tone }, typeof m === 'string' ? { title: m } : m || { title: tone === 'success' ? 'Done' : 'Something went wrong' }); };
    Promise.resolve(p).then(function (v) { t.update(as(msgs.success, v, 'success')); }, function (e) { t.update(as(msgs.error, e, 'danger')); });
    return t;
  };
  toast.clear = function () { var h = doc.querySelector('.calm-toaster'); if (h) [].slice.call(h.children).forEach(function (c) { c.remove(); }); live = {}; };

  // ---------- table sorting ----------
  function initTables(root) {
    $$(root, '.calm-table').forEach(function (tbl) {
      if (!once(tbl, 'table')) return;
      [].slice.call(tbl.querySelectorAll('th[data-sort]')).forEach(function (th) {
        // A real button, so the keyboard, screen readers and voice can sort too. Its click reaches the header below.
        if (!th.querySelector('button')) { var b = doc.createElement('button'); b.type = 'button'; b.className = 'calm-table__sort'; while (th.firstChild) b.appendChild(th.firstChild); th.appendChild(b); }
        if (!th.querySelector('.calm-icon')) th.querySelector('button').insertAdjacentHTML('beforeend', icon('arrow-up'));
        th.addEventListener('click', function () {
          var dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
          [].slice.call(tbl.querySelectorAll('th')).forEach(function (x) { x.removeAttribute('aria-sort'); });
          th.setAttribute('aria-sort', dir);
          var idx = [].indexOf.call(th.parentNode.children, th), body = tbl.tBodies[0];
          var num = th.dataset.sort === 'number';
          var rows = [].slice.call(body.rows).sort(function (a, b) {
            var x = a.cells[idx], y = b.cells[idx];
            var vx = x.dataset.value != null ? x.dataset.value : x.textContent.trim();
            var vy = y.dataset.value != null ? y.dataset.value : y.textContent.trim();
            var r = num ? (+vx - +vy) : vx.localeCompare(vy);
            return dir === 'ascending' ? r : -r;
          });
          body.removeAttribute('data-sorting');
          rows.forEach(function (r, i) { r.style.setProperty('--_i', i); body.appendChild(r); });
          body.offsetWidth; body.setAttribute('data-sorting', '');
          emit(tbl, 'sort', { column: idx, direction: dir });
        });
      });
    });
  }

  // ---------- header, toggles, clock ----------
  var headers = [];
  function initChrome(root) {
    $$(root, '.calm-header').forEach(function (h) { if (once(h, 'header')) headers.push(h); });
    $$(root, '[data-calm-toggle]').forEach(function (b) {
      if (!once(b, 'toggle')) return;
      b.addEventListener('click', function () {
        var t = doc.querySelector(b.getAttribute('data-calm-toggle')), attr = b.getAttribute('data-calm-attr') || 'data-open';
        if (!t) return; var on = !t.hasAttribute(attr); t.toggleAttribute(attr, on); b.setAttribute('aria-expanded', String(on));
        if (attr === 'data-collapsed') [].forEach.call(t.querySelectorAll('.calm-sidenav__item'), function (it) {
          var txt = it.querySelector('.calm-sidenav__text'); if (!txt) return;
          if (on) { it.setAttribute('data-calm-tip', txt.textContent.trim()); it.setAttribute('aria-label', txt.textContent.trim()); } else { it.removeAttribute('data-calm-tip'); it.removeAttribute('aria-label'); }
        });
      });
    });
    $$(root, '[data-calm="clock"]').forEach(function (c) {
      if (!once(c, 'clock')) return;
      var withSecs = c.hasAttribute('data-seconds');
      function tick() {
        var d = new Date(), h = d.getHours(), m = d.getMinutes();
        var hh = c.hasAttribute('data-24h') ? String(h).padStart(2, '0') : String(((h + 11) % 12) + 1);
        c.innerHTML = hh + '<span class="calm-ambient__colon">:</span>' + String(m).padStart(2, '0') + (withSecs ? ':' + String(d.getSeconds()).padStart(2, '0') : '');
      }
      tick(); setInterval(tick, 1000);
    });
    $$(root, '[data-calm="date"]').forEach(function (c) {
      c.textContent = new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });
    });
  }
  global.addEventListener('scroll', function () {
    var s = global.scrollY > 4; headers.forEach(function (h) { h.toggleAttribute('data-scrolled', s); });
  }, { passive: true });

  // ---------- page transitions & preferences ----------
  function transition(update) {
    if (!doc.startViewTransition || reduced.matches) { update(); return Promise.resolve(); }
    // A newer transition skips the one in flight; that is expected, not an error, so swallow the rejections.
    var vt = doc.startViewTransition(update), noop = function () {};
    vt.ready.catch(noop); vt.updateCallbackDone.catch(noop);
    return vt.finished.catch(noop);
  }
  function setTheme(mode) {
    var html = doc.documentElement;
    transition(function () { if (mode === 'auto') html.removeAttribute('data-theme'); else html.setAttribute('data-theme', mode); });
  }
  function setApp(app) { doc.documentElement.setAttribute('data-app', app); }
  function setDensity(d) { doc.documentElement.setAttribute('data-density', d); }
  /** Accent theme: 'indigo' | 'tide' | 'sage' | 'ember' | 'purple' | 'orange', or null to follow the app. */
  // Accent themes (purple | orange) only re-tint the CALMness default; an app keeps its one accent.
  function setAccent(a, el) {
    el = el || doc.documentElement;
    if (a !== 'purple' && a !== 'orange') { el.removeAttribute('data-accent'); return; }
    var app = el.closest('[data-app]'); app = app && app.getAttribute('data-app');
    if (app && app !== 'calm' && global.console) console.warn('[calm] data-accent is ignored inside data-app="' + app + '"; each app keeps its own accent.');
    el.setAttribute('data-accent', a);
  }
  // Scattered pieces: the same every time (a fixed sequence, not Math.random), so a page looks like itself after a reload.
  function scatter(n, seed, style, inside) { var s = seed, out = ''; function r() { s = s * 16807 % 2147483647; return s / 2147483647; } for (var i = 0; i < n; i++) out += '<i ' + style(i, r) + '>' + (inside ? inside(i) : '') + '</i>'; return out; }
  // near: 0 far, 1 close. Close things look bigger and pass faster by the same factor. Air holds a note up, so it takes about twice as long as a coin.
  function fallingMoney() {
    return scatter(20, 77, function (i, r) {
      var paper = i % 3 === 2, near = (i * 0.37 + r() * 0.2) % 1, size = 26 + near * 32, time = (paper ? 1500 : 760) / size, x = (i * 0.618 + r() * 0.05) % 1;
      return 'data-k="' + (paper ? 'note' : 'coin') + '" style="--_x:' + (x * 100).toFixed(1) + '%;--_s:' + size.toFixed(0) + 'px;--_time:' + time.toFixed(1) + 's;--_wait:' + (-r() * time).toFixed(1) + 's;--_o:' + (0.45 + near * 0.55).toFixed(2) +
        (paper ? ';--_beat:' + (3.4 + r() * 1.4).toFixed(2) + 's;--_yaw:' + (r() * 360).toFixed(0) + 'deg;--_way:' + (r() < 0.5 ? -1 : 1) : ';--_beat:' + (1.5 + r() * 1.1).toFixed(2) + 's;--_axis:' + (r() * 180).toFixed(0) + 'deg') + '"';
    }, function (i) { return i % 3 === 2 ? '<b><s></s></b>' : '<b><s></s><s></s></b>'; });
  }
  // The gust arrives from the left and reaches each plant a moment after the one before it. Tall plants bend further and answer more slowly.
  function meadow() {
    var wind = 3.6, kinds = ['herb', 'blade', 'wheat', 'dandelion', 'blade', 'wheat', 'herb', 'blade'];
    return '<i data-k="seeds"></i>' + scatter(15, 19, function (i, r) {
      var x = (i - 0.5) / 13; return 'data-k="tuft" style="--_x:' + (x * 100).toFixed(1) + '%;--_wait:' + (x * wind - 9 + r() * 0.2).toFixed(2) + 's;--_bend:' + (13 + r() * 5).toFixed(0) + ';--_o:0.7"';
    }) + scatter(22, 31, function (i, r) {
      var x = (i + 0.2 + r() * 0.6) / 22, tall = 0.62 + r() * 0.38, back = i % 3 === 1;
      return 'data-k="' + kinds[i % 8] + '" style="--_x:' + (x * 100).toFixed(1) + '%;--_h:' + (tall * (back ? 1.15 : 1)).toFixed(2) + ';--_wait:' + (x * wind - 9 + r() * 0.25).toFixed(2) + 's;--_bend:' + (7 + tall * 7 + r() * 3).toFixed(1) + ';--_lean:' + (r() * 5 - 2).toFixed(1) + 'deg;--_o:' + (back ? 0.55 : 1) + '"';
    }, function () { return '<b><b><b></b></b></b>'; });
  }
  /** Background patterns: [name, label, layers or what draws them]. 'wash' is the soft glow alone. Layers are drawn in calmness-pattern.css. */
  var PATTERNS = [['wash', 'Glow only', 1], ['clouds', 'Clouds', 3], ['ridges', 'Mountain ridges', 4], ['money', 'Falling money', fallingMoney], ['meadow', 'Meadow', meadow], ['waves', 'Waves', 1], ['ribbon', 'Silk ribbon', 2], ['contours', 'Contours', 1], ['startrails', 'Star trails', 1], ['seigaiha', 'Seigaiha', 2], ['dots', 'Dot wave', 2]];
  var patternList = []; PATTERNS.forEach(function (p) { patternList.push({ name: p[0], label: p[1] }); });
  function pageWide(el) { return el === doc.documentElement || el === doc.body; }
  function backdropOf(el) { var host = pageWide(el) ? doc.body : el; return host && [].filter.call(host.children, function (c) { return c.classList.contains('calm-backdrop') && c.hasAttribute('data-page') === pageWide(el); })[0]; }
  // Draws what data-pattern says: one layer per <i>, last in the element so nothing that counts children from the start notices.
  function drawPattern(el) {
    if (!doc.body) return;
    var name = el.getAttribute('data-pattern'), known = PATTERNS.filter(function (p) { return p[0] === name; })[0], box = backdropOf(el);
    if (!known) { if (box) box.remove(); return; }
    if (box && box.getAttribute('data-name') === name) return;
    if (!box) { box = doc.createElement('div'); box.className = 'calm-backdrop'; box.setAttribute('aria-hidden', 'true'); if (pageWide(el)) box.setAttribute('data-page', ''); (pageWide(el) ? doc.body : el).appendChild(box); }
    box.setAttribute('data-name', name); box.innerHTML = typeof known[2] === 'function' ? known[2]() : new Array(known[2] + 1).join('<i></i>');
  }
  function initPatterns(root) {
    if (root === doc || root === doc.documentElement || root === doc.body) {
      if (doc.documentElement.hasAttribute('data-pattern')) drawPattern(doc.documentElement);
      if (!initPatterns.watching && global.MutationObserver) {
        initPatterns.watching = true;
        new MutationObserver(function (ms) { ms.forEach(function (m) { drawPattern(m.target); }); }).observe(doc.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-pattern'] });
      }
    }
    $$(root, '[data-pattern]').forEach(drawPattern);
  }
  // Any app can use any pattern: it is painted with that app's accent. Nothing is remembered here; the app saves the choice.
  function setPattern(name, el) {
    el = el || doc.documentElement;
    var ok = PATTERNS.some(function (p) { return p[0] === name; });
    if (!ok && name && name !== 'none' && global.console) console.warn('[calm] no pattern called "' + name + '". Use one of: ' + PATTERNS.map(function (p) { return p[0]; }).join(', ') + '.');
    if (ok) el.setAttribute('data-pattern', name); else el.removeAttribute('data-pattern');
    drawPattern(el);
  }
  /** Movement on or off. On by default; people who ask their device for less motion never see it. */
  function setPatternMotion(on, el) {
    el = el || doc.documentElement;
    if (on === false) el.setAttribute('data-pattern-motion', 'off'); else el.removeAttribute('data-pattern-motion');
  }
  /** How fast patterns move: 1 is the normal speed, 2 twice as fast, 0.5 half. The picture carries on from where it is. */
  function setPatternSpeed(speed, el) {
    el = el || doc.documentElement; speed = Math.min(10, Math.max(0.1, +speed || 1));
    var box = backdropOf(el), running = box && box.getAnimations ? box.getAnimations({ subtree: true }) : [];
    var at = running.map(function (a) { return a.currentTime / a.effect.getTiming().duration; });
    if (speed === 1) el.style.removeProperty('--calm-pattern-pace'); else el.style.setProperty('--calm-pattern-pace', String(1 / speed));
    if (box) running.length && getComputedStyle(box.firstChild).animationDuration; // apply the new timing before putting each layer back in place
    running.forEach(function (a, i) { a.currentTime = at[i] * a.effect.getTiming().duration; });
  }

  // ---------- date picker ----------
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DOW = ['Mo','Tu','We','Th','Fr','Sa','Su'];
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseIso(s) { if (!s) return null; var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function same(a, b) { return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function nice(d) { return d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function short(d) { return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }); }

  function Calendar(host, opts) {
    var range = opts.mode === 'range';
    var min = parseIso(opts.min), max = parseIso(opts.max);
    var start = parseIso(opts.start), end = parseIso(opts.end), hover = null;
    var view = new Date((start || new Date()).getFullYear(), (start || new Date()).getMonth(), 1);
    var focusDay = start || new Date();
    host.classList.add('calm-calendar');
    host.innerHTML =
      '<div class="calm-calendar__head"><button type="button" class="calm-btn" data-variant="ghost" data-size="sm" data-icon-only aria-label="Previous month" data-nav="-1">' + icon('chevron-left') + '</button>' +
      '<span class="calm-calendar__title" aria-live="polite"></span>' +
      '<button type="button" class="calm-btn" data-variant="ghost" data-size="sm" data-icon-only aria-label="Next month" data-nav="1">' + icon('chevron-right') + '</button></div>' +
      '<div class="calm-calendar__dow">' + DOW.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
      '<div class="calm-calendar__grid" role="grid"></div>' +
      '<div class="calm-calendar__foot"><button type="button" class="calm-btn" data-variant="ghost" data-size="sm" data-act="clear">Clear</button>' +
      '<button type="button" class="calm-btn" data-variant="soft" data-size="sm" data-act="today">Today</button></div>';
    var grid = host.querySelector('.calm-calendar__grid'), title = host.querySelector('.calm-calendar__title');
    function disabled(d) { return (min && d < min) || (max && d > max); }
    function render(dir) {
      title.textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
      var first = (view.getDay() + 6) % 7, day = new Date(view.getFullYear(), view.getMonth(), 1 - first), today = new Date(), html = '';
      var lo = start, hi = end || (range && start && hover ? hover : null);
      if (lo && hi && hi < lo) { var t = lo; lo = hi; hi = t; }
      for (var i = 0; i < 42; i++) {
        var cls = ['calm-calendar__day'];
        if (day.getMonth() !== view.getMonth()) cls.push('is-out');
        if (same(day, today)) cls.push('is-today');
        if (same(day, start) || same(day, end)) cls.push('is-selected');
        if (range && lo && hi && day > lo && day < hi) cls.push('is-between');
        if (range && lo && hi && same(day, lo)) cls.push('is-start');
        if (range && lo && hi && same(day, hi)) cls.push('is-end');
        html += '<button type="button" role="gridcell" class="' + cls.join(' ') + '" data-date="' + iso(day) + '"' + (disabled(day) ? ' disabled' : '') +
          ' tabindex="' + (same(day, focusDay) ? 0 : -1) + '" aria-label="' + nice(day) + '"' + (cls.indexOf('is-selected') > -1 ? ' aria-selected="true"' : '') + '>' + day.getDate() + '</button>';
        day.setDate(day.getDate() + 1);
      }
      grid.innerHTML = html;
      if (dir && !reduced.matches) { grid.removeAttribute('data-dir'); grid.offsetWidth; grid.setAttribute('data-dir', dir > 0 ? 'next' : 'prev'); }
    }
    function go(n) { view = new Date(view.getFullYear(), view.getMonth() + n, 1); render(n); }
    function commit() {
      opts.onChange && opts.onChange(start, end);
      emit(host, 'change', { value: start ? iso(start) : null, start: start ? iso(start) : null, end: end ? iso(end) : null });
    }
    function pick(d) {
      if (disabled(d)) return;
      if (!range) { start = d; end = null; render(); commit(); return; }
      if (!start || end) { start = d; end = null; render(); return; }
      if (d < start) { end = start; start = d; } else end = d;
      hover = null; render(); commit();
    }
    host.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-nav]'); if (nav) { go(+nav.dataset.nav); return; }
      var act = e.target.closest('[data-act]');
      if (act && act.dataset.act === 'clear') { start = end = null; render(); commit(); return; }
      if (act && act.dataset.act === 'today') { var t = new Date(); view = new Date(t.getFullYear(), t.getMonth(), 1); focusDay = t; pick(new Date(t.getFullYear(), t.getMonth(), t.getDate())); return; }
      var b = e.target.closest('.calm-calendar__day'); if (b && !b.disabled) { focusDay = parseIso(b.dataset.date); pick(focusDay); }
    });
    if (range) grid.addEventListener('pointerover', function (e) {
      var b = e.target.closest('.calm-calendar__day'); if (!b || !start || end) return;
      var d = parseIso(b.dataset.date); if (!same(d, hover)) { hover = d; render(); }
    });
    grid.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); go(e.key === 'PageUp' ? -1 : 1); return; }
      if (e.key === 'Enter' || e.key === ' ') { var b = e.target.closest('.calm-calendar__day'); if (b) { e.preventDefault(); b.click(); } return; }
      if (!k) return; e.preventDefault();
      var cur = parseIso((e.target.closest('.calm-calendar__day') || {}).dataset ? e.target.dataset.date : null) || focusDay;
      focusDay = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + k);
      if (focusDay.getMonth() !== view.getMonth() || focusDay.getFullYear() !== view.getFullYear()) { view = new Date(focusDay.getFullYear(), focusDay.getMonth(), 1); render(k > 0 ? 1 : -1); } else render();
      var f = grid.querySelector('[data-date="' + iso(focusDay) + '"]'); if (f) f.focus();
    });
    render();
    return { focus: function () { var f = grid.querySelector('[tabindex="0"]'); if (f) f.focus({ preventScroll: true }); }, render: render };
  }

  function initDates(root) {
    // Inline calendars
    $$(root, '.calm-calendar[data-inline]').forEach(function (c) {
      if (!once(c, 'cal')) return;
      Calendar(c, { mode: c.dataset.mode, min: c.dataset.min, max: c.dataset.max, start: c.dataset.value || c.dataset.start, end: c.dataset.end });
    });
    // Fields: <input data-calm-date> or <input data-calm-date="range">
    $$(root, 'input[data-calm-date]').forEach(function (input) {
      if (!once(input, 'date') || !HTMLElement.prototype.showPopover) return;
      var mode = input.getAttribute('data-calm-date') === 'range' ? 'range' : 'single';
      input.readOnly = true; input.setAttribute('inputmode', 'none'); input.setAttribute('aria-haspopup', 'dialog');
      var pop = doc.createElement('div'); pop.setAttribute('popover', 'auto'); pop.className = 'calm-calendar-pop';
      doc.body.appendChild(pop);
      var anchor = input.closest('.calm-field__control') || input;
      function show(s, e) {
        input.dataset.value = s ? iso(s) : ''; input.dataset.end = e ? iso(e) : '';
        input.value = !s ? '' : mode === 'range' ? (e ? short(s) + ' – ' + short(e) + ' ' + e.getFullYear() : short(s) + ' – …') : nice(s);
      }
      var cal = Calendar(pop, {
        mode: mode, min: input.dataset.min, max: input.dataset.max, start: input.dataset.value, end: input.dataset.end,
        onChange: function (s, e) {
          show(s, e); input.dispatchEvent(new Event('change', { bubbles: true }));
          emit(input, 'change', { value: s ? iso(s) : null, start: s ? iso(s) : null, end: e ? iso(e) : null });
          if (s && (mode === 'single' || e)) setTimeout(function () { pop.hidePopover(); }, reduced.matches ? 0 : 160);
        }
      });
      show(parseIso(input.dataset.value), parseIso(input.dataset.end));
      function open() { if (!pop.matches(':popover-open')) { pop.showPopover(); place(pop, anchor, 'below'); cal.focus(); } }
      input.addEventListener('click', open);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); open(); } });
      anchor.addEventListener('click', function (e) { if (e.target !== input) open(); });
      pop.addEventListener('toggle', function (e) { anchor.toggleAttribute('data-open', e.newState === 'open'); if (e.newState === 'closed') input.focus({ preventScroll: true }); });
    });
  }


  // ---------- privacy: hide $ figures and other sensitive content ----------
  // Turn it on for a page with <html data-calm-privacy> (amounts hidden until the eye is turned off), or
  // data-calm-privacy="shown" (shown until turned on). A .calm-privacy button on the page also turns it on.
  // While private:
  //  - every text node holding a money amount ("$1,500", "−$45.00", "US$1,000", "$1.5K") or a coin quantity
  //    ("0.0111 BTC" → "••• BTC") is rewritten in place, including text a framework adds or changes later.
  //    Only the node's value changes, never the node, so React and friends keep working.
  //  - anything marked data-calm-sensitive is masked too: text as dots, chart numbers blurred, inputs as discs.
  // The choice is remembered on the device, and CSS keeps the page blank until masking has started,
  // so real numbers never flash on load. Calm.privacy(true|false) sets it, Calm.privacy() reads it.
  var PKEY = 'calm:private', docEl = doc && doc.documentElement;
  /** Money as apps write it: "$1,500", "−$45.00", "+$4,850", "US$1,000", "A$12", "$1.5K". */
  var MONEY = /(?:US|A)?[\u2212+-]?\$\s?\d+(?:,\d{3})*(?:\.\d+)?[KMB]?/g;
  /** A coin quantity: a number before a ticker in capitals ("0.0111 BTC", "25 USDT"). Units and times ("10 PM", "8 GB") are left alone. */
  var COINS = /\d+(?:,\d{3})*(?:\.\d+)?(?=\s(?!(?:AM|PM|UTC|GMT|AEST|AEDT|ACST|AWST|KB|MB|GB|TB|KG|KM|CM|MM|HZ|KHZ|MHZ|GHZ|FPS|DPI|PX|PT)\b)[A-Z]{2,6}\b)/g;
  function maskText(t) { return t.replace(MONEY, '$\u2022\u2022\u2022').replace(COINS, '\u2022\u2022\u2022'); }
  function stored() { try { return global.localStorage.getItem(PKEY); } catch (e) { return null; } }
  function startPrivate() { var v = stored(); return v === '1' ? true : v === '0' ? false : docEl.getAttribute('data-calm-privacy') !== 'shown'; }
  var privacyOn = false;
  function enablePrivacy() {
    if (privacyOn || !docEl) return;
    privacyOn = true;
    if (!docEl.hasAttribute('data-calm-privacy')) docEl.setAttribute('data-calm-privacy', '');
    if (startPrivate()) docEl.setAttribute('data-calm-private', ''); else docEl.removeAttribute('data-calm-private');
  }
  if (docEl && docEl.hasAttribute('data-calm-privacy')) enablePrivacy();
  function isPrivate() { return !!docEl && docEl.hasAttribute('data-calm-private'); }

  // Text masking: rewrite node values, remember the originals, and watch for new or changed text.
  var maskedText = new Map(), textObserver = null, prune = 0;
  function skipText(n) { var p = n.parentElement; return !p || !!p.closest('script, style, textarea, title, noscript, .calm-privacy, [data-calm-public]'); }
  function maskNode(n) {
    if (skipText(n)) return;
    var was = maskedText.get(n);
    if (was && n.nodeValue === was.shown) return;
    var original = n.nodeValue || '', shown = maskText(original);
    if (shown === original) { maskedText.delete(n); return; }
    maskedText.set(n, { original: original, shown: shown });
    n.nodeValue = shown;
  }
  function sweepText(from) {
    if (from.nodeType === 3) { maskNode(from); return; }
    if (from.nodeType !== 1 && from.nodeType !== 9 && from.nodeType !== 11) return;
    var w = doc.createTreeWalker(from, 4 /* SHOW_TEXT */);
    for (var n = w.nextNode(); n; n = w.nextNode()) maskNode(n);
  }
  function startTextMask() {
    if (textObserver || !doc.body || !global.MutationObserver) return;
    sweepText(doc.body);
    textObserver = new MutationObserver(function (records) {
      records.forEach(function (r) { if (r.type === 'characterData') maskNode(r.target); else [].forEach.call(r.addedNodes, sweepText); });
      textObserver.takeRecords(); // our own edits are not news
      if (++prune > 200) { prune = 0; maskedText.forEach(function (v, n) { if (!n.isConnected) maskedText.delete(n); }); }
    });
    textObserver.observe(doc.body, { subtree: true, childList: true, characterData: true });
  }
  function stopTextMask() {
    if (textObserver) { textObserver.disconnect(); textObserver = null; }
    maskedText.forEach(function (v, n) { if (n.isConnected && n.nodeValue === v.shown) n.nodeValue = v.original; });
    maskedText.clear();
  }
  function maskEl(el, on) {
    if (el.matches('.calm-chart, [data-calm-chart], svg, canvas, img, input')) {
      // Charts keep their shape for sighted people; their numbers are blurred in CSS and the tooltip is muted for screen readers.
      [].forEach.call(el.querySelectorAll('.calm-chart__tip'), function (t) { if (on) t.setAttribute('aria-hidden', 'true'); else t.removeAttribute('aria-hidden'); });
      return;
    }
    if (on) {
      if (el.hasAttribute('data-calm-masked')) return;
      el.setAttribute('data-calm-masked', JSON.stringify([el.getAttribute('role'), el.getAttribute('aria-label')]));
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', el.getAttribute('data-calm-sensitive') || 'Hidden');
    } else if (el.hasAttribute('data-calm-masked')) {
      var was = JSON.parse(el.getAttribute('data-calm-masked'));
      if (was[0] == null) el.removeAttribute('role'); else el.setAttribute('role', was[0]);
      if (was[1] == null) el.removeAttribute('aria-label'); else el.setAttribute('aria-label', was[1]);
      el.removeAttribute('data-calm-masked');
    }
  }
  function syncPrivacyButton(b) {
    var on = isPrivate();
    var label = on ? (b.getAttribute('data-show-label') || 'Show amounts') : (b.getAttribute('data-hide-label') || 'Hide amounts');
    b.setAttribute('aria-label', label);
    if (b.hasAttribute('data-calm-tip')) b.setAttribute('data-calm-tip', label);
    var ic = b.querySelector('.calm-icon, [data-icon]'), html = icon(on ? 'eye-off' : 'eye');
    if (ic) ic.outerHTML = html; else b.insertAdjacentHTML('afterbegin', html);
    var text = b.querySelector('.calm-privacy__text'); if (text) text.textContent = label;
  }
  function applyPrivacy(root) {
    var btns = $$(root, '.calm-privacy');
    if (root.nodeType === 1 && root.matches('.calm-privacy')) btns.unshift(root);
    if (btns.length) enablePrivacy();
    if (!privacyOn) return;
    var on = isPrivate(), list = $$(root, '[data-calm-sensitive]');
    if (root.nodeType === 1 && root.matches('[data-calm-sensitive]')) list.unshift(root);
    list.forEach(function (el) { maskEl(el, on); });
    // Spoken labels that carry amounts (a meter's "Rent $1,160, …") are masked like text.
    var labelled = $$(root, '.calm-meter[aria-label], [data-calm-mask-label][aria-label]');
    if (root.nodeType === 1 && root.matches('.calm-meter[aria-label], [data-calm-mask-label][aria-label]')) labelled.unshift(root);
    labelled.forEach(function (el) {
      var now = el.getAttribute('aria-label'), was = el.__calmLabel;
      if (on) {
        if (was && now === was.masked) return;
        var masked = maskText(now); el.__calmLabel = { shown: now, masked: masked }; if (masked !== now) el.setAttribute('aria-label', masked);
      } else if (was) { if (now === was.masked) el.setAttribute('aria-label', was.shown); el.__calmLabel = null; }
    });
    if (on) startTextMask(); else stopTextMask();
    btns.forEach(function (b) {
      syncPrivacyButton(b);
      if (once(b, 'privacy')) b.addEventListener('click', function () { privacy(!isPrivate()); });
    });
    if (doc.body) docEl.setAttribute('data-calm-privacy-ready', '');
  }
  function privacy(on) {
    if (on === undefined) return isPrivate();
    on = !!on;
    enablePrivacy();
    if (on !== isPrivate()) {
      if (on) docEl.setAttribute('data-calm-private', ''); else docEl.removeAttribute('data-calm-private');
      try { global.localStorage.setItem(PKEY, on ? '1' : '0'); } catch (e) {}
      applyPrivacy(doc);
      emit(docEl, 'private', { private: on });
      if (global.Calm && global.Calm.voice) global.Calm.voice.announce(on ? 'Amounts hidden' : 'Amounts shown');
    }
    return on;
  }
  // If the script runs while the page is still loading (at the end of <body>), mask straight away, before first paint.
  if (privacyOn && doc.body) applyPrivacy(doc.body);

  // ---------- init ----------
  // Plugins (e.g. charts) register an init function; it runs on every init, and at once if the page already started.
  var plugins = [], started = false;
  function use(fn) { plugins.push(fn); if (started) fn(doc); }
  function init(root) {
    root = root || doc;
    plugins.forEach(function (fn) { fn(root); });
    initIcons(root); initSeg(root); initTabs(root); initToggles(root); initFields(root); initPatterns(root); initInView(root);
    initCarousels(root); initDialogs(root); initPopovers(root); initTables(root); initChrome(root); initDates(root); applyPrivacy(root);
  }
  reduced.addEventListener && reduced.addEventListener('change', function () { listeners.forEach(function (f) { f(); }); });

  var Calm = { init: init, use: use, managed: managed, reduced: reduced, icon: icon, icons: Object.keys(ICONS), toast: toast, transition: transition, setTheme: setTheme, setApp: setApp, setDensity: setDensity, setAccent: setAccent, setPattern: setPattern, setPatternMotion: setPatternMotion, setPatternSpeed: setPatternSpeed, patterns: patternList, privacy: privacy, version: '0.16.0' };
  global.Calm = Calm;

  if (doc) {
    var start = function () {
      started = true;
      init(doc);
      new MutationObserver(function (ms) {
        ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) init(n); }); });
      }).observe(doc.body, { childList: true, subtree: true });
    };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
  }
})(typeof window !== 'undefined' ? window : this);

/* CALMness charts — dependency-free, interactive SVG charts that use the CALMness tokens.
   Types: line, area, bar (grouped, stacked, horizontal, combo with line), donut, pie, sparkline, gauge, heatmap, scatter.
   Calm.chart(el, { type, data, options }) or <div data-calm-chart="line"><script type="application/json">{…}</script></div>
   Colours come from CSS variables, so charts follow light/dark and the app accent without re-rendering. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;

  var reduced = Calm.reduced || { matches: false };
  var uid = 0;
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };

  // ---------- colours ----------
  // 'chart-3' | 'accent' | 'gain' | 'loss' | 'warning' | 'danger' | 'success' | any CSS colour
  var TONES = { accent: 'var(--calm-accent-9)', gain: 'var(--calm-gain)', loss: 'var(--calm-loss)', warning: 'var(--calm-warning)', danger: 'var(--calm-danger)', success: 'var(--calm-success)', muted: 'var(--calm-ink-faint)' };
  function color(c, i, single) {
    if (c == null) return single ? TONES.accent : 'var(--calm-chart-' + ((i % 7) + 1) + ')';
    if (TONES[c]) return TONES[c];
    if (/^chart-\d$/.test(c)) return 'var(--calm-' + c + ')';
    if (/^[a-z]+-\d{1,2}$/.test(c)) return 'var(--calm-' + c + ')';
    return c;
  }

  // ---------- formatting ----------
  var fmts = {};
  function nf(key, o) { return fmts[key] || (fmts[key] = new Intl.NumberFormat('en-AU', o)); }
  function fmt(v, f, compact) {
    if (v == null || isNaN(v)) return '–';
    if (typeof f === 'function') return f(v, compact);
    var big = Math.abs(v) >= 10000;
    if (f === 'currency') return compact
      ? nf('cc', { style: 'currency', currency: 'AUD', notation: 'compact', maximumFractionDigits: 1 }).format(v)
      : (big || Number.isInteger(v) ? nf('c0', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }) : nf('c2', { style: 'currency', currency: 'AUD', minimumFractionDigits: 2, maximumFractionDigits: 2 })).format(v);
    if (f === 'percent') return nf('p', { maximumFractionDigits: 1 }).format(v) + '%';
    if (typeof f === 'string' && f.indexOf('unit:') === 0) return nf('u', { maximumFractionDigits: 1 }).format(v) + f.slice(5);
    return compact ? nf('nc', { notation: 'compact', maximumFractionDigits: 1 }).format(v) : nf('n', { maximumFractionDigits: 2 }).format(v);
  }
  var ISO = /^\d{4}-\d{2}(-\d{2})?(T|$)/;
  function asDate(s) { return typeof s === 'string' && ISO.test(s) ? new Date(s.length === 7 ? s + '-01T00:00' : s.length === 10 ? s + 'T00:00' : s) : null; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var LMON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WDS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  // mode: 'long' (tooltips), 'year' (axis label that also needs the year), default short axis label
  function fmtLabel(s, mode) {
    var d = asDate(s); if (!d) return String(s);
    if (s.length === 7) return mode === 'long' ? LMON[d.getMonth()] + ' ' + d.getFullYear() : MON[d.getMonth()] + (mode === 'year' ? ' ' + String(d.getFullYear()).slice(2) : '');
    if (s.length > 10) { var hh = d.getHours(), mm = ('0' + d.getMinutes()).slice(-2); return (mode === 'long' ? d.getDate() + ' ' + MON[d.getMonth()] + ', ' : '') + ((hh % 12) || 12) + ':' + mm + (hh < 12 ? 'am' : 'pm'); }
    return mode === 'long' ? WD[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() : d.getDate() + ' ' + MON[d.getMonth()] + (mode === 'year' ? ' ' + String(d.getFullYear()).slice(2) : '');
  }
  // Axis labels: add the year where it changes (and on the first label) when the range crosses years.
  function axisLabels(labels, custom) {
    if (custom) return labels.map(custom);
    var ds = labels.map(asDate), multi = ds[0] && ds[ds.length - 1] && ds[0].getFullYear() !== ds[ds.length - 1].getFullYear();
    return labels.map(function (l, i) { var d = ds[i]; if (!d) return String(l); var yr = multi && (i === 0 || ds[i - 1] && ds[i - 1].getFullYear() !== d.getFullYear()); return fmtLabel(l, yr ? 'year' : ''); });
  }

  // ---------- text width (for axis padding and label thinning) ----------
  var ctx;
  function textW(s) {
    if (!ctx) { ctx = doc.createElement('canvas').getContext('2d'); }
    ctx.font = '500 12px "Atkinson Hyperlegible Next", "Atkinson Fallback", system-ui, sans-serif';
    return ctx.measureText(String(s)).width;
  }

  // ---------- scales ----------
  function nice(lo, hi, count) {
    if (!isFinite(lo) || !isFinite(hi)) { lo = 0; hi = 1; }
    if (lo === hi) { var d = Math.abs(lo) || 1; lo -= d * 0.5; hi += d * 0.5; }
    var span = hi - lo, step = Math.pow(10, Math.floor(Math.log10(span / count))), err = count / span * step;
    if (err <= 0.15) step *= 10; else if (err <= 0.35) step *= 5; else if (err <= 0.75) step *= 2;
    var a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step, ticks = [];
    for (var v = a; v <= b + step / 2; v += step) ticks.push(Math.abs(v) < step / 1e6 ? 0 : +v.toPrecision(12));
    return { lo: a, hi: b, ticks: ticks };
  }

  // Largest-Triangle-Three-Buckets: keeps the shape of long series with far fewer points. Returns kept indices.
  function lttb(vals, keep) {
    var n = vals.length; if (keep >= n || keep < 3) return vals.map(function (_, i) { return i; });
    var out = [0], every = (n - 2) / (keep - 2), a = 0;
    for (var i = 0; i < keep - 2; i++) {
      var s = Math.floor((i + 1) * every) + 1, e = Math.min(Math.floor((i + 2) * every) + 1, n), ax = 0, ay = 0, c = 0;
      for (var j = s; j < e; j++) if (vals[j] != null) { ax += j; ay += vals[j]; c++; }
      if (c) { ax /= c; ay /= c; }
      var rs = Math.floor(i * every) + 1, re = Math.floor((i + 1) * every) + 1, best = -1, pick = rs;
      for (var k = rs; k < re; k++) {
        if (vals[k] == null) continue;
        var ar = Math.abs((a - ax) * (vals[k] - vals[a]) - (a - k) * (ay - vals[a]));
        if (ar > best) { best = ar; pick = k; }
      }
      out.push(pick); a = pick;
    }
    out.push(n - 1); return out;
  }

  // ---------- paths ----------
  // Monotone cubic (Fritsch–Carlson): smooth without overshooting the data.
  function monotone(p) {
    var n = p.length; if (n < 3) return linear(p);
    var m = [], t = [], k;
    for (k = 0; k < n - 1; k++) m[k] = (p[k + 1][1] - p[k][1]) / ((p[k + 1][0] - p[k][0]) || 1);
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (k = 1; k < n - 1; k++) t[k] = m[k - 1] * m[k] <= 0 ? 0 : (m[k - 1] + m[k]) / 2;
    for (k = 0; k < n - 1; k++) {
      if (m[k] === 0) { t[k] = t[k + 1] = 0; continue; }
      var a = t[k] / m[k], b = t[k + 1] / m[k], s = a * a + b * b;
      if (s > 9) { var tau = 3 / Math.sqrt(s); t[k] = tau * a * m[k]; t[k + 1] = tau * b * m[k]; }
    }
    var d = 'M' + r1(p[0][0]) + ',' + r1(p[0][1]);
    for (k = 0; k < n - 1; k++) {
      var dx = (p[k + 1][0] - p[k][0]) / 3;
      d += 'C' + r1(p[k][0] + dx) + ',' + r1(p[k][1] + t[k] * dx) + ' ' + r1(p[k + 1][0] - dx) + ',' + r1(p[k + 1][1] - t[k + 1] * dx) + ' ' + r1(p[k + 1][0]) + ',' + r1(p[k + 1][1]);
    }
    return d;
  }
  function linear(p) { return p.map(function (q, i) { return (i ? 'L' : 'M') + r1(q[0]) + ',' + r1(q[1]); }).join(''); }
  function step(p) {
    return p.map(function (q, i) { return i ? 'H' + r1((p[i - 1][0] + q[0]) / 2) + 'V' + r1(q[1]) + (i === p.length - 1 ? 'H' + r1(q[0]) : '') : 'M' + r1(q[0]) + ',' + r1(q[1]); }).join('');
  }
  function curveFn(c) { return c === 'linear' ? linear : c === 'step' ? step : monotone; }
  // Split a series into runs of non-null points (gaps stay gaps).
  function runs(pts) { var out = [], cur = []; pts.forEach(function (p) { if (p[1] == null || isNaN(p[1])) { if (cur.length) out.push(cur); cur = []; } else cur.push(p); }); if (cur.length) out.push(cur); return out; }
  function arc(cx, cy, r, a0, a1) {
    var x0 = cx + r * Math.sin(a0), y0 = cy - r * Math.cos(a0), x1 = cx + r * Math.sin(a1), y1 = cy - r * Math.cos(a1);
    return { x0: x0, y0: y0, x1: x1, y1: y1, large: a1 - a0 > Math.PI ? 1 : 0 };
  }
  function slice(cx, cy, ro, ri, a0, a1) {
    if (a1 - a0 >= Math.PI * 2 - 1e-6) a1 = a0 + Math.PI * 2 - 1e-4;
    var o = arc(cx, cy, ro, a0, a1);
    var d = 'M' + r1(o.x0) + ',' + r1(o.y0) + 'A' + ro + ',' + ro + ' 0 ' + o.large + ' 1 ' + r1(o.x1) + ',' + r1(o.y1);
    if (ri > 0) { var i = arc(cx, cy, ri, a0, a1); d += 'L' + r1(i.x1) + ',' + r1(i.y1) + 'A' + ri + ',' + ri + ' 0 ' + i.large + ' 0 ' + r1(i.x0) + ',' + r1(i.y0) + 'Z'; }
    else d += 'L' + cx + ',' + cy + 'Z';
    return d;
  }
  // Bar with rounded outer end (top for positive, bottom for negative, right when horizontal).
  function bar(x, y, w, h, r, dir) {
    if (w <= 0 || h <= 0) return '';
    r = Math.min(r, w / 2, h);
    if (dir === 'right') return 'M' + r1(x) + ',' + r1(y) + 'H' + r1(x + w - r) + 'Q' + r1(x + w) + ',' + r1(y) + ' ' + r1(x + w) + ',' + r1(y + r) + 'V' + r1(y + h - r) + 'Q' + r1(x + w) + ',' + r1(y + h) + ' ' + r1(x + w - r) + ',' + r1(y + h) + 'H' + r1(x) + 'Z';
    if (dir === 'down') return 'M' + r1(x) + ',' + r1(y) + 'H' + r1(x + w) + 'V' + r1(y + h - r) + 'Q' + r1(x + w) + ',' + r1(y + h) + ' ' + r1(x + w - r) + ',' + r1(y + h) + 'H' + r1(x + r) + 'Q' + r1(x) + ',' + r1(y + h) + ' ' + r1(x) + ',' + r1(y + h - r) + 'Z';
    if (dir === 'none') return 'M' + r1(x) + ',' + r1(y) + 'h' + r1(w) + 'v' + r1(h) + 'h' + r1(-w) + 'Z';
    return 'M' + r1(x) + ',' + r1(y + h) + 'V' + r1(y + r) + 'Q' + r1(x) + ',' + r1(y) + ' ' + r1(x + r) + ',' + r1(y) + 'H' + r1(x + w - r) + 'Q' + r1(x + w) + ',' + r1(y) + ' ' + r1(x + w) + ',' + r1(y + r) + 'V' + r1(y + h) + 'Z';
  }

  // A value can carry its own mark: { value: 340, tone: 'warning', note: 'over average' } or { value: 96, partial: true }.
  // Values stay plain numbers; marks sit beside them, by index.
  function unmark(v, marks, j) {
    if (v != null && typeof v === 'object') {
      if (v.tone || v.note || v.partial) marks[j] = { tone: v.tone || null, note: v.note || '', partial: !!v.partial };
      else delete marks[j];
      v = v.value;
    } else delete marks[j];
    return v == null || v === '' ? null : +v;
  }
  // The words a mark adds: its note, or "not finished" for a partial bar.
  function markNote(m) { return m ? (m.note || (m.partial ? 'not finished' : '')) : ''; }
  function hatch(id, c) {
    return '<pattern id="' + id + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<rect width="6" height="6" style="fill:' + c + '"/><rect class="calm-chart__hatch" width="2.5" height="6"/></pattern>';
  }

  // ---------- normalise input ----------
  function normalise(type, data) {
    data = data || {};
    var labels = data.labels || [], series = data.series;
    if (!series && data.values) series = [{ name: data.name || '', values: data.values }];
    series = (series || []).map(function (s, i) { var marks = []; return { name: s.name != null ? s.name : 'Series ' + (i + 1), values: (s.values || []).map(function (v, j) { return unmark(v, marks, j); }), marks: marks, points: s.points, color: s.color, type: s.type, dashed: !!s.dashed, forecastFrom: s.forecastFrom, area: s.area, format: s.format, icon: s.icon }; });
    if (!labels.length && series[0] && series[0].values) labels = series[0].values.map(function (_, i) { return i + 1; });
    return { labels: labels, series: series };
  }

  // ---------- the chart ----------
  var DEFAULT_H = { line: 240, area: 240, bar: 240, scatter: 240, sparkline: 36 };

  function Chart(host, cfg) {
    this.host = host; this.id = 'cc' + (++uid);
    this.hidden = {}; this.active = -1; this.p = 1;
    host.classList.add('calm-chart');
    host.innerHTML = '';
    this.plot = doc.createElement('div'); this.plot.className = 'calm-chart__plot';
    this.svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('class', 'calm-chart__svg');
    this.over = doc.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.over.setAttribute('class', 'calm-chart__over'); this.over.setAttribute('aria-hidden', 'true');
    this.tip = doc.createElement('div'); this.tip.className = 'calm-chart__tip'; this.tip.hidden = true;
    this.plot.append(this.svg, this.over, this.tip);
    host.append(this.plot);
    this.set(cfg, true);
    this.bind();
    var self = this;
    if (global.ResizeObserver) {
      var lastW = 0, lastH = 0;
      this.ro = new ResizeObserver(function () { var w = self.plot.clientWidth, h = self.filling ? host.clientHeight : 0; if (Math.abs(w - lastW) > 0.5 || Math.abs(h - lastH) > 0.5) { lastW = w; lastH = h; self.draw(); } });
      this.ro.observe(this.plot); this.ro.observe(host);
    }
    this.intro();
  }

  Chart.prototype.set = function (cfg, first) {
    cfg = cfg || {};
    this.type = cfg.type || this.type || 'line';
    this.o = Object.assign({}, this.o || {}, cfg.options || {});
    this.data = normalise(this.type, cfg.data || this.data);
    this.host.setAttribute('data-type', this.type);
    if (this.type !== 'sparkline') { this.plot.tabIndex = 0; this.plot.setAttribute('role', 'img'); }
    this.plot.setAttribute('aria-label', this.o.label || this.o.title || (this.type + ' chart'));
    this.legend();
    this.speakable();
    if (!first) this.draw();
  };

  // Tween between the drawn state and a new one (values, axis range, series visibility).
  Chart.prototype.update = function (data, options) {
    var from = this.snap();
    this.set({ data: data || this.data, options: options });
    this.tween(from);
    return this;
  };
  // Live data: append one point (label + one value per series); keeps the last `max` points.
  Chart.prototype.push = function (label, values, max) {
    var d = this.data; d.labels.push(label);
    d.series.forEach(function (s, i) { s.marks = s.marks || []; s.values.push(unmark(Array.isArray(values) ? values[i] : values, s.marks, s.values.length)); });
    max = max || this.o.max;
    if (max) while (d.labels.length > max) { d.labels.shift(); d.series.forEach(function (s) { s.values.shift(); if (s.marks) s.marks.shift(); }); }
    this.speakable();
    var from = this.snap(); from.vals = null; // positions shift, so only the axis range tweens
    this.tween(from, 300);
    return this;
  };
  Chart.prototype.destroy = function () { if (this.ro) this.ro.disconnect(); if (this.io) this.io.disconnect(); this.host.innerHTML = ''; delete this.host._calmChart; };

  Chart.prototype.snap = function () { return this.last ? JSON.parse(JSON.stringify(this.last)) : null; };
  Chart.prototype.tween = function (from, dur) {
    var self = this;
    if (!from || reduced.matches) { this.draw(); return; }
    var start = performance.now(); dur = dur || 360;
    cancelAnimationFrame(this.raf);
    (function frame(now) {
      var t = ease(clamp((now - start) / dur, 0, 1));
      self.draw(from, t);
      if (t < 1) self.raf = requestAnimationFrame(frame);
    })(start);
  };
  Chart.prototype.intro = function () {
    var self = this;
    if (reduced.matches || this.o.animate === false || !global.IntersectionObserver) { this.p = 1; this.draw(); return; }
    this.p = 0; this.draw();
    this.io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      self.io.disconnect();
      var start = performance.now(), dur = self.type === 'sparkline' ? 500 : 700;
      (function frame(now) { self.p = ease(clamp((now - start) / dur, 0, 1)); self.draw(); if (self.p < 1) requestAnimationFrame(frame); })(start);
    }, { threshold: 0.25 });
    this.io.observe(this.host);
  };

  // Skip the first-time drawing: the chart is simply there (a card that was resized, say).
  Chart.prototype.still = function () { this.p = 1; if (this.io) this.io.disconnect(); this.draw(); return this; };

  // ---------- legend ----------
  Chart.prototype.legend = function () {
    var self = this, o = this.o, t = this.type;
    if (this.keys) this.keys.remove();
    var round = t === 'donut' || t === 'pie';
    var items = round ? this.data.labels : this.data.series.map(function (s) { return s.name; });
    var show = o.legend != null ? o.legend : (round || (items.length > 1 && t !== 'sparkline' && t !== 'heatmap' && t !== 'gauge'));
    if (!show) { this.keys = null; return; }
    var ul = doc.createElement('div'); ul.className = 'calm-chart__legend'; ul.setAttribute('role', 'group');
    var total = round ? this.vals0().reduce(function (a, b) { return a + (b || 0); }, 0) : 0;
    items.forEach(function (name, i) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'calm-chart__key';
      var s = round ? null : self.data.series[i];
      b.style.setProperty('--c', color(round ? (o.colors || [])[i] : s.color, i, !round && items.length === 1));
      b.setAttribute('aria-pressed', String(!self.hidden[i]));
      var extra = round && o.legendValues !== false ? '<span class="calm-chart__key-val">' + esc(fmt(self.vals0()[i], o.format)) + (total && o.format !== 'percent' ? ' · ' + Math.round(self.vals0()[i] / total * 100) + '%' : '') + '</span>' : '';
      b.innerHTML = '<span class="calm-chart__swatch"' + (s && (s.dashed || s.type === 'line' && t === 'bar') ? ' data-line' : '') + '></span><span class="calm-chart__key-name">' + esc(name) + '</span>' + extra;
      b.addEventListener('click', function () {
        var visible = items.filter(function (_, j) { return !self.hidden[j]; }).length;
        if (!self.hidden[i] && visible === 1) return; // keep at least one
        var from = self.snap();
        self.hidden[i] = !self.hidden[i]; b.setAttribute('aria-pressed', String(!self.hidden[i]));
        self.speakable();
        self.tween(from, 300);
        self.host.dispatchEvent(new CustomEvent('calm:toggle', { bubbles: true, detail: { index: i, name: name, visible: !self.hidden[i] } }));
      });
      ul.append(b);
    });
    if (o.legendPosition === 'top') this.host.insertBefore(ul, this.plot); else this.host.append(ul);
    this.keys = ul;
  };
  // Values up front: bar charts print every value when the chart is narrow (a phone) or the screen is touch-only,
  // because a tap to read a number is a second step. options.values true or false decides it outright.
  Chart.prototype.showValues = function (w, h) {
    var v = this.o.values; if (v === true || v === false) return v;
    if (h && h < 120) return false; // too short to print on, such as a small dashboard tile
    var mq = function (q) { return !!(global.matchMedia && global.matchMedia(q).matches); };
    return w < 600 || (mq('(pointer: coarse)') && !mq('(any-pointer: fine)'));
  };
  Chart.prototype.vals0 = function () { var d = this.data; return d.series[0] ? d.series[0].values : []; };

  // ---------- drawing ----------
  // height: 'fill' (or --calm-chart-fit: fill): take the height of the box it is in, and show less when that is small.
  // The legend goes first, then the middle of a donut, then rows of a ranking; the figures stay in the chart's own table.
  Chart.prototype.room = function () {
    var host = this.host, o = this.o, css = !(o.height && o.height !== 'auto') && global.getComputedStyle ? global.getComputedStyle(host).getPropertyValue('--calm-chart-fit').trim() : '';
    var on = this.filling = o.height === 'fill' || css === 'fill'; host.toggleAttribute('data-fill', on);
    if (!on) { host.removeAttribute('data-legend-at'); return 0; }
    var H = host.clientHeight, W = host.clientWidth, round = this.type === 'donut' || this.type === 'pie';
    if (this.keys) host.setAttribute('data-legend-at', round ? (W >= 320 && H >= 110 ? 'side' : H >= 300 ? 'below' : 'none') : H >= 150 && W >= 220 ? 'below' : 'none'); else host.removeAttribute('data-legend-at');
    if (H < 24) return 0; // not on show, or the box takes its height from us
    if (!round || host.getAttribute('data-legend-at') === 'below') [].forEach.call(host.children, function (c) {
      if (c.classList.contains('calm-chart__plot') || !c.offsetHeight || global.getComputedStyle(c).position === 'absolute') return;
      H -= c.offsetHeight + (parseFloat(global.getComputedStyle(host).rowGap) || 0);
    });
    return Math.max(24, H);
  };
  Chart.prototype.size = function () {
    var room = this.room();
    if (room) return { w: Math.max(40, this.plot.clientWidth || 320), h: room, fill: true };
    var w = Math.max(40, this.plot.clientWidth || this.host.clientWidth || 320), t = this.type, o = this.o, h;
    // No height given (or 'auto'): charts with a free height take --calm-chart-height when the page sets one (a board tile, say).
    // Donuts, gauges, heatmaps and horizontal bars size themselves.
    var free = t !== 'donut' && t !== 'pie' && t !== 'gauge' && t !== 'heatmap' && !(t === 'bar' && o.horizontal);
    var cssH = free && !(o.height && o.height !== 'auto') && global.getComputedStyle ? parseFloat(global.getComputedStyle(this.host).getPropertyValue('--calm-chart-height')) : 0;
    if (o.height && o.height !== 'auto' && o.height !== 'fill') h = o.height;
    else if (cssH > 0) h = cssH;
    else if (t === 'donut' || t === 'pie') h = Math.min(w, o.size || 220);
    else if (t === 'gauge') h = Math.min(w * 0.52, 170);
    else if (t === 'heatmap') h = 0;
    else if (t === 'bar' && o.horizontal) h = this.data.labels.length * (o.barSize || 30) + 8 + ((o.lines || []).some(function (l) { return l.label; }) ? 18 : 0);
    else h = DEFAULT_H[t] ? (w < 420 && t !== 'sparkline' ? DEFAULT_H[t] - 40 : DEFAULT_H[t]) : 240;
    return { w: w, h: h };
  };
  Chart.prototype.draw = function (from, t) {
    var sz = this.size(), out;
    if (this.type === 'donut' || this.type === 'pie') out = this.round(sz, from, t);
    else if (this.type === 'gauge') out = this.gauge(sz, from, t);
    else if (this.type === 'heatmap') out = this.heatmap(sz);
    else if (this.type === 'scatter') out = this.scatter(sz, from, t);
    else if (this.type === 'bar' && this.o.horizontal) out = this.hbar(sz, from, t);
    else out = this.cartesian(sz, from, t);
    this.svg.setAttribute('viewBox', '0 0 ' + sz.w + ' ' + out.h);
    this.svg.setAttribute('width', sz.w); this.svg.setAttribute('height', out.h);
    this.over.setAttribute('viewBox', '0 0 ' + sz.w + ' ' + out.h);
    this.over.setAttribute('width', sz.w); this.over.setAttribute('height', out.h);
    this.plot.style.height = out.h + 'px';
    this.svg.innerHTML = out.svg;
    if (this.active >= 0 && this.hover) this.hover(this.active, true);
  };

  // Line, area, vertical bar and combos.
  Chart.prototype.cartesian = function (sz, from, t) {
    var self = this, o = this.o, d = this.data, n = d.labels.length, spark = this.type === 'sparkline';
    var isBar = function (s) { return (s.type || self.type) === 'bar'; };
    var stacked = !!o.stacked;
    var vis = d.series.map(function (_, i) { return self.hidden[i] ? 0 : 1; });
    // target values (bars grow from the baseline on intro)
    var tv = d.series.map(function (s) { return s.values.slice(); });
    // axis range from visible series (stacked: sums)
    var lo = Infinity, hi = -Infinity;
    var stackPos = [], stackNeg = [];
    for (var i = 0; i < n; i++) {
      stackPos[i] = 0; stackNeg[i] = 0;
      d.series.forEach(function (s, k) {
        if (!vis[k]) return; var v = tv[k][i]; if (v == null) return;
        if (stacked && isBar(s) || stacked && self.type === 'area') { if (v >= 0) stackPos[i] += v; else stackNeg[i] += v; }
        else { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      });
      if (stacked) { hi = Math.max(hi, stackPos[i]); lo = Math.min(lo, stackNeg[i]); }
    }
    (o.lines || []).forEach(function (l) { lo = Math.min(lo, l.value); hi = Math.max(hi, l.value); });
    if (!isFinite(lo)) { lo = 0; hi = 1; }
    var zero = o.zero != null ? o.zero : (this.type !== 'line' && !spark) || d.series.some(isBar);
    if (zero) { lo = Math.min(0, lo); hi = Math.max(0, hi); }
    if (o.yMin != null) lo = o.yMin; if (o.yMax != null) hi = o.yMax;
    var H = sz.h, W = sz.w, axis = !spark && o.axis !== false;
    // Values up front on bars: the numbers are printed, so the y axis steps aside (yAxis: true keeps it).
    // Only when every number really is printed, though. How values are printed (vmode):
    //   all  above (or below) every bar;   rows  under each label, one line per series, when side-by-side bars are too thin;
    //   key  the highest and the latest only, with the axis kept, when there are too many bars for either.
    var barKs = d.series.map(function (s, k) { return isBar(s) && vis[k] ? k : -1; }).filter(function (k) { return k >= 0; });
    var showV = !spark && barKs.length > 0 && this.showValues(W, H), vmode = '';
    var fitLabel = function (v, room, scale) {
      var full = fmt(v, o.format); if (textW(full) * scale <= room) return full;
      var short = fmt(v, o.format, true); return textW(short) * scale <= room ? short : '';
    };
    var stackSum = function (i) { return barKs.reduce(function (a, k) { return a + (tv[k][i] || 0); }, 0); };
    if (showV) {
      var band0 = (W - 10) / Math.max(1, n), per = stacked ? 1 : barKs.length;
      var room0 = per > 1 ? Math.min(o.barMax || 40, band0 * 0.78 / per) + 2 : band0 - 4;
      var fitsAll = function (room, scale) {
        for (var i = 0; i < n; i++) {
          if (stacked) { if (!fitLabel(stackSum(i), room, scale)) return false; }
          else if (!barKs.every(function (k) { return tv[k][i] == null || fitLabel(tv[k][i], room, scale); })) return false;
        }
        return true;
      };
      vmode = fitsAll(room0, 1.17) ? 'all' : per > 1 && per <= 3 && fitsAll(band0 - 11, 1.06) ? 'rows' : 'key';
    }
    var hasLine = d.series.some(function (s, k) { return !isBar(s) && vis[k]; });
    var yLab = axis && (!showV || vmode === 'key' || hasLine || o.yAxis === true);
    this.host.toggleAttribute('data-values', showV);
    // Lines and areas: the latest value is printed at the end of each line, in a gutter on the right.
    var ends = [], endW = 0;
    if (!spark && hasLine && !barKs.length && this.showValues(W, H)) {
      d.series.forEach(function (s, k) {
        if (isBar(s) || !vis[k]) return; var i = n - 1; while (i >= 0 && tv[k][i] == null) i--; if (i < 0) return;
        var f = s.format || o.format, txt = fmt(tv[k][i], f); if (textW(txt) * 1.17 > 58) txt = fmt(tv[k][i], f, true);
        ends.push({ k: k, i: i, txt: txt }); endW = Math.max(endW, textW(txt) * 1.17 + 10);
      });
      if (ends.length > 1) endW += 6;
      this.host.toggleAttribute('data-values', ends.length > 0);
    }
    var refKey = showV && (o.lines || []).some(function (l) { return l.label; }) ? 20 : 0;
    var negPad = showV && vmode !== 'rows' && lo < 0 ? 16 : 0;
    var sc = spark ? { lo: lo - (hi - lo) * 0.08, hi: hi + (hi - lo) * 0.08, ticks: [] } : nice(lo, hi, H < 200 ? 3 : 4);
    if (spark && lo === hi) sc = { lo: lo - 1, hi: hi + 1, ticks: [] };
    var target = { lo: sc.lo, hi: sc.hi, vis: vis, vals: tv };
    this.last = target;
    // interpolate from previous state
    var S = target;
    if (from && t != null && t < 1) {
      S = { lo: lerp(from.lo, target.lo, t), hi: lerp(from.hi, target.hi, t), vis: vis.map(function (v, k) { return lerp(from.vis && from.vis[k] != null ? from.vis[k] : v, v, t); }), vals: tv };
      if (from.vals && from.vals.length === tv.length) S.vals = tv.map(function (arr, k) { var f = from.vals[k] || []; return arr.length === f.length ? arr.map(function (v, j) { return v == null || f[j] == null ? v : lerp(f[j], v, t); }) : arr; });
    }
    // layout
    var fy = function (v) { return fmt(v, o.format, true); };
    var left = yLab ? Math.ceil(Math.max.apply(null, sc.ticks.map(function (v) { return textW(fy(v)); }).concat([16]))) + 10 : (spark ? 3 : axis ? 2 : 0);
    var top = spark ? 4 : (showV && vmode !== 'rows' ? 24 : 10) + refKey, right = spark ? 5 : 8 + endW, bottom = (axis ? 26 : (spark ? 4 : 2)) + negPad + (vmode === 'rows' ? barKs.length * 17 : 0);
    var pw = Math.max(10, W - left - right), ph = Math.max(10, H - top - bottom);
    var anyBar = d.series.some(isBar);
    var band = anyBar ? pw / Math.max(1, n) : 0;
    var X = anyBar ? function (i) { return left + band * (i + 0.5); } : function (i) { return left + (n > 1 ? pw * i / (n - 1) : pw / 2); };
    var Y = function (v) { return top + ph - (v - S.lo) / ((S.hi - S.lo) || 1) * ph; };
    this.geo = { X: X, Y: Y, left: left, top: top, pw: pw, ph: ph, band: band, n: n, W: W, H: H, S: S };
    var svg = '<g class="calm-chart__under"></g>';
    // grid + y axis
    if (axis && !yLab) svg += '<g class="calm-chart__grid"><line data-zero x1="' + left + '" x2="' + (left + pw) + '" y1="' + r1(Y(Math.max(S.lo, Math.min(0, S.hi)))) + '" y2="' + r1(Y(Math.max(S.lo, Math.min(0, S.hi)))) + '"/></g>';
    if (axis) {
      if (yLab) svg += '<g class="calm-chart__grid">' + sc.ticks.map(function (v) { var y = r1(Y(v)); return y < top - 1 || y > top + ph + 1 ? '' : '<line x1="' + left + '" x2="' + (left + pw) + '" y1="' + y + '" y2="' + y + '"' + (v === 0 ? ' data-zero' : '') + '/>'; }).join('') + '</g>';
      if (yLab) svg += '<g class="calm-chart__axis" data-y>' + sc.ticks.map(function (v) { var y = Y(v); return y < top - 1 || y > top + ph + 1 ? '' : '<text x="' + (left - 8) + '" y="' + r1(y) + '" dy="0.32em" text-anchor="end">' + esc(fy(v)) + '</text>'; }).join('') + '</g>';
      // x labels, thinned so they never collide
      var lab = axisLabels(d.labels, o.xFormat), xs = '', lastEnd = -Infinity;
      var ws = lab.map(textW), avg = ws.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, ws.length) + 16;
      var every = Math.max(1, Math.ceil(avg / (anyBar ? band : pw / Math.max(1, n - 1))));
      for (var j = 0; j < n; j += every) {
        var lw = ws[j], cxl = clamp(X(j), lw / 2, W - lw / 2), x0l = cxl - lw / 2;
        if (x0l < lastEnd + 10) continue;
        lastEnd = x0l + lw;
        xs += '<text x="' + r1(cxl) + '" y="' + (top + ph + 18 + negPad) + '" text-anchor="middle">' + esc(lab[j]) + '</text>';
      }
      svg += '<g class="calm-chart__axis" data-x>' + xs + '</g>';
    }
    // reference lines and bands
    (o.bands || []).forEach(function (b) { var y0 = Y(b.to), y1 = Y(b.from); svg += '<rect class="calm-chart__band" x="' + left + '" width="' + pw + '" y="' + r1(Math.min(y0, y1)) + '" height="' + r1(Math.abs(y1 - y0)) + '" style="--c:' + color(b.tone || 'accent') + '"/>'; });
    // bars
    var bars = d.series.map(function (s, k) { return isBar(s) ? k : -1; }).filter(function (k) { return k >= 0; }), vvals = '';
    if (bars.length) {
      var groups = stacked ? 1 : bars.length, gap = Math.max(2, band * 0.22), inner = band - gap, bw = Math.min(o.barMax || 40, inner / groups);
      var base = Y(Math.max(S.lo, Math.min(0, S.hi))), vlab = '';
      var keyed = [], hiI = -1, hiV = -Infinity, lastI = -1;
      for (var q = 0; q < n; q++) {
        var qv = stacked ? stackSum(q) : Math.max.apply(null, barKs.map(function (k) { return tv[k][q] == null ? -Infinity : tv[k][q]; }));
        if (barKs.some(function (k) { return tv[k][q] != null; })) lastI = q;
        if (qv > hiV) { hiV = qv; hiI = q; }
      }
      var putLabel = function (v, x, yTop, yBottom, room, i) {
        if (vmode === 'rows') return;
        if (vmode === 'key') { if (i !== hiI && (i !== lastI || groups > 1) || groups > 1 && v !== hiV) return; room = Math.max(room, 44); }
        var txt = fitLabel(v, room, 1.17); if (!txt) return;
        var w = textW(txt) * 1.17, y = v < 0 ? yBottom + 15 : yTop - 7;
        if (vmode === 'key' && i === n - 1 && n > 1) x = Math.max(x, x - bw / 2 + w / 2); // the last label leans right, off its neighbour
        x = clamp(x, w / 2, W - w / 2);
        if (vmode === 'key') { if (keyed.some(function (o2) { return Math.abs(o2.x - x) < (o2.w + w) / 2 + 4 && Math.abs(o2.y - y) < 16; })) return; keyed.push({ x: x, y: y, w: w }); }
        vlab += '<text class="calm-chart__vval" x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="middle">' + esc(txt) + '</text>';
      };
      // rows are read across, so they are all exact or all short, never a mix
      var allExact = vmode === 'rows' && barKs.every(function (k) { return tv[k].every(function (v) { return v == null || textW(fmt(v, o.format)) * 1.06 <= band - 11; }); });
      if (vmode === 'rows') barKs.forEach(function (k, ri) {
        for (var i = 0; i < n; i++) {
          if (tv[k][i] == null) continue;
          var txt = fmt(tv[k][i], o.format, !allExact), w = textW(txt) * 1.06 + 7, x = X(i) - w / 2, y = top + ph + 36 + ri * 17;
          vlab += '<rect class="calm-chart__vkey" x="' + r1(x) + '" y="' + (y - 9) + '" width="3" height="10" rx="1.5" style="--c:' + color(d.series[k].color, k, d.series.length === 1) + '"/>' +
            '<text class="calm-chart__vrow" x="' + r1(x + 7) + '" y="' + y + '">' + esc(txt) + '</text>';
        }
      });
      for (var i2 = 0; i2 < n; i2++) {
        var cx = X(i2), accP = 0, accN = 0, anyShown = false, totalV = 0;
        bars.forEach(function (k, gi) {
          var s = d.series[k], v = S.vals[k][i2], vf = S.vis[k], mk = (s.marks || [])[i2];
          if (v == null || vf <= 0) return;
          anyShown = true; totalV += tv[k][i2] || 0;
          var val = v * vf * self.p, x0, y0, y1, dir;
          if (stacked) {
            x0 = cx - bw / 2;
            if (val >= 0) { y0 = Y(accP + val); y1 = Y(accP); accP += val; } else { y0 = Y(accN); y1 = Y(accN + val); accN += val; }
            var topmost = bars.slice(gi + 1).every(function (k2) { var v2 = S.vals[k2][i2]; return !v2 || S.vis[k2] <= 0 || (v2 >= 0) !== (val >= 0); });
            dir = topmost ? (val >= 0 ? 'up' : 'down') : 'none';
          } else {
            x0 = cx - groups * bw / 2 + gi * bw + (groups > 1 ? 1 : 0);
            y0 = Math.min(Y(val), base); y1 = Math.max(Y(val), base); dir = val >= 0 ? 'up' : 'down';
          }
          var cb = mk && mk.tone ? color(mk.tone) : color(s.color, k, d.series.length === 1), fillB = '';
          if (mk && mk.partial) { var hid = self.id + 'h' + i2 + '_' + k; svg += '<defs>' + hatch(hid, cb) + '</defs>'; fillB = ';fill:url(#' + hid + ')'; }
          if (showV && !stacked) putLabel(tv[k][i2], x0 + Math.max(1, bw - (groups > 1 ? 2 : 0)) / 2, y0, y1, groups > 1 ? bw + 2 : band - 4, i2);
          svg += '<path class="calm-chart__bar"' + (mk ? ' data-mark' : '') + ' data-i="' + i2 + '" data-s="' + k + '" style="--c:' + cb + ';opacity:' + clamp(vf, 0, 1) + fillB + '" d="' + bar(x0, y0, Math.max(1, bw - (groups > 1 ? 2 : 0) - (stacked ? 0 : 0)), Math.max(0, y1 - y0 - (stacked && dir === 'none' ? 1 : 0)), stacked && dir === 'none' ? 0 : 4, dir) + '"/>';
        });
        // stacked: one total above the stack
        if (showV && stacked && anyShown) putLabel(totalV, cx, Y(accP), Y(accN), band - 4, i2);
      }
      vvals = '<g class="calm-chart__vvals">' + vlab + '</g>';
    }
    // lines and areas (with clip for the intro reveal)
    var clip = this.id + 'c';
    svg += '<defs><clipPath id="' + clip + '"><rect x="0" y="0" width="' + r1(left + pw * this.p + (spark ? 6 : 8)) + '" height="' + H + '"/></clipPath></defs>';
    var cum = [];
    d.series.forEach(function (s, k) {
      if (isBar(s)) return;
      var vf = S.vis[k]; if (vf <= 0.01) return;
      var c = color(s.color, k, d.series.length === 1 || (spark && !s.color)), vals = S.vals[k];
      var stackA = stacked && self.type === 'area';
      var shown = vals.map(function (v, i) { if (v == null) return null; var b = stackA ? (cum[i] || 0) : 0; return b + v * (stackA ? vf : 1); });
      var keep = shown.length > pw * 1.5 ? lttb(shown, Math.round(pw * 1.2)) : null;
      var idx = keep || shown.map(function (_, i) { return i; });
      var pts = idx.map(function (i) { return [X(i), shown[i] == null ? null : Y(shown[i])]; });
      var cf = curveFn(o.curve), area = s.area != null ? s.area : (self.type === 'area' || (spark && o.area !== false));
      var g = '<g class="calm-chart__series" data-s="' + k + '" style="--c:' + c + ';opacity:' + r1(clamp(vf, 0, 1) * 10) / 10 + '" clip-path="url(#' + clip + ')">';
      if (area) {
        var gid = self.id + 'g' + k;
        g += '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="calm-chart__stop" data-a/><stop offset="1" class="calm-chart__stop"/></linearGradient></defs>';
        runs(pts).forEach(function (r) {
          var baseY = stackA ? null : Y(Math.max(S.lo, Math.min(0, S.hi)));
          var back = stackA ? r.slice().reverse().map(function (p) { var i = idx[pts.indexOf(p)]; return [p[0], Y(cum[i] || 0)]; }) : null;
          var dA = cf(r) + (back ? 'L' + back.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join('L') : 'L' + r1(r[r.length - 1][0]) + ',' + r1(baseY) + 'L' + r1(r[0][0]) + ',' + r1(baseY)) + 'Z';
          g += '<path class="calm-chart__area" fill="url(#' + gid + ')" d="' + dA + '"/>';
        });
      }
      var ff = s.forecastFrom != null ? s.forecastFrom : -1;
      runs(pts).forEach(function (r) {
        if (ff >= 0) {
          var cut = idx.indexOf(ff), solid = r.filter(function (p) { return idx[pts.indexOf(p)] <= ff; }), fut = r.filter(function (p) { return idx[pts.indexOf(p)] >= ff; });
          if (solid.length > 1) g += '<path class="calm-chart__line" d="' + cf(solid) + '"/>';
          if (fut.length > 1) g += '<path class="calm-chart__line" data-dashed d="' + cf(fut) + '"/>';
          void cut;
        } else g += '<path class="calm-chart__line"' + (s.dashed ? ' data-dashed' : '') + ' d="' + cf(r) + '"/>';
      });
      if (spark && o.dot !== false) { var lp = pts.filter(function (p) { return p[1] != null; }).pop(); if (lp && self.p >= 1) g += '<circle class="calm-chart__dot" cx="' + r1(lp[0]) + '" cy="' + r1(lp[1]) + '" r="2.75"/>'; }
      if (o.points && !spark) pts.forEach(function (p) { if (p[1] != null) g += '<circle class="calm-chart__pt" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="3"/>'; });
      svg += g + '</g>';
      if (stackA) shown.forEach(function (v, i) { if (v != null) cum[i] = v; });
    });
    // With values printed, a line's label moves to a key above the bars, where it can't run into a value.
    var refX = left;
    var refLabel = function (text) { var x = refX; refX += textW(text) + 40; return '<line x1="' + x + '" x2="' + (x + 16) + '" y1="9" y2="9"/><text x="' + (x + 22) + '" y="13">' + esc(text) + '</text>'; };
    (o.lines || []).forEach(function (l) {
      var y = r1(Y(l.value)), c = color(l.tone || 'muted');
      svg += '<g class="calm-chart__ref" style="--c:' + c + '"><line x1="' + left + '" x2="' + (left + pw) + '" y1="' + y + '" y2="' + y + '"/>' + (l.label ? (refKey ? refLabel(l.label) : '<text x="' + (left + 4) + '" y="' + (y - 6) + '">' + esc(l.label) + '</text>') : '') + '</g>';
    });
    (o.marks || []).forEach(function (m) {
      var i = typeof m.at === 'number' ? m.at : d.labels.indexOf(m.at); if (i < 0) return;
      var x = r1(X(i));
      svg += '<g class="calm-chart__ref" data-v style="--c:' + color(m.tone || 'muted') + '"><line x1="' + x + '" x2="' + x + '" y1="' + top + '" y2="' + (top + ph) + '"/>' + (m.label ? '<text x="' + (x + 5) + '" y="' + (top + 10) + '">' + esc(m.label) + '</text>' : '') + '</g>';
    });
    if (ends.length && this.p >= 1) {
      var cumE = 0, putE = '';
      ends.forEach(function (e) {
        var s = d.series[e.k], v = S.vals[e.k][e.i], b = 0;
        if (stacked && self.type === 'area') for (var q = 0; q < e.k; q++) if (vis[q]) b += S.vals[q][e.i] || 0;
        e.c = color(s.color, e.k, d.series.length === 1); e.x = X(e.i); e.at = Y(b + v); e.y = e.at;
        putE += '<circle class="calm-chart__dot" style="--c:' + e.c + '" cx="' + r1(e.x) + '" cy="' + r1(e.at) + '" r="3.5"/>';
        // a forecast: also print where it starts from, usually today
        var ff = s.forecastFrom;
        if (ff != null && ff >= 0 && ff < e.i && tv[e.k][ff] != null && o.headline !== true) {
          var fy2 = Y(b + S.vals[e.k][ff]), tx = fmt(tv[e.k][ff], s.format || o.format), w = textW(tx) * 1.17, xR = clamp(X(ff) - 8, left + w, W), hiY = fy2, loY = fy2;
          for (var z = 0; z <= ff; z++) if (S.vals[e.k][z] != null && X(z) >= xR - w - 8) { hiY = Math.min(hiY, Y(b + S.vals[e.k][z])); loY = Math.max(loY, Y(b + S.vals[e.k][z])); }
          putE += '<circle class="calm-chart__dot" style="--c:' + e.c + '" cx="' + r1(X(ff)) + '" cy="' + r1(fy2) + '" r="3.5"/>' +
            '<text class="calm-chart__vval" x="' + r1(xR) + '" y="' + r1(hiY - 9 < top + 10 ? loY + 20 : hiY - 9) + '" text-anchor="end">' + esc(tx) + '</text>';
        }
      });
      // keep the labels 15px apart, inside the plot
      var ord = ends.slice().sort(function (a, b) { return a.y - b.y; });
      ord.forEach(function (e, i) { e.y = Math.max(e.y, i ? ord[i - 1].y + 15 : top + 4); });
      for (var oi = ord.length - 1; oi >= 0; oi--) ord[oi].y = Math.min(ord[oi].y, oi === ord.length - 1 ? top + ph - 2 : ord[oi + 1].y - 15);
      var keyed2 = ends.length > 1;
      ends.forEach(function (e) { putE += (keyed2 ? '<rect class="calm-chart__vkey" x="' + r1(left + pw + 9) + '" y="' + r1(e.y - 5) + '" width="3" height="10" rx="1.5" style="--c:' + e.c + '"/>' : '') + '<text class="calm-chart__vval" x="' + r1(left + pw + (keyed2 ? 16 : 10)) + '" y="' + r1(e.y) + '" dy="0.32em">' + esc(e.txt) + '</text>'; });
      svg += '<g class="calm-chart__ends">' + putE + '</g>';
    }
    svg += vvals; // value labels sit above reference lines
    if (spark && o.label) this.plot.title = o.label;
    return { svg: svg, h: H };
  };

  // Horizontal bars: rankings (top merchants, categories by spend).
  Chart.prototype.hbar = function (sz, from, t) {
    var self = this, o = this.o, d = this.data, s = d.series[0] || { values: [] }, n = d.labels.length;
    var all = s.values, vals = all, marks = s.marks || [], lines = o.lines || [], showV = this.showValues(sz.w), at = 0, cut = 0, bs = o.barSize || 30;
    var top = lines.some(function (l) { return l.label; }) ? 22 : 4;
    if (sz.fill && n) { // as many rows as fit, and how many were left out; keep: 'last' shows the latest instead of the first
      var fits = Math.floor((sz.h - top - 4) / 26);
      if (fits < n) { fits = Math.max(1, Math.floor((sz.h - top - 22) / 26)); cut = n - fits; at = o.keep === 'last' ? cut : 0; n = fits; }
      bs = clamp(Math.floor((sz.h - top - 4 - (cut ? 18 : 0)) / n), 20, 40);
      vals = all.slice(at, at + n); marks = vals.map(function (_, i) { return (s.marks || [])[i + at]; }); d = { labels: d.labels.slice(at, at + n) };
    }
    var max = Math.max.apply(null, vals.map(function (v) { return Math.abs(v || 0); }).concat(lines.map(function (l) { return Math.abs(l.value || 0); }), [o.max || 0, 1]));
    this.host.toggleAttribute('data-values', showV);
    // Labels are drawn at 13px and textW measures 12px. A label too long for its column (at most 45% of the width)
    // is shortened with an ellipsis, and there is always a 16px gap before the bar. The full name stays in a <title>.
    var wide = function (s) { return textW(s) * 13 / 12; }, gap = 16;
    var labW = Math.min(sz.w * 0.45, Math.max.apply(null, d.labels.map(function (l) { return wide(fmtLabel(l)); }).concat([20])) + gap);
    var fit = function (s) {
      if (wide(s) <= labW - gap) return s;
      while (s.length > 1 && wide(s + '\u2026') > labW - gap) s = s.slice(0, -1);
      return s.replace(/\s+$/, '') + '\u2026';
    };
    // Values are drawn at 13px (600 weight when up front); textW measures 12px, so scale it up, or wide amounts clip.
    var valW = Math.max.apply(null, vals.map(function (v) { return textW(fmt(v, o.format)) * (showV ? 1.17 : 1.09); }).concat([20])) + (showV ? 14 : 10);
    var bh = clamp(bs - 12, 8, 22), pw = Math.max(20, sz.w - labW - valW);
    var defs = '';
    var prev = from && from.vals && from.vals[0] && from.vals[0].length === n ? from.vals[0] : null;
    this.last = { lo: 0, hi: max, vis: [1], vals: [vals.slice()] };
    var svg = '';
    for (var i = 0; i < n; i++) {
      var v = vals[i] || 0; if (prev && t != null) v = lerp(prev[i] || 0, v, t);
      var y = top + i * bs, w = pw * Math.abs(v) / max * this.p, mk = marks[i];
      var c = color((o.colors || [])[i] || s.color, o.colors ? i : 0, !o.colors && !o.multicolor);
      if (o.multicolor) c = color(null, i, false);
      if (mk && mk.tone) c = color(mk.tone);
      var fill = '';
      if (mk && mk.partial) { var hid = this.id + 'h' + i; defs += hatch(hid, c); fill = ' style="fill:url(#' + hid + ')"'; }
      svg += '<g class="calm-chart__hrow" data-i="' + (i + at) + '" style="--c:' + c + '">' +
        '<text class="calm-chart__hlabel" x="' + (showV ? r1(labW - 12) + '" text-anchor="end' : '0') + '" y="' + r1(y + bs / 2 - 2) + '" dy="0.32em">' + (function (full) { var short = fit(full); return short === full ? esc(full) : '<title>' + esc(full) + '</title>' + esc(short); })(fmtLabel(d.labels[i])) + '</text>' +
        '<rect class="calm-chart__track" x="' + labW + '" y="' + r1(y + (bs - bh) / 2 - 2) + '" width="' + r1(pw) + '" height="' + bh + '" rx="' + (bh / 2) + '"/>' +
        '<path class="calm-chart__bar"' + (mk ? ' data-mark' : '') + fill + ' d="' + bar(labW, y + (bs - bh) / 2 - 2, Math.max(w, 0.1), bh, bh / 2, 'right') + '"/>' +
        // up front, both columns hug the bars: labels end where the bar starts, values start where it ends
        '<text class="calm-chart__hval" x="' + r1(labW + pw + (showV ? 12 : 8)) + '" y="' + r1(y + bs / 2 - 2) + '" dy="0.32em">' + esc(fmt(vals[i], o.format)) + '</text></g>';
    }
    // Reference lines cross every row; a label sits above the first row.
    lines.forEach(function (l) {
      var x = r1(labW + pw * Math.abs(l.value || 0) / max), c2 = color(l.tone || 'muted');
      svg += '<g class="calm-chart__ref" data-v style="--c:' + c2 + '"><line x1="' + x + '" x2="' + x + '" y1="' + (top - 4) + '" y2="' + (top + n * bs - 4) + '"/>' +
        (l.label ? '<text x="' + r1(clamp(x, labW + 24, labW + pw - 24)) + '" y="' + (top - 9) + '" text-anchor="middle">' + esc(l.label) + '</text>' : '') + '</g>';
    });
    if (cut) svg += '<text class="calm-chart__cut" x="' + (showV ? r1(labW - 12) + '" text-anchor="end' : '0') + '" y="' + (top + n * bs + 11) + '">+' + cut + ' more</text>';
    this.geo = { hbar: true, bs: bs, n: n, top: top, at: at };
    return { svg: (defs ? '<defs>' + defs + '</defs>' : '') + svg, h: top + n * bs + 4 + (cut ? 16 : 0) };
  };

  // Donut and pie.
  Chart.prototype.round = function (sz, from, t) {
    var self = this, o = this.o, d = this.data, vals = this.vals0(), n = vals.length;
    var vis = vals.map(function (_, i) { return self.hidden[i] ? 0 : 1; });
    var V = vals.map(function (v, i) { return Math.max(0, v || 0); });
    if (from && from.vis && t != null) vis = vis.map(function (v, i) { return lerp(from.vis[i] != null ? from.vis[i] : v, v, t); });
    this.last = { vis: vals.map(function (_, i) { return self.hidden[i] ? 0 : 1; }), vals: [V.slice()] };
    var shown = V.map(function (v, i) { return v * vis[i]; }), total = shown.reduce(function (a, b) { return a + b; }, 0) || 1;
    var size = Math.min(sz.w, sz.h), cx = sz.w / 2, cy = size / 2, ro = size / 2 - 6, ri = this.type === 'pie' ? 0 : ro * (o.thickness ? 1 - o.thickness : 0.64);
    var a = 0, sweep = Math.PI * 2 * this.p, svg = '<g class="calm-chart__slices">';
    this.geo = { round: true, cx: cx, cy: cy, ro: ro, ri: ri, angles: [] };
    shown.forEach(function (v, i) {
      var a1 = a + v / total * sweep;
      self.geo.angles.push([a, a1]);
      if (a1 - a > 0.0005) svg += '<path class="calm-chart__slice" data-i="' + i + '" style="--c:' + color((o.colors || [])[i], i, false) + '" d="' + slice(cx, cy, ro, ri, a, a1) + '"/>';
      a = a1;
    });
    svg += '</g>';
    if (ri > 0 && o.center !== false && !(sz.fill && ri < 40)) {
      var tv = this.last.vals[0].reduce(function (s, v, i) { return s + (self.hidden[i] ? 0 : v); }, 0);
      svg += '<g class="calm-chart__center"><text class="calm-chart__center-val" x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle">' + esc(o.centerValue != null ? o.centerValue : fmt(tv, o.format, tv >= 100000)) + '</text>' +
        '<text class="calm-chart__center-label" x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle">' + esc(o.centerLabel || 'Total') + '</text></g>';
    }
    return { svg: svg, h: size };
  };

  // Gauge: a semicircle with optional tone bands (e.g. budget used).
  Chart.prototype.gauge = function (sz, from, t) {
    var o = this.o, min = o.min || 0, max = o.max != null ? o.max : 100, v = o.value != null ? o.value : (this.vals0()[0] || 0);
    var pv = from && from.value != null && t != null ? lerp(from.value, v, t) : v;
    this.last = { value: v };
    var w = sz.w, r = Math.min(w / 2 - 12, sz.h - 44, sz.fill ? 220 : 150), cx = w / 2, th = Math.max(10, r * 0.15), cy = r + th / 2 + 4;
    var frac = clamp((pv - min) / ((max - min) || 1), 0, 1) * this.p;
    var tone = o.tone || 'accent';
    (o.bands || []).some(function (b) { if (b.to == null || v <= b.to) { tone = b.tone; return true; } return false; });
    var a0 = -Math.PI / 2, a1 = a0 + Math.PI * frac;
    var svg = '<path class="calm-chart__track-arc" style="stroke-width:' + th + '" d="' + arcPath(cx, cy, r, a0, Math.PI / 2) + '"/>';
    if (frac > 0.002) svg += '<path class="calm-chart__gauge" style="--c:' + color(tone) + ';stroke-width:' + th + '" d="' + arcPath(cx, cy, r, a0, a1) + '"/>';
    svg += '<text class="calm-chart__center-val" x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle">' + esc(o.centerValue != null ? o.centerValue : fmt(v, o.format)) + '</text>';
    svg += '<text class="calm-chart__center-label" x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle">' + esc(o.centerLabel || '') + '</text>';
    svg += '<text class="calm-chart__axis-end" x="' + (cx - r) + '" y="' + r1(cy + th / 2 + 16) + '" text-anchor="middle">' + esc(fmt(min, o.format, true)) + '</text><text class="calm-chart__axis-end" x="' + (cx + r) + '" y="' + r1(cy + th / 2 + 16) + '" text-anchor="middle">' + esc(fmt(max, o.format, true)) + '</text>';
    this.geo = null;
    return { svg: svg, h: r1(cy + th / 2 + 22) };
  };
  function arcPath(cx, cy, r, a0, a1) { var p = arc(cx, cy, r, a0, a1); return 'M' + r1(p.x0) + ',' + r1(p.y0) + 'A' + r + ',' + r + ' 0 ' + p.large + ' 1 ' + r1(p.x1) + ',' + r1(p.y1); }

  // Heatmap calendar: one cell per day, Monday-first weeks (spend per day, sleep, energy use).
  Chart.prototype.heatmap = function (sz) {
    var o = this.o, d = this.data, vals = this.vals0(), days = d.labels.map(asDate);
    if (!days.length || !days[0]) return { svg: '', h: 0 };
    // Phones: the latest weeks only, in cells big enough to see and touch, and a line that says what the colours show.
    var narrow = this.showValues(sz.w), start = 0;
    if (narrow) {
      var fitW = Math.max(4, Math.floor((sz.w - 30) / 23)), lead = (days[0].getDay() + 6) % 7, allW = Math.ceil((vals.length + lead) / 7);
      if (allW > fitW) start = (allW - fitW) * 7 - lead;
      days = days.slice(start); vals = vals.slice(start);
    }
    this.host.toggleAttribute('data-values', narrow);
    this.summarise(narrow && !sz.fill, start);
    var first = days[0], off = (first.getDay() + 6) % 7, cells = vals.length + off, weeks = Math.ceil(cells / 7);
    var left = 30, top = 18, gap = o.gap != null ? o.gap : 3;
    var cs = clamp(Math.floor((sz.w - left - gap * weeks) / weeks), 6, o.cell || (sz.fill ? 30 : narrow ? 24 : 18)), key = true;
    if (sz.fill) { var tall = function (k) { return Math.floor((sz.h - top - gap * 7 - (k ? 22 : 0)) / 7); }; if (tall(true) < 9) { key = false; gap = 2; } cs = Math.max(5, Math.min(cs, tall(key))); }
    var max = o.max || Math.max.apply(null, vals.map(function (v) { return v || 0; }).concat([1])), steps = 5;
    var svg = '<g class="calm-chart__axis">' + ['Mon', '', 'Wed', '', 'Fri', '', ''].map(function (l, i) { return l ? '<text x="0" y="' + r1(top + i * (cs + gap) + cs / 2) + '" dy="0.32em">' + l + '</text>' : ''; }).join('');
    var lastM = -1, lastX = null;
    for (var w = 0; w < weeks; w++) {
      var dt = new Date(first); dt.setDate(first.getDate() + w * 7 - off);
      if (dt.getMonth() !== lastM && w < weeks - 1 && (w === 0 ? dt.getDate() <= 7 || weeks < 3 : true) && (lastX == null || w - lastX >= 3)) { lastM = dt.getMonth(); lastX = w; svg += '<text x="' + (left + w * (cs + gap)) + '" y="10">' + MON[dt.getMonth()] + '</text>'; }
    }
    svg += '</g><g class="calm-chart__cells" style="--c:' + color(o.color || 'accent') + '">';
    vals.forEach(function (v, i) {
      var k = i + off, x = left + Math.floor(k / 7) * (cs + gap), y = top + (k % 7) * (cs + gap);
      var lvl = v == null ? -1 : v <= 0 ? 0 : Math.min(steps - 1, Math.ceil(v / max * (steps - 1)));
      svg += '<rect class="calm-chart__cell" data-i="' + (i + start) + '" data-l="' + lvl + '" x="' + x + '" y="' + y + '" width="' + cs + '" height="' + cs + '" rx="' + Math.min(4, cs / 4) + '"/>';
    });
    svg += '</g>';
    var ly = top + 7 * (cs + gap) + 8, lx = left;
    if (key) { svg += '<g class="calm-chart__axis"><text x="' + lx + '" y="' + (ly + 9) + '">Less</text></g><g class="calm-chart__cells" style="--c:' + color(o.color || 'accent') + '">';
    for (var s = 0; s < steps; s++) svg += '<rect class="calm-chart__cell" data-l="' + s + '" x="' + (lx + 34 + s * 14) + '" y="' + ly + '" width="11" height="11" rx="3"/>';
    svg += '</g><g class="calm-chart__axis"><text x="' + (lx + 34 + steps * 14 + 4) + '" y="' + (ly + 9) + '">More</text></g>'; }
    this.geo = { heat: true, cs: cs, gap: gap, left: left, top: top, off: off - start, start: start };
    this.plot.style.opacity = String(this.p < 1 ? 0.2 + this.p * 0.8 : 1);
    return { svg: svg, h: key ? ly + 16 : top + 7 * (cs + gap) };
  };

  // Scatter: numeric x and y (e.g. amount vs day of month).
  Chart.prototype.scatter = function (sz) {
    var self = this, o = this.o, d = this.data, all = [];
    d.series.forEach(function (s, k) { if (!self.hidden[k]) (s.points || []).forEach(function (p) { all.push(p); }); });
    var xs = nice(Math.min.apply(null, all.map(function (p) { return p.x; }).concat(o.xMin != null ? [o.xMin] : [])), Math.max.apply(null, all.map(function (p) { return p.x; })), 5);
    var ys = nice(Math.min.apply(null, all.map(function (p) { return p.y; }).concat(o.zero === false ? [] : [0])), Math.max.apply(null, all.map(function (p) { return p.y; })), 4);
    var fy = function (v) { return fmt(v, o.format, true); }, fx = function (v) { return fmt(v, o.xFormatNumber || 'number', true); };
    var left = Math.ceil(Math.max.apply(null, ys.ticks.map(function (v) { return textW(fy(v)); }))) + 10, top = 10, right = 12, bottom = 26;
    var pw = sz.w - left - right, ph = sz.h - top - bottom;
    var X = function (v) { return left + (v - xs.lo) / ((xs.hi - xs.lo) || 1) * pw; }, Y = function (v) { return top + ph - (v - ys.lo) / ((ys.hi - ys.lo) || 1) * ph; };
    var svg = '<g class="calm-chart__grid">' + ys.ticks.map(function (v) { return '<line x1="' + left + '" x2="' + (left + pw) + '" y1="' + r1(Y(v)) + '" y2="' + r1(Y(v)) + '"/>'; }).join('') + '</g>';
    svg += '<g class="calm-chart__axis">' + ys.ticks.map(function (v) { return '<text x="' + (left - 8) + '" y="' + r1(Y(v)) + '" dy="0.32em" text-anchor="end">' + esc(fy(v)) + '</text>'; }).join('') +
      xs.ticks.map(function (v) { return '<text x="' + r1(X(v)) + '" y="' + (top + ph + 18) + '" text-anchor="middle">' + esc(fx(v)) + '</text>'; }).join('') + '</g>';
    var pts = [];
    d.series.forEach(function (s, k) {
      if (self.hidden[k]) return;
      svg += '<g class="calm-chart__series" style="--c:' + color(s.color, k, d.series.length === 1) + '">';
      (s.points || []).forEach(function (p, j) {
        var x = X(p.x), y = Y(p.y), r = (p.r || o.radius || 4.5) * self.p;
        pts.push({ x: x, y: y, s: k, j: j, p: p });
        svg += '<circle class="calm-chart__pt" data-filled cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '"/>';
      });
      svg += '</g>';
    });
    this.last = null;
    this.geo = { scatter: true, pts: pts };
    return { svg: svg, h: sz.h };
  };

  // ---------- interaction ----------
  Chart.prototype.bind = function () {
    var self = this, plot = this.plot, pinned = false;
    function local(e) { var r = plot.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function pick(pt) {
      var g = self.geo; if (!g) return -1;
      if (g.round) {
        var dx = pt.x - g.cx, dy = pt.y - g.cy, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > g.ro + 4 || dist < g.ri - 4) return -1;
        var a = Math.atan2(dx, -dy); if (a < 0) a += Math.PI * 2;
        for (var i = 0; i < g.angles.length; i++) if (a >= g.angles[i][0] && a < g.angles[i][1]) return i;
        return -1;
      }
      if (g.hbar) { var i2 = Math.floor((pt.y - g.top) / g.bs); return i2 >= 0 && i2 < g.n ? i2 + g.at : -1; }
      if (g.heat) { var c = Math.floor((pt.x - g.left) / (g.cs + g.gap)), r = Math.floor((pt.y - g.top) / (g.cs + g.gap)); if (c < 0 || r < 0 || r > 6) return -1; var k = c * 7 + r - g.off; return k >= g.start && k < self.vals0().length ? k : -1; }
      if (g.scatter) { var best = -1, bd = 24 * 24; g.pts.forEach(function (p, i) { var dd = (p.x - pt.x) * (p.x - pt.x) + (p.y - pt.y) * (p.y - pt.y); if (dd < bd) { bd = dd; best = i; } }); return best; }
      if (pt.x < g.left - 6 || pt.x > g.left + g.pw + 6) return -1;
      if (g.band) return clamp(Math.floor((pt.x - g.left) / g.band), 0, g.n - 1);
      return clamp(Math.round((pt.x - g.left) / (g.pw / Math.max(1, g.n - 1))), 0, g.n - 1);
    }
    plot.addEventListener('pointermove', function (e) { if (pinned && e.pointerType !== 'mouse' && !e.buttons) return; self.hover(pick(local(e))); });
    plot.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { pinned = true; self.hover(pick(local(e))); } });
    plot.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') self.hover(-1); });
    plot.addEventListener('click', function (e) {
      var i = pick(local(e)); if (i < 0) return;
      self.host.dispatchEvent(new CustomEvent('calm:select', { bubbles: true, detail: self.detail(i) }));
    });
    doc.addEventListener('pointerdown', function (e) { if (pinned && !plot.contains(e.target)) { pinned = false; self.hover(-1); } });
    plot.addEventListener('keydown', function (e) {
      var n = self.geo && self.geo.scatter ? self.geo.pts.length : self.data.labels.length || self.vals0().length; if (!n) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); self.hover(self.active < 0 ? 0 : Math.min(n - 1, self.active + 1)); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); self.hover(self.active < 0 ? n - 1 : Math.max(0, self.active - 1)); }
      else if (e.key === 'Home') { e.preventDefault(); self.hover(0); } else if (e.key === 'End') { e.preventDefault(); self.hover(n - 1); }
      else if (e.key === 'Escape') self.hover(-1);
      if (/^(Arrow|Home|End)/.test(e.key)) self.announce();
      else if ((e.key === 'Enter' || e.key === ' ') && self.active >= 0) { e.preventDefault(); self.host.dispatchEvent(new CustomEvent('calm:select', { bubbles: true, detail: self.detail(self.active) })); }
    });
    plot.addEventListener('blur', function () { self.hover(-1); });
  };

  // Bar charts: one entry per bar for screen readers ("14–20 Dec, $1,240, over average"), hidden on screen.
  // Amounts in it are text, so privacy masks them. Moving with the arrow keys reads the bar you land on.
  Chart.prototype.describe = function (i) {
    var self = this, o = this.o, d = this.data, parts = [fmtLabel(d.labels[i], 'long')], sum = 0, many = d.series.length > 1;
    d.series.forEach(function (s, k) {
      if (self.hidden[k]) return; var v = s.values[i]; if (v != null) sum += v;
      parts.push(many ? s.name + ' ' + fmt(v, s.format || o.format) : fmt(v, s.format || o.format));
    });
    if (o.stacked && many) parts.push('total ' + fmt(sum, o.format));
    d.series.forEach(function (s, k) { var nt = !self.hidden[k] && markNote((s.marks || [])[i]); if (nt) parts.push(many ? s.name + ' ' + nt : nt); });
    return parts.join(', ');
  };
  Chart.prototype.speakable = function () {
    var self = this, plot = this.plot, list = plot.querySelector(':scope > .calm-chart__sr'), live = plot.querySelector(':scope > .calm-chart__live');
    this.headline();
    if (['bar', 'line', 'area', 'heatmap'].indexOf(this.type) < 0) { if (list) list.remove(); if (live) live.remove(); this.svg.removeAttribute('aria-hidden'); return; }
    if (!list) { list = doc.createElement('ul'); list.className = 'calm-chart__sr calm-visually-hidden'; plot.appendChild(list); }
    if (!live) { live = doc.createElement('div'); live.className = 'calm-chart__live calm-visually-hidden'; live.setAttribute('aria-live', 'polite'); plot.appendChild(live); }
    plot.setAttribute('role', 'group'); this.svg.setAttribute('aria-hidden', 'true');
    // Bars: one entry each. Lines: one per series, with its latest value and range.
    var entries = this.type === 'heatmap' ? [] : this.type === 'bar' ? this.data.labels.map(function (_, i) { return self.describe(i); }) : this.data.series.map(function (s, k) {
      if (self.hidden[k]) return ''; var i = self.latest(k); if (i < 0) return '';
      var f = s.format || self.o.format, vs = s.values.filter(function (v) { return v != null; }), ff = s.forecastFrom, out = s.name + ', ';
      if (ff != null && ff < i && s.values[ff] != null) out += fmt(s.values[ff], f) + ' on ' + fmtLabel(self.data.labels[ff], 'long') + ', forecast ';
      return out + fmt(s.values[i], f) + (ff != null && ff < i ? ' by ' : ' at ') + fmtLabel(self.data.labels[i], 'long') + ', highest ' + fmt(Math.max.apply(null, vs), f) + ', lowest ' + fmt(Math.min.apply(null, vs), f);
    });
    list.innerHTML = entries.filter(Boolean).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  };
  // Heatmap: "Last 12 weeks · most on Saturdays, $84 on average · highest $150 on 12 Dec". options.summary: true, false or your words.
  Chart.prototype.summarise = function (auto, start) {
    var o = this.o, el = this.host.querySelector(':scope > .calm-chart__summary'), want = o.summary != null ? o.summary : auto, text = '';
    if (typeof want === 'string') text = want;
    else if (want) {
      var vals = this.vals0(), labels = this.data.labels, by = [0, 0, 0, 0, 0, 0, 0], cnt = by.slice(), hi = -1;
      for (var i = start; i < vals.length; i++) { var dt = asDate(labels[i]); if (vals[i] == null || !dt) continue; by[dt.getDay()] += vals[i]; cnt[dt.getDay()]++; if (hi < 0 || vals[i] > vals[hi]) hi = i; }
      var avg = by.map(function (v, k) { return cnt[k] ? v / cnt[k] : -Infinity; }), top = avg.indexOf(Math.max.apply(null, avg));
      if (hi >= 0) text = (start ? 'Last ' + Math.ceil((vals.length - start) / 7) + ' weeks · ' : '') + 'most on ' + WDS[top] + ', ' + fmt(o.format === 'currency' ? Math.round(avg[top]) : avg[top], o.format) + ' on average · highest ' + fmt(vals[hi], o.format) + ' on ' + fmtLabel(labels[hi]);
      text = text.charAt(0).toUpperCase() + text.slice(1);
    }
    if (!text) { if (el) el.remove(); return; }
    if (!el) { el = doc.createElement('p'); el.className = 'calm-chart__summary'; this.host.appendChild(el); }
    if (el.__t !== text) { el.__t = text; el.textContent = text; }
  };
  // Index of a series' last value.
  Chart.prototype.latest = function (k) { var v = (this.data.series[k] || { values: [] }).values, i = v.length - 1; while (i >= 0 && v[i] == null) i--; return i; };
  // options.headline: the number that matters, big, above the chart. true uses the latest value of the first series
  // (or where its forecast starts, with the forecast beside it); { value, note } says it in your words.
  Chart.prototype.headline = function () {
    var h = this.o.headline, el = this.host.querySelector(':scope > .calm-chart__headline'), s = this.data.series[0], i = this.latest(0);
    if (!h || h === true && (!s || i < 0)) { if (el) el.remove(); return; }
    var f = s && s.format || this.o.format, labels = this.data.labels, value = h.value, note = h.note || '';
    if (h === true) {
      var ff = s.forecastFrom, fc = ff != null && ff < i && s.values[ff] != null, at = fc ? ff : i;
      value = fmt(s.values[at], f); note = fmtLabel(labels[at]) + (fc ? ' · ' + fmt(s.values[i], f) + ' forecast by ' + fmtLabel(labels[i]) : '');
    }
    if (!el) { el = doc.createElement('div'); el.className = 'calm-chart__headline'; el.innerHTML = '<b></b><span></span>'; this.host.insertBefore(el, this.host.firstChild); }
    el.firstChild.textContent = value; el.lastChild.textContent = note;
  };
  Chart.prototype.announce = function () {
    var live = this.plot.querySelector(':scope > .calm-chart__live');
    if (live && this.active >= 0) live.textContent = this.describe(this.active);
  };

  Chart.prototype.detail = function (i) {
    var d = this.data, g = this.geo || {};
    if (g.scatter) { var p = g.pts[i]; return { index: p.j, series: d.series[p.s].name, point: p.p }; }
    return { index: i, label: d.labels[i], values: d.series.map(function (s) { return { name: s.name, value: s.values[i] }; }) };
  };

  Chart.prototype.hover = function (i, redraw) {
    var self = this, o = this.o, d = this.data, g = this.geo, tip = this.tip, over = '';
    if (this.type === 'sparkline' || this.type === 'gauge' || !g) i = -1;
    if (g && g.heat && i >= 0 && i < g.start) i = g.start;
    if (i === this.active && !redraw) return;
    this.active = i;
    [].forEach.call(this.svg.querySelectorAll('[data-active]'), function (el) { el.removeAttribute('data-active'); });
    this.host.toggleAttribute('data-hovering', i >= 0);
    var und = this.svg.querySelector('.calm-chart__under'); if (und) und.innerHTML = '';
    if (i < 0) { this.over.innerHTML = ''; tip.hidden = true; if (g && g.round && !redraw) this.draw(); return; }
    var rows = [], title = '', ax = 0, ay = 0;
    function row(c, name, val, strong) { return '<div class="calm-chart__tip-row"' + (strong ? ' data-strong' : '') + '><span class="calm-chart__swatch" style="--c:' + c + '"></span><span>' + esc(name) + '</span><span class="calm-chart__tip-val">' + esc(val) + '</span></div>'; }
    if (g.round) {
      var v = this.vals0()[i], tot = this.vals0().reduce(function (s, x, k) { return s + (self.hidden[k] ? 0 : (x || 0)); }, 0);
      title = fmtLabel(d.labels[i]);
      rows.push(row(color((o.colors || [])[i], i, false), fmt(v, o.format), tot ? Math.round(v / tot * 100) + '%' : ''));
      [].forEach.call(this.svg.querySelectorAll('.calm-chart__slice[data-i="' + i + '"]'), function (el) { el.setAttribute('data-active', ''); });
      var mid = (g.angles[i][0] + g.angles[i][1]) / 2; ax = g.cx + Math.sin(mid) * (g.ro + 6); ay = g.cy - Math.cos(mid) * (g.ro + 6);
      if (g.ri > 0 && o.center !== false) {
        var cv = this.svg.querySelector('.calm-chart__center-val'), cl = this.svg.querySelector('.calm-chart__center-label');
        if (cv) { cv.textContent = fmt(v, o.format, v >= 100000); cl.textContent = fmtLabel(d.labels[i]); }
        tip.hidden = true; return;
      }
    } else if (g.hbar) {
      title = fmtLabel(d.labels[i]); rows.push(row(color(d.series[0].color, 0, true), d.series[0].name || 'Value', fmt(d.series[0].values[i], o.format)));
      if (markNote((d.series[0].marks || [])[i])) rows.push('<div class="calm-chart__tip-note">' + esc(markNote(d.series[0].marks[i])) + '</div>');
      var hr = this.svg.querySelector('.calm-chart__hrow[data-i="' + i + '"]'); if (hr) hr.setAttribute('data-active', '');
      ax = this.plot.clientWidth / 2; ay = g.top + (i - g.at) * g.bs;
    } else if (g.heat) {
      title = fmtLabel(d.labels[i], 'long'); rows.push(row(color(o.color || 'accent'), o.valueLabel || 'Value', fmt(this.vals0()[i], o.format)));
      var cell = this.svg.querySelector('.calm-chart__cell[data-i="' + i + '"]'); if (cell) cell.setAttribute('data-active', '');
      var k = i + g.off; ax = g.left + Math.floor(k / 7) * (g.cs + g.gap) + g.cs / 2; ay = g.top + (k % 7) * (g.cs + g.gap);
    } else if (g.scatter) {
      var p = g.pts[i], s = d.series[p.s];
      title = p.p.label || s.name; rows.push(row(color(s.color, p.s, d.series.length === 1), o.xLabel || 'x', fmt(p.p.x, o.xFormatNumber || 'number')), row(color(s.color, p.s, d.series.length === 1), o.yLabel || 'y', fmt(p.p.y, o.format)));
      over += '<circle class="calm-chart__hdot" style="--c:' + color(s.color, p.s, d.series.length === 1) + '" cx="' + r1(p.x) + '" cy="' + r1(p.y) + '" r="7"/>';
      ax = p.x; ay = p.y;
    } else {
      var X = g.X(i), sum = 0, isBarChart = !!g.band;
      title = o.xFormat ? o.xFormat(d.labels[i]) : fmtLabel(d.labels[i], 'long');
      var under = this.svg.querySelector('.calm-chart__under');
      if (isBarChart && under) under.innerHTML = '<rect class="calm-chart__hband" x="' + r1(g.left + g.band * i) + '" y="' + g.top + '" width="' + r1(g.band) + '" height="' + r1(g.ph) + '" rx="6"/>';
      else over += '<line class="calm-chart__cross" x1="' + r1(X) + '" x2="' + r1(X) + '" y1="' + g.top + '" y2="' + (g.top + g.ph) + '"/>';
      var cum = 0, minY = Infinity;
      d.series.forEach(function (s, k) {
        if (self.hidden[k]) return; var v = s.values[i]; var c = color(s.color, k, d.series.length === 1);
        rows.push(row(c, s.name, fmt(v, s.format || o.format)));
        if (v != null) sum += v;
        if ((s.type || self.type) !== 'bar' && v != null) {
          var yv = o.stacked && self.type === 'area' ? (cum += v) : v, y = g.Y(yv);
          minY = Math.min(minY, y);
          over += '<circle class="calm-chart__hdot" style="--c:' + c + '" cx="' + r1(X) + '" cy="' + r1(y) + '" r="4.5"/>';
        } else if (v != null) minY = Math.min(minY, g.Y(Math.max(0, v)));
      });
      [].forEach.call(this.svg.querySelectorAll('.calm-chart__bar[data-i="' + i + '"]'), function (el) { el.setAttribute('data-active', ''); });
      if (o.stacked && rows.length > 1) rows.push(row('transparent', 'Total', fmt(sum, o.format), true));
      d.series.forEach(function (s, k) { var nt = !self.hidden[k] && markNote((s.marks || [])[i]); if (nt) rows.push('<div class="calm-chart__tip-note">' + esc(d.series.length > 1 ? s.name + ': ' + nt : nt) + '</div>'); });
      ax = X; ay = isFinite(minY) ? minY : g.top;
    }
    this.over.innerHTML = over;
    tip.innerHTML = '<div class="calm-chart__tip-title">' + esc(title) + '</div>' + rows.join('');
    tip.hidden = false;
    // place: beside the crosshair, flip near the right edge, keep inside the plot
    var pw = this.plot.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight, gapX = 14;
    var left = ax + gapX; if (left + tw > pw - 2) left = ax - gapX - tw; left = clamp(left, 2, Math.max(2, pw - tw - 2));
    var top = clamp(ay - th - 10, 0, Math.max(0, this.plot.clientHeight - th));
    if (g.round || g.heat || g.hbar || g.scatter) { left = clamp(ax - tw / 2, 2, Math.max(2, pw - tw - 2)); top = ay - th - 10; if (top < 0) top = ay + (g.heat ? g.cs : 24) + 8; }
    else if (!g.band) top = clamp(g.top, 0, this.plot.clientHeight - th);
    tip.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
  };

  // ---------- public API + declarative init ----------
  function chart(host, cfg) {
    if (typeof host === 'string') host = doc.querySelector(host);
    if (!host) return null;
    if (host._calmChart) { if (cfg) host._calmChart.update(cfg.data, cfg.options); return host._calmChart; }
    host._calmChart = new Chart(host, cfg || {});
    return host._calmChart;
  }
  function readDecl(el) {
    var src = el.querySelector('script[type="application/json"]'), json = {};
    try { json = JSON.parse(src ? src.textContent : el.getAttribute('data-chart') || '{}'); } catch (e) { if (global.console) console.warn('[calm] bad chart JSON', e); }
    var data = json.data || { labels: json.labels, series: json.series, values: json.values, name: json.name };
    var opts = Object.assign({}, json.options || {});
    ['format', 'curve', 'height', 'label'].forEach(function (k) { var v = el.getAttribute('data-' + k); if (v != null) opts[k] = k === 'height' ? +v : v; });
    ['stacked', 'horizontal', 'area', 'points', 'multicolor', 'values'].forEach(function (k) { if (el.hasAttribute('data-' + k)) opts[k] = el.getAttribute('data-' + k) !== 'false'; });
    if (el.hasAttribute('data-legend')) opts.legend = el.getAttribute('data-legend') !== 'false';
    if (el.hasAttribute('data-value')) opts.value = +el.getAttribute('data-value');
    if (el.hasAttribute('data-min')) opts.min = +el.getAttribute('data-min');
    if (el.hasAttribute('data-max')) opts.max = +el.getAttribute('data-max');
    if (el.hasAttribute('data-tone')) opts.tone = el.getAttribute('data-tone');
    return { type: el.getAttribute('data-calm-chart') || 'line', data: data, options: opts };
  }
  function initCharts(root) {
    var list = root.matches && root.matches('[data-calm-chart]') ? [root] : [];
    list = list.concat([].slice.call(root.querySelectorAll ? root.querySelectorAll('[data-calm-chart]') : []));
    list.forEach(function (el) { if (el._calmChart || (Calm.managed && Calm.managed(el))) return; chart(el, readDecl(el)); });
  }

  // ---------- meter: one total split into parts ----------
  // Calm.meter(el, { pieces: [{ name, value, color?, id? }], total?, format?, label?, legend?, rest?, select?, hideShares? })
  // Pieces are drawn side by side, each as wide as its share of total (or of their sum). If total is larger, the rest is
  // empty and the legend names it ("Left"); if the pieces add up to more, the bar is full and the legend says by how much.
  function meterModel(o) {
    var pieces = (o.pieces || []).map(function (p, i) {
      var c = p.color != null ? color(p.color, i) : /^other$/i.test(p.name || '') ? 'var(--calm-chart-7)' : 'var(--calm-chart-' + ((i % 6) + 1) + ')';
      var lim = p.limit != null && isFinite(+p.limit) ? Math.max(0, +p.limit) : null;
      return { id: p.id != null ? String(p.id) : String(p.name), name: String(p.name), value: Math.max(0, +p.value || 0), color: c, index: i, limit: lim };
    });
    var sum = pieces.reduce(function (a, p) { return a + p.value; }, 0);
    var total = o.total != null && +o.total > 0 ? +o.total : sum;
    var whole = Math.max(total, sum) || 1;
    pieces.forEach(function (p) { p.share = p.value / whole; });
    return { pieces: pieces, sum: sum, total: total, rest: Math.max(0, total - sum), over: Math.max(0, sum - total) };
  }
  function Meter(el, o) { this.el = el; this.render(o); }
  Meter.prototype.render = function (o) {
    o = this.o = Object.assign({ format: 'number', legend: true, rest: 'Left', select: false, label: '' }, this.o || {}, o || {});
    var el = this.el, m = meterModel(o), f = function (v) { return fmt(v, o.format); }, self = this;
    // Against its own limit: "$40 left", "$18 over", or "All used".
    var note = function (p) {
      if (p.limit == null) return null;
      var d = p.limit - p.value;
      return d > 0 ? { text: f(d) + ' left', over: false, left: true } : d < 0 ? { text: f(-d) + ' over', over: true } : { text: 'All used', over: false };
    };
    el.classList.add('calm-meter-wrap');
    var bar = el.querySelector(':scope > .calm-meter');
    if (!bar) { bar = doc.createElement('div'); bar.className = 'calm-meter'; bar.setAttribute('role', 'img'); el.insertBefore(bar, el.firstChild); }
    var parts = m.pieces.map(function (p) { var n = note(p); return p.name + ' ' + f(p.value) + (n ? ' (' + n.text + ')' : ''); });
    if (m.rest && o.rest) parts.push(o.rest + ' ' + f(m.rest));
    if (m.over) parts.push('over by ' + f(m.over));
    bar.setAttribute('aria-label', (o.label ? o.label + ': ' : '') + parts.join(', '));
    bar.toggleAttribute('data-over', m.over > 0);
    if (o.hideShares) bar.setAttribute('data-private', 'shares'); else if (bar.getAttribute('data-private') === 'shares') bar.removeAttribute('data-private');
    // Same pieces as before: change widths in place (they slide); otherwise draw afresh (they grow in from the left).
    var shown = m.pieces.filter(function (p) { return p.value > 0; });
    var old = [].slice.call(bar.children), same = old.length === shown.length && old.every(function (n, i) { return n.getAttribute('data-key') === shown[i].id; });
    if (!same) bar.innerHTML = '';
    shown.forEach(function (p, i) {
      var n = same ? old[i] : doc.createElement('span');
      n.className = 'calm-meter__piece';
      n.style.setProperty('--_v', String(p.share)); n.style.setProperty('--_c', p.color); n.style.setProperty('--_i', String(i));
      n.setAttribute('data-key', p.id); n.setAttribute('data-id', p.id); n.setAttribute('data-name', p.name); n.setAttribute('data-value', String(p.value)); n.setAttribute('data-index', String(p.index));
      n.toggleAttribute('data-over', p.limit != null && p.value > p.limit);
      if (!o.select) n.removeAttribute('data-id');
      if (!same) bar.appendChild(n);
    });
    var leg = el.querySelector(':scope > .calm-meter__legend');
    if (!o.legend) { if (leg) leg.remove(); return this; }
    if (!leg) { leg = doc.createElement('ul'); leg.className = 'calm-meter__legend'; el.appendChild(leg); }
    leg.innerHTML = '';
    var row = function (attrs, name, value, c, piece, sub) {
      var li = doc.createElement('li'); Object.keys(attrs).forEach(function (k) { li.setAttribute(k, attrs[k]); });
      var box = li;
      if (piece && o.select) {
        box = doc.createElement('button'); box.type = 'button'; box.className = 'calm-meter__item';
        box.setAttribute('data-id', piece.id); box.setAttribute('data-name', piece.name); box.setAttribute('data-value', String(piece.value)); box.setAttribute('data-index', String(piece.index));
        li.appendChild(box);
      }
      var dot = doc.createElement('span'); dot.className = 'calm-meter__dot'; dot.setAttribute('aria-hidden', 'true'); if (c) dot.style.setProperty('--_c', c);
      var nm = doc.createElement('span'); nm.className = 'calm-meter__name'; nm.textContent = name;
      var v = doc.createElement('b'); v.className = 'calm-num'; v.textContent = value;
      box.append(dot, nm, v);
      if (sub) {
        var sn = doc.createElement('span'); sn.className = 'calm-meter__note'; sn.textContent = sub.text;
        if (sub.over) sn.setAttribute('data-over', ''); else if (sub.left) sn.setAttribute('data-left', '');
        box.appendChild(sn); li.setAttribute('data-has-note', '');
      }
      leg.appendChild(li);
    };
    m.pieces.forEach(function (p) { row({ 'data-index': String(p.index) }, p.name, f(p.value), p.color, p, note(p)); });
    if (m.rest && o.rest) row({ 'data-rest': '' }, o.rest, f(m.rest));
    if (m.over) row({ 'data-over': '' }, 'Over by', f(m.over));
    if (Calm.init) Calm.init(el); // privacy masks the new text and label
    return this;
  };
  Meter.prototype.update = function (o) { return this.render(o); };
  Meter.prototype.destroy = function () { this.el.innerHTML = ''; this.el.classList.remove('calm-meter-wrap'); delete this.el._calmMeter; };
  function meter(el, o) {
    el = typeof el === 'string' ? doc.querySelector(el) : el; if (!el) return null;
    if (el._calmMeter) return el._calmMeter.update(o);
    el._calmMeter = new Meter(el, o); return el._calmMeter;
  }
  if (doc) {
    // A piece or legend row with data-id fires calm:select { id, name, value, index }, from Calm.meter or hand-written markup.
    doc.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.calm-meter__piece[data-id], .calm-meter__item[data-id]'); if (!t) return;
      t.dispatchEvent(new CustomEvent('calm:select', { bubbles: true, detail: {
        id: t.getAttribute('data-id'), name: t.getAttribute('data-name') || t.textContent.trim(),
        value: t.hasAttribute('data-value') ? +t.getAttribute('data-value') : null, index: t.hasAttribute('data-index') ? +t.getAttribute('data-index') : null } }));
    });
    // Pointing at a legend row brings its piece forward.
    var hover = function (e, on) {
      var it = e.target.closest && e.target.closest('.calm-meter__legend [data-index]'); if (!it) return;
      var wrap = it.closest('.calm-meter-wrap'); if (!wrap) return;
      var i = it.getAttribute('data-index');
      [].forEach.call(wrap.querySelectorAll('.calm-meter__piece'), function (p) { p.toggleAttribute('data-on', on && p.getAttribute('data-index') === i); });
      wrap.toggleAttribute('data-focus', on && !!wrap.querySelector('.calm-meter__piece[data-on]'));
    };
    doc.addEventListener('pointerover', function (e) { hover(e, true); });
    doc.addEventListener('pointerout', function (e) { hover(e, false); });
    doc.addEventListener('focusin', function (e) { hover(e, true); });
    doc.addEventListener('focusout', function (e) { hover(e, false); });
  }
  Calm.meter = meter;
  Calm.chart = chart;
  Calm.Chart = Chart;
  Calm.format = fmt;
  Calm.use(initCharts);
})(typeof window !== 'undefined' ? window : this);

/* CALMness voice — "say what you see", built on accessible names.
   Every visible button, link, tab, chip and field is a voice command named by its accessible name, the same
   name screen readers and Apple Voice Control use (WCAG 2.5.3 Label in Name). Nothing to register: if a control
   has a good name, it can be spoken to.

   Calm.voice.run('remove weekends')   → finds and presses the control, or asks "which one?" with numbers
   Calm.voice.commands()               → the current list of speakable controls
   Calm.voice.setEngine(engine)        → plug in speech recognition (local Whisper, etc.)
   Calm.voice.listen() / .stop()       → start/stop the engine; partial words arrive as calm:transcript events
   Calm.voice.announce('Saved')        → polite screen-reader announcement (aria-live)
   data-calm-say="pin|save view"       → extra spoken names for a control; data-calm-voice="off" leaves a control out

   Requests that match no control (questions like "eating out last 3 months") come back as status "none" so the
   app's intent layer can handle them. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;

  var SELECTOR = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="tab"], ' +
    '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], [role="switch"], [role="checkbox"], [role="radio"]';
  var NUM_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, won: 1, to: 2, too: 2, for: 4, ate: 8 };
  var VERBS = /^(please\s+)?(tap|click|press|hit|push|open|go to|goto|show me|show|select|choose|pick|toggle|switch to|turn on|turn off|check|uncheck)\s+/;

  // ---------- accessible name (the parts of the W3C algorithm that matter here) ----------
  function textOf(node) {
    if (node.nodeType === 3) return node.nodeValue;
    if (node.nodeType !== 1) return '';
    if (node.getAttribute('aria-hidden') === 'true' || node.hidden) return '';
    var tag = node.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEMPLATE') return '';
    if (tag === 'svg' || tag === 'SVG') { var t = node.querySelector('title'); return t ? t.textContent : ''; }
    if (tag === 'IMG') return node.getAttribute('alt') || '';
    if (node.getAttribute('aria-label')) return ' ' + node.getAttribute('aria-label') + ' ';
    var s = '';
    for (var c = node.firstChild; c; c = c.nextSibling) s += textOf(c);
    var block = global.getComputedStyle && /^(block|flex|grid|list-item|table)/.test(global.getComputedStyle(node).display);
    return block ? ' ' + s + ' ' : s;
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function nameOf(el) {
    var by = el.getAttribute('aria-labelledby');
    if (by) { var n = clean(by.split(/\s+/).map(function (id) { var r = doc.getElementById(id); return r ? textOf(r) : ''; }).join(' ')); if (n) return n; }
    var al = clean(el.getAttribute('aria-label')); if (al) return al;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
      if (el.labels && el.labels.length) { var l = clean([].map.call(el.labels, textOf).join(' ')); if (l) return l; }
      if (el.type === 'button' || el.type === 'submit') return clean(el.value);
      return clean(el.getAttribute('placeholder') || el.getAttribute('title'));
    }
    var own = clean(textOf(el)); if (own) return own;
    return clean(el.getAttribute('title'));
  }
  // Text a sighted person sees on the control (for the label-in-name check).
  function visibleText(el) {
    var s = '';
    (function walk(n) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) s += c.nodeValue;
        else if (c.nodeType === 1 && c.getAttribute('aria-hidden') !== 'true' && !c.hidden && !/^(SCRIPT|STYLE|SVG|svg)$/.test(c.tagName)) walk(c);
      }
    })(el);
    return clean(s);
  }

  function visible(el) {
    if (el.closest('[inert], [hidden], [aria-hidden="true"]')) return false;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    if (el.checkVisibility) return el.checkVisibility({ checkVisibilityCSS: true });
    return el.getClientRects().length > 0;
  }
  function onScreen(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.right > 0 && r.top < global.innerHeight && r.left < global.innerWidth && r.width > 0; }
  function commands(root) {
    root = root || doc;
    var open = doc.querySelector('dialog[open], [popover]:popover-open, .calm-sheet[open]');
    var scope = root === doc && open ? open : root; // an open dialog or sheet is the whole world
    return [].slice.call(scope.querySelectorAll(SELECTOR))
      .filter(function (el) { return visible(el) && !(Calm.managed && Calm.managed(el)) && !el.closest('[data-calm-voice="off"]'); })
      .map(function (el) { return { el: el, name: nameOf(el), say: (el.getAttribute('data-calm-say') || '').split('|').concat((el.getAttribute('data-calm-also') || '').split(',')).map(clean).filter(Boolean), onScreen: onScreen(el) }; })
      .filter(function (c) { return c.name || c.say.length; });
  }

  // ---------- matching ----------
  function norm(s) { return clean(String(s).toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}\s.$]/gu, ' ')); }
  function lev(a, b) {
    if (a === b) return 0; var m = a.length, n = b.length; if (!m || !n) return m || n;
    var d = [], i, j; for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[m][n];
  }
  function tokSim(a, b) { if (a === b) return 1; if (a.length > 3 && (b.indexOf(a) === 0 || a.indexOf(b) === 0)) return .9; var d = lev(a, b), L = Math.max(a.length, b.length); return L < 4 ? (d === 0 ? 1 : 0) : Math.max(0, 1 - d / L * 1.3); }
  function score(query, name) {
    var q = norm(query), n = norm(name); if (!q || !n) return 0;
    if (q === n) return 1;
    var qt = q.split(' '), nt = n.split(' ');
    // how well each name word is covered by the query, and vice versa (fuzzy, for misheard words)
    var cover = nt.reduce(function (s, w) { return s + Math.max.apply(null, qt.map(function (x) { return tokSim(x, w); })); }, 0) / nt.length;
    var prec = qt.reduce(function (s, w) { return s + Math.max.apply(null, nt.map(function (x) { return tokSim(x, w); })); }, 0) / qt.length;
    var sc = 0.65 * cover + 0.35 * prec;
    var extra = qt.length - nt.length;
    if (n.indexOf(q) === 0 || (q.indexOf(n) === 0 && extra <= 1)) sc = Math.max(sc, .88);
    // a much longer request is a question, not a button press: leave it to the intent layer
    if (extra > 2) sc = Math.min(sc, .58);
    return Math.min(.99, sc);
  }
  function match(text, root) {
    var q = norm(text).replace(VERBS, '');
    return commands(root).map(function (c) {
      var s = Math.max.apply(null, [score(q, c.name)].concat(c.say.map(function (x) { return score(q, x); })));
      return { el: c.el, name: c.name, onScreen: c.onScreen, score: Math.round(s * 100) / 100 };
    }).filter(function (m) { return m.score >= .55; }).sort(function (a, b) { return b.score - a.score || b.onScreen - a.onScreen; });
  }

  // ---------- numbers (for duplicates, or "show numbers") ----------
  var layer, numbered = [];
  function clearNumbers() { numbered = []; if (layer) layer.innerHTML = ''; doc.removeEventListener('scroll', place, true); global.removeEventListener('resize', place); }
  function showNumbers(items) {
    if (!layer) { layer = doc.createElement('div'); layer.className = 'calm-voice-layer'; layer.setAttribute('aria-hidden', 'true'); doc.body.append(layer); }
    numbered = items.slice(0, 99);
    layer.innerHTML = numbered.map(function (m, i) { return '<span class="calm-voice-num">' + (i + 1) + '</span>'; }).join('');
    place();
    doc.addEventListener('scroll', place, true); global.addEventListener('resize', place);
  }
  function place() {
    if (!layer) return;
    [].forEach.call(layer.children, function (b, i) {
      var r = numbered[i] && numbered[i].el.getBoundingClientRect(); if (!r) return;
      b.style.transform = 'translate(' + Math.max(2, Math.round(r.left - 8)) + 'px,' + Math.max(2, Math.round(r.top - 8)) + 'px)';
    });
  }
  function pickNumber(q) {
    var w = norm(q).replace(/^(number|no)\s+/, ''), n = NUM_WORDS[w] || (/^\d+$/.test(w) ? +w : 0);
    return n && numbered[n - 1] ? numbered[n - 1] : null;
  }

  // ---------- doing it ----------
  function activate(m) {
    var el = m.el;
    clearNumbers();
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/^(button|submit|checkbox|radio)$/.test(el.type)) { el.focus(); announce(m.name); return 'focused'; }
    el.focus({ preventScroll: true });
    el.click();
    announce(m.name);
    return 'pressed';
  }
  function emit(detail) { doc.dispatchEvent(new CustomEvent('calm:voice', { detail: detail })); return detail; }

  // Run one spoken (or typed) command. Returns { status, text, matches, target }.
  //   pressed / focused — done.  ask — several matched; numbers are showing, say or run('2').  none — not a control (use your intent layer).
  function run(text, opts) {
    opts = opts || {};
    var q = norm(text);
    if (!q) return emit({ status: 'none', text: text, matches: [] });
    if (/^(show|show me) (the )?numbers$/.test(q)) { var all = commands(opts.root).filter(function (c) { return c.onScreen; }).map(function (c) { return { el: c.el, name: c.name }; }); showNumbers(all); announce(all.length + ' numbers shown. Say a number.'); return emit({ status: 'ask', text: text, matches: all }); }
    if (/^(hide|clear) (the )?numbers$|^cancel$/.test(q)) { clearNumbers(); return emit({ status: 'cancelled', text: text, matches: [] }); }
    if (/^(go )?back$/.test(q)) { clearNumbers(); doc.dispatchEvent(new CustomEvent('calm:back', { cancelable: true })) && global.history.back(); return emit({ status: 'back', text: text, matches: [] }); }
    var pick = numbered.length && pickNumber(q);
    if (pick) return emit({ status: activate(pick), text: text, target: pick, matches: [pick] });

    var ms = match(text, opts.root), bare = q.replace(VERBS, '');
    // what's on screen wins over what isn't: say what you see
    var seen = ms.filter(function (m) { return m.onScreen; }); if (seen.length && seen[0].score >= ms[0].score - .05) ms = seen.concat(ms.filter(function (m) { return !m.onScreen; }));
    var top = ms[0], second = ms[1];
    var exact = top && norm(top.name) === bare && !(second && norm(second.name) === bare && second.onScreen === top.onScreen);
    var clear = top && (exact || (top.score >= (opts.threshold || .75) || !second && top.score >= .65) && (!second || top.score - second.score >= .12 || top.onScreen && !second.onScreen));
    if (clear) return emit({ status: activate(top), text: text, target: top, matches: ms });
    if (top && top.score >= .6) {
      var close = ms.filter(function (m) { return top.score - m.score < .12 && m.onScreen === top.onScreen; });
      showNumbers(close);
      announce(close.length + ' matches for ' + text + '. Say a number.');
      return emit({ status: 'ask', text: text, matches: close });
    }
    clearNumbers();
    return emit({ status: 'none', text: text, matches: ms });
  }

  // ---------- announcements ----------
  var live;
  function announce(msg) {
    if (!live) { live = doc.createElement('div'); live.className = 'calm-sr-only'; live.setAttribute('aria-live', 'polite'); live.setAttribute('role', 'status'); doc.body.append(live); }
    live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30);
  }

  // ---------- speech engine (pluggable; none by default, so nothing listens unless you add one) ----------
  // engine = { start(handlers: { partial(text), final(text), error(err) }), stop() }
  var engine = null, listening = false;
  function setEngine(e) { engine = e; doc.documentElement.toggleAttribute('data-calm-voice', !!e); }
  function listen(opts) {
    if (!engine) { emit({ status: 'no-engine', text: '', matches: [] }); return false; }
    listening = true;
    engine.start({
      partial: function (t) { doc.dispatchEvent(new CustomEvent('calm:transcript', { detail: { text: t, final: false } })); },
      final: function (t) { listening = false; doc.dispatchEvent(new CustomEvent('calm:transcript', { detail: { text: t, final: true } })); if (!opts || opts.run !== false) run(t, opts); },
      error: function (err) { listening = false; emit({ status: 'error', text: '', matches: [], error: err }); }
    });
    return true;
  }
  function stop() { if (engine && listening) engine.stop(); listening = false; }
  function available() { return !!engine; }
  // For fields: send the words straight to handlers (no command run, no calm:voice). Returns a stop function, or null with no engine.
  function capture(h) {
    if (!engine) return null;
    if (listening) stop();
    listening = true;
    var done = false, end = function () { done = true; listening = false; };
    try {
      engine.start({
        partial: function (t) { if (!done) { h.partial && h.partial(t); doc.dispatchEvent(new CustomEvent('calm:transcript', { detail: { text: t, final: false } })); } },
        final: function (t) { if (done) return; end(); h.final && h.final(t); doc.dispatchEvent(new CustomEvent('calm:transcript', { detail: { text: t, final: true } })); },
        error: function (err) { if (done) return; end(); h.error && h.error(err); }
      });
    } catch (err) { end(); h.error && h.error(err); return null; }
    return function () { if (!done) { end(); try { engine.stop(); } catch (e) {} } };
  }
  // Opt-in browser engine. Note: Safari and Chrome may send audio to Apple or Google; prefer a local engine.
  function webSpeech(lang) {
    var SR = global.SpeechRecognition || global.webkitSpeechRecognition; if (!SR) return null;
    var rec;
    return {
      start: function (h) {
        rec = new SR(); rec.lang = lang || 'en-AU'; rec.interimResults = true; rec.continuous = false;
        rec.onresult = function (e) { var t = [].map.call(e.results, function (r) { return r[0].transcript; }).join(''); if (e.results[e.results.length - 1].isFinal) h.final(t); else h.partial(t); };
        rec.onerror = function (e) { h.error(e.error); };
        rec.start();
      },
      stop: function () { if (rec) rec.stop(); }
    };
  }

  // Live audit of the current page, including controls scripts created (chart legends, toasts...).
  // Returns [{ el, problem, name, label }]. Problems: 'no name', 'label not in name'.
  function audit(root) {
    var squash = function (x) { return norm(x).replace(/\s/g, ''); };
    return [].slice.call((root || doc).querySelectorAll(SELECTOR)).filter(visible).map(function (el) {
      var name = nameOf(el), label = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? '' : visibleText(el);
      if (!name) return { el: el, problem: 'no name', name: name, label: label };
      if (label && squash(name).indexOf(squash(label)) < 0) return { el: el, problem: 'label not in name', name: name, label: label };
      return null;
    }).filter(Boolean);
  }

  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && numbered.length) clearNumbers(); });

  Calm.voice = { run: run, audit: audit, match: match, commands: commands, nameOf: nameOf, visibleText: visibleText, showNumbers: function () { return run('show numbers'); }, clearNumbers: clearNumbers,
    announce: announce, setEngine: setEngine, listen: listen, stop: stop, available: available, capture: capture, engines: { webSpeech: webSpeech } };
})(typeof window !== 'undefined' ? window : this);

/* CALMness pins: keep the pages you use most at the top of All.
   - <div class="calm-menu" data-pins="recurring groceries" …>  a Pinned section first, filled from any section or level
   - <button class="calm-pin" data-pin-id="recurring" data-pin-label="Recurring">  pins the page you are on
   - Calm.pins: get, set, has, toggle, offer, often, button
   New pins go last. Drag to sort them: any pin with a mouse, or the handle that Edit shows (tap it for arrows; Alt + arrow keys work too).
   CALMness stores nothing: save calm:pin's `pins`. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;
  var list = [], known = false, offered = null, menus = [], buttons = [], uid = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function emit(el, name, detail) { el.dispatchEvent(new CustomEvent('calm:' + name, { bubbles: true, detail: detail })); }
  function has(id) { return list.indexOf(id) >= 0; }
  function idOf(it) { var h = it.getAttribute('href'); return it.getAttribute('data-pin-id') || (h && h !== '#' ? h : ''); }
  function same(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function sync() {
    menus = menus.filter(function (m) { return m.el.isConnected; });
    buttons = buttons.filter(function (b) { return b.api.el.isConnected; });
    menus.forEach(function (m) { m.changed(); });
    buttons.forEach(function (b) { b.draw(); });
  }
  /** One change by a person: the new list, who asked, and what for. */
  function change(next, src, id, label, moved) {
    if (same(next, list)) return;
    list = next; known = true;
    if (offered && has(offered)) offered = null;
    sync();
    var d = { id: id, label: label || id, pinned: has(id), pins: list.slice() }; if (moved) d.moved = true;
    emit(src && src.isConnected ? src : doc, 'pin', d);
  }
  function toggle(id, src, label) { change(has(id) ? list.filter(function (x) { return x !== id; }) : list.concat(id), src, id, label); }

  // ---------- the Pinned section of an All menu (called by the menu itself, once its sections are ready) ----------
  Calm.__pinMenu = function (el, nav) {
    var body = nav.body, max = +el.getAttribute('data-pins-max') || 5, editing = false, dirty = false;
    if (!known && el.getAttribute('data-pins')) { list = el.getAttribute('data-pins').trim().split(/\s+/); known = true; }
    var head = body.querySelector(':scope > .calm-menu__head');
    if (!head) { head = doc.createElement('div'); head.className = 'calm-menu__head calm-menu__head--bare'; body.insertBefore(head, body.firstChild); }
    var bar = doc.createElement('div'); bar.className = 'calm-menu__editbar'; bar.hidden = true;
    bar.innerHTML = '<span>Tap to pin, drag to sort</span><button type="button">Done</button>';
    head.appendChild(bar);
    var title = doc.createElement('div'); title.className = 'calm-menu__pinhead'; title.innerHTML = '<span>Pinned</span><button type="button" aria-label="Edit pins">Edit</button>';
    var hint = doc.createElement('button'); hint.type = 'button'; hint.className = 'calm-menu__item calm-menu__more calm-menu__pinhint'; hint.setAttribute('role', 'menuitem'); hint.setAttribute('data-keep-open', '');
    hint.innerHTML = Calm.icon('pin') + '<span class="calm-menu__label">Pin the pages you use most</span>';
    var more = doc.createElement('button'); more.type = 'button'; more.className = 'calm-menu__item calm-menu__more'; more.setAttribute('role', 'menuitem'); more.setAttribute('aria-haspopup', 'menu'); more.setAttribute('data-keep-open', '');
    var offer = doc.createElement('div'); offer.className = 'calm-menu__offer';
    offer.innerHTML = '<span></span><button type="button" class="calm-menu__offer-yes">Pin</button><button type="button" class="calm-menu__offer-no" aria-label="Not now" title="Not now">' + Calm.icon('x') + '</button>';
    var section = { id: 'pins', name: 'Pinned', items: [], moreBtn: more };
    more.addEventListener('click', function () { nav.openLevel(section); });
    var before = head.nextSibling; [title, more, offer, hint].forEach(function (n) { body.insertBefore(n, before); });

    var places = nav.items(); // every place that can be opened, wherever it lives
    places.forEach(function (it) {
      if (!idOf(it)) return;
      var p = doc.createElement('span'); p.className = 'calm-menu__pinbtn'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = Calm.icon('pin'); it.appendChild(p);
    });
    var rows = function () { return [].slice.call(body.querySelectorAll(':scope > .calm-menu__item:not(.calm-menu__more):not(.calm-menu__back)')); };
    function find(id) { return places.filter(function (it) { return idOf(it) === id; })[0]; }
    function copy(it) {
      var c = it.cloneNode(true), why = c.querySelector('.calm-menu__why');
      ['id', 'data-overflow', 'data-in-level', 'data-hit', 'data-calm-new', 'aria-description', 'style'].forEach(function (a) { c.removeAttribute(a); });
      if (why) why.remove();
      c.querySelector('.calm-menu__label').textContent = it.__label;
      c.__label = it.__label; c.__of = it; c.__role = it.__role;
      c.setAttribute('data-pin-copy', ''); c.setAttribute('data-section', 'pins'); c.setAttribute('data-pin-id', idOf(it));
      // Where it lives, when that is a level down and so not in sight.
      var s = nav.sections[it.getAttribute('data-section')], from = c.querySelector('.calm-menu__in'); if (from) from.remove();
      if (s && s.moreBtn) { from = doc.createElement('span'); from.className = 'calm-menu__from'; from.textContent = s.name; c.querySelector('.calm-menu__label').insertAdjacentElement('afterend', from); }
      return c;
    }
    function draw() {
      dirty = false;
      var active = doc.activeElement, kept = active && active.hasAttribute && active.hasAttribute('data-pin-copy') ? idOf(active) : null;
      var deep = nav.level() === section;
      dropTools(); section.items.forEach(function (it) { it.remove(); });
      section.items = list.map(find).filter(Boolean).map(copy);
      var cut = section.items.length > max + 1 ? max : Infinity; // hiding just one isn't worth a level
      section.items.forEach(function (it, i) { if (i >= cut) it.setAttribute('data-overflow', ''); if (deep) it.setAttribute('data-in-level', ''); body.insertBefore(it, more); });
      Calm.__moreRow(more, 'All ' + section.items.length + ' pins');
      more.hidden = cut === Infinity; title.hidden = !section.items.length; hint.hidden = !!section.items.length;
      var it = offered && !has(offered) ? find(offered) : null;
      offer.hidden = !it; if (it) { offer.firstChild.innerHTML = 'You open <b>' + esc(it.__label) + '</b> often'; offer.children[1].setAttribute('aria-label', 'Pin ' + it.__label); }
      if (deep && !section.items.length) nav.closeLevel();
      marks();
      if (kept) { var back = section.items.filter(function (x) { return idOf(x) === kept; })[0]; if (back) back.focus({ preventScroll: true }); }
      nav.reposition(); if (nav.changed) nav.changed();
    }
    function marks() {
      rows().forEach(function (it) {
        var id = idOf(it), on = !!id && has(id);
        it.toggleAttribute('data-pinned', on);
        if (!editing) return;
        if (id) it.setAttribute('aria-checked', String(on)); else it.setAttribute('aria-disabled', 'true');
      });
    }
    function edit(on, focus) {
      if (on === editing) return;
      editing = on; el.toggleAttribute('data-editing', on); bar.hidden = !on;
      rows().forEach(function (it) {
        if (on) { it.__was = it.getAttribute('role'); if (idOf(it)) it.setAttribute('role', el.hasAttribute('data-docked') ? 'checkbox' : 'menuitemcheckbox'); }
        else {
          if (it.__was) it.setAttribute('role', it.__was); else it.removeAttribute('role');
          it.removeAttribute('aria-checked'); it.removeAttribute('aria-disabled');
        }
      });
      if (on) { marks(); section.items.forEach(tool); } else draw(); // rows never move while you choose; the section is redrawn at the end
      nav.reposition();
      if (focus !== false) { var f = on ? rows().filter(function (i) { return i.offsetParent; })[0] : title.hidden ? hint : title.lastChild; if (f) f.focus({ preventScroll: true }); }
      if (Calm.voice && focus !== false) Calm.voice.announce(on ? 'Choose pages to pin' : list.length + (list.length === 1 ? ' page pinned' : ' pages pinned'));
    }
    title.lastChild.addEventListener('click', function () { edit(true); });
    hint.addEventListener('click', function () { edit(true); });
    bar.lastChild.addEventListener('click', function () { edit(false); });
    offer.children[1].addEventListener('click', function () { var it = find(offered); if (it) { toggle(offered, el, it.__label); draw(); title.lastChild.focus({ preventScroll: true }); } });
    offer.children[2].addEventListener('click', function () { var id = offered; offered = null; draw(); emit(el, 'dismiss', { id: 'pin:' + id, feature: id }); });
    // ---------- sorting ----------
    var GRIP = '<svg class="calm-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg>', chosen = null, held = null, dropped = false;
    /** The handle sits beside its row, not in it: a row that is a checkbox can't hold buttons. */
    function tool(c) {
      if (c.__tools || !has(idOf(c))) return;
      var t = c.__tools = doc.createElement('div'); t.className = 'calm-menu__sort'; t.__row = c;
      t.innerHTML = '<div><button type="button" class="calm-menu__grip" aria-label="Move ' + esc(c.__label) + '" title="Drag to move, or press for arrows">' + GRIP + '</button></div>';
      if (!el.hasAttribute('data-docked') || !el.hasAttribute('data-fold')) t.firstChild.style.height = c.offsetHeight ? c.offsetHeight + 'px' : ''; c.setAttribute('data-sortable', ''); c.insertAdjacentElement('afterend', t);
    }
    function dropTools() { chosen = null; section.items.forEach(function (c) { if (c.__tools) c.__tools.remove(); c.__tools = null; c.removeAttribute('data-sortable'); c.removeAttribute('data-chosen'); }); }
    function shown() { return section.items.filter(function (c) { return has(idOf(c)) && c.offsetParent; }); }
    function arrows(c) {
      if (chosen && chosen.__tools) { chosen.removeAttribute('data-chosen'); chosen.__tools.querySelectorAll('.calm-menu__step').forEach(function (b) { b.remove(); }); }
      chosen = c; if (!c || !c.__tools) return;
      var all = shown(), i = all.indexOf(c), name = esc(c.__label), at = function (by, word, off) { return '<button type="button" class="calm-menu__step" data-by="' + by + '" aria-label="Move ' + name + ' ' + word + '" title="Move ' + word + '"' + (off ? ' disabled' : '') + '>' + Calm.icon('arrow-' + word) + '</button>'; };
      c.setAttribute('data-chosen', ''); c.__tools.firstChild.insertAdjacentHTML('afterbegin', at(-1, 'up', i < 1) + at(1, 'down', i === all.length - 1));
    }
    /** Put the rows in the list's order. Unpinned ones, still shown while editing, keep their place. */
    function arrange() {
      var queue = list.map(function (id) { return section.items.filter(function (c) { return idOf(c) === id; })[0]; }).filter(Boolean);
      section.items = section.items.map(function (c) { return has(idOf(c)) ? queue.shift() : c; });
      var on = doc.activeElement, cut = section.items.length > max + 1 ? max : Infinity;
      section.items.forEach(function (c, i) { c.toggleAttribute('data-overflow', i >= cut); body.insertBefore(c, more); if (c.__tools) body.insertBefore(c.__tools, more); });
      if (on && on !== doc.activeElement && el.contains(on)) on.focus({ preventScroll: true });
      if (nav.changed) nav.changed();
    }
    /** Everything that changes place glides there from where it was. */
    function glide(act) {
      var rows = section.items.filter(function (c) { return c.offsetParent; }), from = rows.map(function (c) { return c.getBoundingClientRect().top; }); act();
      if (Calm.reduced.matches || !el.animate) return;
      rows.forEach(function (c, i) {
        var k = c.offsetHeight ? c.getBoundingClientRect().height / c.offsetHeight : 1, d = (from[i] - c.getBoundingClientRect().top) / (k || 1); if (Math.abs(d) < 1) return;
        [c, c.__tools].forEach(function (n) { if (n) n.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2, .8, .2, 1)' }); });
      });
    }
    function moveTo(c, to) {
      var all = shown(), from = all.indexOf(c); to = Math.max(0, Math.min(all.length - 1, to)); if (from < 0 || from === to) return false;
      all.splice(from, 1); all.splice(to, 0, c);
      var ids = all.map(idOf), was = list.slice(), id = idOf(c), label = c.__label, next = list.map(function (x) { return ids.indexOf(x) >= 0 ? null : x; }), q = ids.slice();
      next = next.map(function (x) { return x === null ? q.shift() : x; });
      glide(function () { change(next, el, id, label, true); arrange(); });
      Calm.toast({ id: 'calm-pin', icon: 'pin', title: 'Moved ' + label, undo: function () { glide(function () { change(was, el, id, label, true); arrange(); }); arrows(null); } });
      if (Calm.voice) Calm.voice.announce(label + ', ' + (to + 1) + ' of ' + all.length);
      return true;
    }
    body.addEventListener('click', function (e) {
      var b = e.target.closest('.calm-menu__grip, .calm-menu__step'); if (!b) return;
      var c = b.closest('.calm-menu__sort').__row; e.stopPropagation();
      if (b.classList.contains('calm-menu__grip')) { if (!dropped) arrows(chosen === c ? null : c); return; }
      var by = +b.getAttribute('data-by'); moveTo(c, shown().indexOf(c) + by); arrows(c);
      (c.__tools.querySelector('[data-by="' + by + '"]:not([disabled])') || c.__tools.querySelector('.calm-menu__step:not([disabled])')).focus({ preventScroll: true });
    });
    el.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      var t = e.target.closest && e.target.closest('.calm-menu__sort'), c = t ? t.__row : e.altKey && e.target.closest('[data-pin-copy]'); if (!c || (t && chosen !== c && !e.altKey)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      var on = doc.activeElement; moveTo(c, shown().indexOf(c) + (e.key === 'ArrowUp' ? -1 : 1)); if (chosen) arrows(c);
      (on.isConnected ? on : c.__tools ? c.__tools.querySelector('.calm-menu__grip') : c).focus({ preventScroll: true });
    }, true);
    el.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('[data-pin-copy]')) e.preventDefault(); }); // the browser's own link drag
    el.addEventListener('pointerdown', function (e) {
      dropped = false;
      var t = e.target.closest('.calm-menu__grip'), c = t ? t.closest('.calm-menu__sort').__row : e.target.closest('[data-pin-copy]');
      // Without the handle only a mouse drags: on touch that movement is a scroll.
      if (!c || held || e.button || (!t && (e.pointerType !== 'mouse' || e.target.closest('.calm-menu__pinbtn'))) || !has(idOf(c))) return;
      var all = shown(), from = all.indexOf(c), to = from, h = c.offsetHeight, k = c.getBoundingClientRect().height / h || 1, y0 = e.clientY, y = y0, tick = 0, parts = function (r) { return r.__tools ? [r, r.__tools] : [r]; };
      var tops = all.map(function (r) { return r.offsetTop; }), step = all.length > 1 ? tops[1] - tops[0] : h; // rows can have a gap between them
      function start() { held = c; arrows(null); el.setAttribute('data-sorting', ''); parts(c).forEach(function (n) { n.setAttribute('data-lift', ''); }); }
      function paint() {
        tick = 0; var d = Math.max(tops[0] - tops[from], Math.min(tops[all.length - 1] - tops[from], (y - y0) / k)), mid = tops[from] + d;
        to = 0; all.forEach(function (r, i) { if (mid > tops[i] - step / 2) to = i; });
        parts(c).forEach(function (n) { n.style.transform = 'translateY(' + d + 'px)'; });
        all.forEach(function (r, i) { if (r === c) return; var s = i > from && i <= to ? -step : i < from && i >= to ? step : 0; parts(r).forEach(function (n) { n.style.transform = s ? 'translateY(' + s + 'px)' : ''; }); });
      }
      function mv(ev) { if (ev.pointerId !== e.pointerId) return; y = ev.clientY; if (!held) { if (Math.abs(y - y0) < 5) return; start(); } if (!tick) tick = global.requestAnimationFrame(paint); }
      function end(ev) {
        if (ev.pointerId !== e.pointerId) return;
        doc.removeEventListener('pointermove', mv); doc.removeEventListener('pointerup', end); doc.removeEventListener('pointercancel', end);
        if (!held) return; if (tick) { global.cancelAnimationFrame(tick); paint(); }
        dropped = true; setTimeout(function () { dropped = false; }, 60);
        var settle = function () { held = null; el.removeAttribute('data-sorting'); all.forEach(function (r) { parts(r).forEach(function (n) { n.removeAttribute('data-lift'); n.style.transform = ''; }); }); };
        if (ev.type === 'pointerup' && to !== from) glideFrom(all, function () { settle(); moveTo(c, to); }); else glideFrom(all, settle);
      }
      // From wherever each row is on screen now, so letting go never makes one jump.
      function glideFrom(rows, act) { var was = rows.map(function (r) { return r.getBoundingClientRect().top; }), g = Calm.reduced.matches; act(); if (g || !el.animate) return; rows.forEach(function (r) { parts(r).forEach(function (n) { n.getAnimations().forEach(function (a) { a.cancel(); }); }); }); rows.forEach(function (r, i) { var d = (was[i] - r.getBoundingClientRect().top) / k; if (Math.abs(d) >= 1) parts(r).forEach(function (n) { n.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2, .8, .2, 1)' }); }); }); }
      doc.addEventListener('pointermove', mv); doc.addEventListener('pointerup', end); doc.addEventListener('pointercancel', end);
    });
    nav.stopEditing = function () { if (editing) edit(false, false); };
    el.addEventListener('click', function (e) {
      if (dropped && e.detail && e.target.closest('[data-pin-copy]')) { e.preventDefault(); e.stopImmediatePropagation(); return; } // the end of a drag, not a click
      var it = e.target.closest && e.target.closest('.calm-menu__item'); if (!it || it.classList.contains('calm-menu__more') || it.classList.contains('calm-menu__back')) return;
      var id = idOf(it), stop = function () { e.preventDefault(); e.stopImmediatePropagation(); };
      if (editing || e.target.closest('.calm-menu__pinbtn')) { stop(); if (id) { toggle(id, el, it.__label); if (Calm.voice) Calm.voice.announce(it.__label + (has(id) ? ' pinned' : ' unpinned')); } return; }
      // A pinned copy opens the real one, so whatever the app attached to it still runs. New-tab clicks stay the browser's.
      if (it.__of && !e.metaKey && !e.ctrlKey && !e.shiftKey) { stop(); it.__of.click(); }
    }, true);
    el.addEventListener('pointerleave', function () { if (dirty && !editing && !held) draw(); });
    el.addEventListener('toggle', function (e) { if (e.newState === 'open') return; if (editing) edit(false, false); else if (dirty) draw(); });
    el.addEventListener('calm:dock', function () { if (editing) edit(false, false); draw(); });
    if (global.MutationObserver) new MutationObserver(function (ms) {
      if (ms.some(function (x) { return x.target.classList.contains('calm-menu__item') && !x.target.hasAttribute('data-pin-copy'); }))
        section.items.forEach(function (c) { ['aria-current', 'href'].forEach(function (a) { var v = c.__of.getAttribute(a); if (v === null) c.removeAttribute(a); else c.setAttribute(a, v); }); });
    }).observe(body, { attributes: true, attributeFilter: ['aria-current', 'href'], subtree: true });

    var self = { el: el, changed: function () { marks(); if (editing || (!el.hasAttribute('data-folded') && el.matches(':hover') && global.matchMedia('(hover: hover)').matches)) dirty = true; else draw(); }, draw: draw };
    menus.push(self); draw(); buttons.forEach(function (b) { b.draw(); });
    return { editing: function () { return editing; } };
  };

  // ---------- the pin on a page ----------
  function button(el, o) {
    if (typeof el === 'string') el = doc.querySelector(el);
    if (!el) return null;
    if (el.__calmPin) { if (o) el.__calmPin.update(o); return el.__calmPin.api; }
    o = Object.assign({ id: el.getAttribute('data-pin-id') || '', label: el.getAttribute('data-pin-label') || 'this page', home: el.hasAttribute('data-pin-home') ? el.getAttribute('data-pin-home') === 'on' : null, toast: !el.hasAttribute('data-no-toast') }, o || {});
    var menu = null;
    function draw() {
      var on = has(o.id), any = on || o.home === true;
      el.innerHTML = Calm.icon('pin');
      el.setAttribute('aria-label', 'Pin ' + o.label);
      el.setAttribute('data-calm-tip', o.home === null ? (on ? 'Unpin' : 'Pin to All') : 'Pin');
      el.toggleAttribute('data-pinned', any);
      if (o.home === null) { el.setAttribute('aria-pressed', String(on)); if (menu) { menu.remove(); menu = null; el.removeAttribute('popovertarget'); } return; }
      el.removeAttribute('aria-pressed');
      if (!menu) {
        menu = doc.createElement('div'); menu.className = 'calm-menu calm-pin__menu'; menu.id = 'calm-pin-' + (++uid); menu.setAttribute('popover', ''); menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Pin ' + o.label);
        var app = el.closest('[data-app]'); if (app) menu.setAttribute('data-app', app.getAttribute('data-app'));
        menu.innerHTML = '<button type="button" class="calm-menu__item" role="menuitemcheckbox" data-keep-open data-value="all">' + Calm.icon('layers') + 'In the All menu</button><button type="button" class="calm-menu__item" role="menuitemcheckbox" data-keep-open data-value="home">' + Calm.icon('house') + 'On Home</button>';
        menu.addEventListener('click', function (e) {
          var it = e.target.closest('.calm-menu__item'); if (!it) return;
          if (it.getAttribute('data-value') === 'all') toggle(o.id, el, o.label);
          else { o.home = !o.home; draw(); emit(el, 'pinhome', { id: o.id, label: o.label, on: o.home }); }
        });
        doc.body.appendChild(menu); el.setAttribute('popovertarget', menu.id); Calm.init(menu);
      }
      menu.children[0].setAttribute('aria-checked', String(on)); menu.children[1].setAttribute('aria-checked', String(o.home));
    }
    function press() {
      if (o.home !== null || !o.id) return;
      var was = list.slice(); toggle(o.id, el, o.label);
      if (o.toast) Calm.toast({ id: 'calm-pin', icon: 'pin', title: has(o.id) ? 'Pinned to All' : 'Unpinned', undo: function () { change(was, el, o.id, o.label); } });
      else if (Calm.voice) Calm.voice.announce(has(o.id) ? 'Pinned to All' : 'Unpinned');
    }
    el.addEventListener('click', press);
    var self = { draw: draw, update: function (n) { Object.assign(o, n); draw(); } };
    self.api = { el: el, update: function (n) { self.update(n); return self.api; }, destroy: function () {
      el.removeEventListener('click', press); buttons = buttons.filter(function (b) { return b !== self; });
      if (menu) menu.remove();
      el.innerHTML = ''; ['aria-label', 'aria-pressed', 'data-calm-tip', 'data-pinned', 'popovertarget'].forEach(function (a) { el.removeAttribute(a); }); delete el.__calmPin;
    } };
    el.__calmPin = self; buttons.push(self); draw(); Calm.init(el);
    return self.api;
  }

  Calm.pins = {
    get: function () { return list.slice(); },
    set: function (ids) { list = (ids || []).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); known = true; sync(); },
    has: has,
    toggle: function (id, label) { toggle(id, null, label); return has(id); },
    offer: function (id) { offered = id || null; menus.forEach(function (m) { m.changed(); }); },
    often: function (history, o) {
      var h = history || {}, opened = h.opened || {}, no = h.dismissed || {}, min = (o && o.min) || 5;
      return Object.keys(opened).filter(function (id) { return opened[id] >= min && !has(id) && !no['pin:' + id]; }).sort(function (a, b) { return opened[b] - opened[a]; })[0] || null;
    },
    button: button
  };
  Calm.use(function (root) {
    var els = [].slice.call(root.querySelectorAll ? root.querySelectorAll('.calm-pin') : []);
    if (root.nodeType === 1 && root.matches('.calm-pin')) els.push(root);
    els.forEach(function (el) { if (!el.__calmPin && !Calm.managed(el)) button(el); });
  });
})(typeof window !== 'undefined' ? window : this);

/* CALMness sidebar: the docked All menu with the app's icon and name, folded to icons with names when there is less room.
   - data-brand="Fintuition" data-brand-icon="/icon.svg" data-brand-href="/"   the app icon and name at the top; they go Home
   - data-fold                 adds the arrow. Empty: folded below data-open-at pixels, open above. "open" or "folded": what the person chose
   - calm:fold { folded }      the person folded or opened it: save it, and give it back in data-fold (CALMness stores nothing)
   - Calm.fold(menu, folded)   fold or open from your own code
   Folded, it is the same list, cut off at 80px: every icon stays exactly where it was, with its name under it instead of beside it.
   Search and the "All…" rows slide the whole sidebar over the page, so nothing behind it moves. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;
  var html = doc.documentElement;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function make(tag, cls, inner) { var e = doc.createElement(tag); e.className = cls; if (tag === 'button') e.type = 'button'; if (inner) e.innerHTML = inner; return e; }
  function token(el, name, ms) { var v = global.getComputedStyle(el).getPropertyValue(name).trim(), n = parseFloat(v); return isNaN(n) ? ms : /ms$/.test(v) ? n : n * 1000; }

  // Called by the menu itself (calmness-pick.js), once its sections, search and pins are ready.
  Calm.__sideMenu = function (m, nav) {
    var name = m.getAttribute('data-brand'), folds = m.hasAttribute('data-fold');
    if (!name && !folds) return;
    var body = nav.body, openAt = +m.getAttribute('data-open-at') || 0, wide = openAt && global.matchMedia ? global.matchMedia('(min-width: ' + openAt + 'px)') : null, anim = null;
    var brand = make('div', 'calm-menu__brand'), edge = null, findBtn = null;
    if (name) {
      var src = m.getAttribute('data-brand-icon'), a = make('a', 'calm-menu__home');
      a.href = m.getAttribute('data-brand-href') || '/'; a.setAttribute('aria-label', name + ', Home'); a.setAttribute('title', 'Home');
      a.innerHTML = (src && /[./:]/.test(src) ? '<img src="' + esc(src) + '" alt="">' : '<span class="calm-header__mark" aria-hidden="true">' + (src ? Calm.icon(src) : esc(name.charAt(0))) + '</span>') + '<span class="calm-menu__name">' + esc(name) + '</span>';
      brand.appendChild(a);
    }
    m.insertBefore(brand, m.firstChild);
    if (!folds) return;
    edge = make('button', 'calm-menu__edge', Calm.icon('chevron-left')); brand.insertAdjacentElement('afterend', edge);
    if (nav.field) { findBtn = make('button', 'calm-menu__find', Calm.icon('search') + '<span>Search</span>'); findBtn.setAttribute('aria-expanded', 'false'); nav.head.appendChild(findBtn); }
    /** Folded names can be cut short: the whole one is there on hover. Amounts stay out of it, so hiding them works. */
    /** Rows whose folded name needs two lines are marked, so they are the same height open and folded and no icon moves. */
    var pen = doc.createElement('canvas').getContext && doc.createElement('canvas').getContext('2d'), wide1 = {};
    function two(t) {
      if (!pen) return false; if (wide1[t] === undefined) { var w = parseFloat(global.getComputedStyle(doc.documentElement).getPropertyValue('--calm-wide')) || 1; pen.font = '600 11px ' + (global.getComputedStyle(m).fontFamily || 'sans-serif'); wide1[t] = pen.measureText(t).width > 80 * w - 9; } return wide1[t];
    }
    function rows() { [].forEach.call(body.querySelectorAll('.calm-menu__item:not(.calm-menu__more)'), function (it) { var on = two(it.__label || ''); if (it.hasAttribute('data-two') !== on) it.toggleAttribute('data-two', on); }); }
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { wide1 = {}; rows(); });
    function titles() { rows(); [].forEach.call(body.querySelectorAll('.calm-menu__item:not(.calm-menu__more):not([title])'), function (it) { var t = it.__label || ''; if (t && !/[$€£¥₹]/.test(t) && !it.hasAttribute('data-calm-sensitive')) it.setAttribute('title', t); }); }

    // ---------- folding ----------
    function wants() { var v = m.getAttribute('data-fold'); return v === 'folded' || (v !== 'open' && !!wide && !wide.matches); }
    function tidy() { if (nav.stopEditing) nav.stopEditing(); nav.top(); }
    function apply() {
      var on = m.hasAttribute('data-docked') && wants();
      endOver(); if (on && !m.hasAttribute('data-folded')) tidy();
      m.toggleAttribute('data-folded', on);
      if (m.hasAttribute('data-dock-at')) html.toggleAttribute('data-calm-folded', on);
      say(on); titles();
    }
    function say(on) { var w = on ? 'Open sidebar' : 'Fold sidebar'; edge.setAttribute('aria-label', w); edge.setAttribute('title', w); edge.setAttribute('aria-expanded', String(!on)); }
    /** The person's choice. The page is laid out once, at its new width, and the browser blends the two pictures: nothing is resized on the way. */
    function choose(on) {
      var run = function () { m.setAttribute('data-fold', on ? 'folded' : 'open'); apply(); };
      if (m.hasAttribute('data-dock-at') && doc.startViewTransition && !Calm.reduced.matches) {
        var was = m.offsetWidth;
        html.setAttribute('data-calm-folding', '');
        Calm.transition(function () { run(); html.style.setProperty('--_fold', was - m.offsetWidth + 'px'); }).then(function () { html.removeAttribute('data-calm-folding'); html.style.removeProperty('--_fold'); });
      } else run();
      m.dispatchEvent(new CustomEvent('calm:fold', { bubbles: true, detail: { folded: on } }));
    }
    edge.addEventListener('click', function () { if (m.hasAttribute('data-over')) closeOver(findBtn); else choose(!m.hasAttribute('data-folded')); });
    if (wide) wide.addEventListener('change', function () { if (m.isConnected) apply(); });
    m.addEventListener('calm:dock', apply);
    if (global.MutationObserver) new MutationObserver(function () { if (wants() !== m.hasAttribute('data-folded')) apply(); }).observe(m, { attributes: true, attributeFilter: ['data-fold'] });

    // ---------- search while folded: the sidebar slides over the page, and away again ----------
    var NARROW = function () { return 'inset(0 ' + Math.max(0, m.offsetWidth - 80) + 'px 0 0)'; }, FULL = 'inset(0 -60px 0 0)';
    function endOver() { if (anim) { anim.cancel(); anim = null; } m.removeAttribute('data-over'); m.removeAttribute('data-closing'); findBtn && findBtn.setAttribute('aria-expanded', 'false'); }
    function openOver(quiet) {
      endOver(); say(false); m.setAttribute('data-over', ''); m.removeAttribute('data-folded'); if (findBtn) findBtn.setAttribute('aria-expanded', 'true');
      if (!Calm.reduced.matches && m.animate) { anim = m.animate([{ clipPath: NARROW() }, { clipPath: FULL }], { duration: token(m, '--calm-dur-slow', 320), easing: 'cubic-bezier(.2, .8, .2, 1)' }); anim.onfinish = function () { anim = null; }; }
      if (quiet === true || !nav.field) return;
      if (nav.field.mode === 'voice') nav.field.listen(); else nav.field.input.focus({ preventScroll: true });
    }
    function closeOver(focus) {
      if (!m.hasAttribute('data-over') || m.hasAttribute('data-closing')) return;
      var done = function () { anim = null; endOver(); nav.top(); var on = m.hasAttribute('data-docked') && wants(); m.toggleAttribute('data-folded', on); say(on); if (focus) focus.focus({ preventScroll: true }); };
      if (Calm.reduced.matches || !m.animate) return done();
      if (anim) anim.cancel(); m.setAttribute('data-closing', '');
      anim = m.animate([{ clipPath: FULL }, { clipPath: NARROW() }], { duration: token(m, '--calm-dur-base', 220), easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' });
      anim.onfinish = function () { var a = anim; done(); a.cancel(); };
    }
    if (findBtn) findBtn.addEventListener('click', openOver);
    // Folded, an "All…" row has no room for its places: the sidebar slides out at that section.
    function level(e) { var r = m.hasAttribute('data-folded') && e.target.closest && e.target.closest('.calm-menu__more'); if (!r) return; e.preventDefault(); e.stopImmediatePropagation(); openOver(true); r.click(); }
    m.addEventListener('click', level, true);
    m.addEventListener('keydown', function (e) {
      if (!m.hasAttribute('data-folded')) return;
      if (e.key === 'ArrowRight') level(e);
      else if (nav.field && e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.stopImmediatePropagation(); openOver(true); nav.field.toKeyboard(true); } // the letter lands in the search box
    }, true);
    nav.opened = function () { closeOver(null); };
    m.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.hasAttribute('data-over')) { e.preventDefault(); closeOver(findBtn); } });
    doc.addEventListener('pointerdown', function (e) { if (m.hasAttribute('data-over') && !m.contains(e.target)) closeOver(null); });
    m.addEventListener('focusout', function (e) { if (m.hasAttribute('data-over') && e.relatedTarget && !m.contains(e.relatedTarget)) closeOver(null); });
    m.addEventListener('calm:ask', function () { closeOver(null); });

    nav.changed = titles;
    m.__fold = { set: function (on) { m.setAttribute('data-fold', on ? 'folded' : 'open'); apply(); }, get: function () { return m.hasAttribute('data-folded') || m.hasAttribute('data-over'); } };
    apply();
  };

  /** Fold or open a sidebar from your own code, without calm:fold. Returns whether it is folded now. */
  Calm.fold = function (el, folded) {
    if (typeof el === 'string') el = doc.querySelector(el);
    if (!el || !el.__fold) return false;
    if (folded !== undefined) el.__fold.set(!!folded);
    return el.__fold.get();
  };
})(typeof window !== 'undefined' ? window : this);

/* CALMness pick: finding and choosing things.
   - Search field (.calm-search): a search box with a mic. On touch with a speech engine, tapping it listens;
     the words appear live, and the end button switches between voice and keyboard. Typing is the fallback.
   - All bubble levels and search (.calm-menu[data-pointed]): sections show their first few, then a row that
     drills into a second level; a search at the top finds any place across levels.
   - Smart dropdown (select[data-calm-combo]): pick from a list, or pick or add ("create").
   Needs calmness.js; uses Calm.voice when it is loaded. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;
  var uid = 0, DONE = '__calmPick';
  function once(el, key) { el[DONE] = el[DONE] || {}; if (el[DONE][key]) return false; el[DONE][key] = true; return true; }
  function $$(root, sel) {
    var list = [].slice.call((root.querySelectorAll ? root : doc).querySelectorAll(sel));
    if (root.nodeType === 1 && root.matches(sel)) list.unshift(root);
    return list.filter(function (el) { return !Calm.managed(el); });
  }
  function emit(el, name, detail, cancelable) { var e = new CustomEvent('calm:' + name, { bubbles: true, cancelable: !!cancelable, detail: detail }); el.dispatchEvent(e); return e; }
  function mm(q) { return !!(global.matchMedia && global.matchMedia(q).matches); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9$]+/g, ' ').trim(); }
  function announce(t) { if (Calm.voice) Calm.voice.announce(t); }
  function hide(m) { if (m.matches && m.matches(':popover-open')) m.hidePopover(); }

  // ---------- matching: whole label > label start > word start > anywhere ----------
  function score(label, q) {
    var l = norm(label), n = norm(q); if (!n) return 0;
    if (l === n) return 4;
    if (l.indexOf(n) === 0) return 3;
    if ((' ' + l).indexOf(' ' + n) >= 0) return 2;
    if (l.indexOf(n) >= 0) return 1;
    var words = n.split(' '), lw = l.split(' '); // every typed word starts some word of the label
    if (words.length > 1 && words.every(function (w) { return (' ' + l).indexOf(' ' + w) >= 0; })) return 1;
    // near: a typed word and a label word share their first 4+ letters ("grocery" ~ "Groceries", "coffee beans" ~ "Coffee")
    return words.some(function (w) { return lw.some(function (x) { var k = 0; while (k < w.length && k < x.length && w[k] === x[k]) k++; return k >= 4 || (k >= 3 && k === Math.min(w.length, x.length)); }); }) ? 0.5 : 0;
  }
  function markNear(label, q) { // bold the shared start of the closest word
    var words = norm(q).split(' '), best = null;
    label.split(/(\s+)/).forEach(function (part, i, all) {
      var p = norm(part); if (!p) return;
      words.forEach(function (w) { var k = 0; while (k < w.length && k < p.length && w[k] === p[k]) k++; if (k >= 3 && (!best || k > best.k)) best = { i: i, k: k }; });
    });
    if (!best) return esc(label);
    var parts = label.split(/(\s+)/);
    return parts.map(function (part, i) { return i === best.i ? '<mark class="calm-hit">' + esc(part.slice(0, best.k)) + '</mark>' + esc(part.slice(best.k)) : esc(part); }).join('');
  }
  function mark(label, q) {
    var n = String(q || '').trim(); if (!n) return esc(label);
    var i = label.toLowerCase().indexOf(n.toLowerCase());
    if (i < 0) return markNear(label, q);
    return esc(label.slice(0, i)) + '<mark class="calm-hit">' + esc(label.slice(i, i + n.length)) + '</mark>' + esc(label.slice(i + n.length));
  }

  // ---------- other names: data-calm-also="bills, subscriptions" ----------
  function alsoOf(el) { return (el.getAttribute('data-calm-also') || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  // The best of the label and its other names. Another name never beats the label itself: its exact match counts 3.5.
  function itemScore(it, q) {
    var best = { sc: score(it.__label, q), by: '' };
    (it.__also || []).forEach(function (a) { var sc = score(a, q); if (sc === 4) sc = 3.5; else if (sc > 3) sc = 3; if (sc > best.sc) best = { sc: sc, by: a }; });
    return best;
  }
  // How alike two texts are, 0..1, by shared letter pairs (for "did you mean" when nothing matches).
  function pairs(s) { var n = ' ' + norm(s) + ' ', out = []; for (var i = 0; i < n.length - 1; i++) out.push(n.slice(i, i + 2)); return out; }
  function alike(a, b) {
    var x = pairs(a), y = pairs(b), hit = 0, pool = y.slice();
    x.forEach(function (p) { var k = pool.indexOf(p); if (k >= 0) { hit++; pool.splice(k, 1); } });
    return x.length + y.length ? 2 * hit / (x.length + y.length) : 0;
  }
  function closest(list, q, n) {
    return list.map(function (it) {
      var s = Math.max.apply(null, [alike(it.__label, q)].concat((it.__also || []).map(function (a) { return alike(a, q); })));
      return { it: it, s: s };
    }).filter(function (x) { return x.s >= 0.3; }).sort(function (a, b) { return b.s - a.s; }).slice(0, n).map(function (x) { return x.it; });
  }

  // ---------- voice-first or keyboard-first ----------
  // Touch-only devices start with voice; anything with a fine pointer (iPad with trackpad, Mac) starts with the keyboard.
  // data-calm-input="voice" | "keyboard" on any ancestor overrides it (mockups of a phone on a desktop page).
  function prefersVoice(el) {
    var o = el.closest && el.closest('[data-calm-input]');
    if (o) return o.getAttribute('data-calm-input') === 'voice';
    return mm('(pointer: coarse)') && !mm('(any-pointer: fine)');
  }
  function voiceOn() { return !!(Calm.voice && Calm.voice.available && Calm.voice.available()); }

  // ---------- search field ----------
  function searchField(wrap, onText) {
    if (wrap.__calmSearch) { wrap.__calmSearch.onText = onText; return wrap.__calmSearch; }
    var ph = wrap.getAttribute('data-placeholder') || 'Search';
    var vph = wrap.getAttribute('data-voice-placeholder') || ('Tap and say it, or type');
    var input = wrap.querySelector('input');
    if (!input) {
      wrap.innerHTML = Calm.icon('search') + '<input class="calm-search__input" type="search" autocomplete="off" spellcheck="false">';
      input = wrap.querySelector('input');
    } else input.classList.add('calm-search__input');
    if (!input.getAttribute('aria-label') && !input.id) input.setAttribute('aria-label', wrap.getAttribute('data-label') || ph);
    var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'calm-search__mode'; wrap.appendChild(btn);
    var note = doc.createElement('div'); note.className = 'calm-search__note'; note.setAttribute('aria-live', 'polite');
    wrap.insertAdjacentElement('afterend', note);
    var api = { input: input, onText: onText, mode: 'keyboard', stop: null, silence: 0 };

    function setBtn() {
      var listening = wrap.hasAttribute('data-listening');
      var showMic = api.mode === 'voice' ? !listening : voiceOn() && prefersVoice(wrap);
      btn.hidden = !(listening || showMic);
      var label = listening ? 'Type instead' : (api.mode === 'voice' ? 'Say it' : 'Use voice');
      btn.innerHTML = Calm.icon(listening ? 'keyboard' : 'mic'); btn.setAttribute('aria-label', label); btn.title = label;
    }
    function setMode(mode) {
      api.mode = mode;
      wrap.toggleAttribute('data-voice-first', mode === 'voice');
      input.readOnly = mode === 'voice';
      input.placeholder = mode === 'voice' ? vph : ph;
      setBtn();
    }
    function endListening() {
      clearTimeout(api.silence); api.silence = 0;
      if (api.stop) { var s = api.stop; api.stop = null; s(); }
      wrap.removeAttribute('data-listening'); setBtn();
      input.placeholder = api.mode === 'voice' ? vph : ph;
    }
    function fail(why) {
      endListening();
      note.innerHTML = esc(why === 'no-engine' ? "Voice isn't available here." : "Didn't catch that.") + ' <button type="button">Type instead</button>';
      note.querySelector('button').addEventListener('click', function () { toKeyboard(true); });
    }
    function listen() {
      note.textContent = '';
      if (!voiceOn()) { setMode('keyboard'); fail('no-engine'); return; }
      endListening();
      wrap.setAttribute('data-listening', ''); input.placeholder = 'Listening…'; setBtn();
      var heard = false;
      var arm = function () { clearTimeout(api.silence); api.silence = setTimeout(function () { if (!heard) fail('silence'); else if (api.stop) endListening(); }, 5000); };
      api.stop = Calm.voice.capture({
        partial: function (t) { heard = true; arm(); input.value = t; api.onText(t, { final: false, voice: true }); },
        final: function (t) { api.stop = null; endListening(); input.value = t; if (!t.trim()) { fail('silence'); return; } api.onText(t, { final: true, voice: true }); },
        error: function () { api.stop = null; fail('error'); }
      });
      if (!api.stop) { wrap.removeAttribute('data-listening'); fail('no-engine'); return; }
      arm();
    }
    function toKeyboard(focus) {
      endListening(); setMode('keyboard'); note.textContent = '';
      if (focus) { input.focus(); var n = input.value.length; try { input.setSelectionRange(n, n); } catch (e) {} }
    }
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (wrap.hasAttribute('data-listening')) toKeyboard(true);
      else { setMode('voice'); listen(); }
    });
    input.addEventListener('click', function () { if (api.mode === 'voice' && !wrap.hasAttribute('data-listening')) listen(); });
    input.addEventListener('keydown', function (e) { if (api.mode === 'voice' && e.key === 'Enter' && !wrap.hasAttribute('data-listening')) { e.preventDefault(); listen(); } });
    input.addEventListener('input', function () { if (api.mode === 'keyboard') api.onText(input.value, { final: false, voice: false }); });
    api.reset = function () { endListening(); note.textContent = ''; input.value = ''; setMode(voiceOn() && prefersVoice(wrap) ? 'voice' : 'keyboard'); };
    api.listen = listen; api.toKeyboard = toKeyboard; api.end = endListening;
    api.reset();
    wrap.__calmSearch = api;
    return api;
  }

  // ---------- All bubble: sections, levels, search ----------
  function itemLabel(it) {
    var l = it.querySelector(':scope > .calm-menu__label');
    if (l) return l;
    var texts = [].filter.call(it.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!texts.length) return null;
    l = doc.createElement('span'); l.className = 'calm-menu__label';
    l.textContent = texts.map(function (n) { return n.textContent; }).join('').trim();
    it.insertBefore(l, texts[0]); texts.forEach(function (n) { n.remove(); });
    return l;
  }
  /** An "All…" row. The dots and "More" only show in a sidebar that folds. */
  Calm.__moreRow = function (row, text) {
    row.innerHTML = '<svg class="calm-menu__dots" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg><span class="calm-menu__label">' + esc(text) + '</span><span class="calm-menu__short" data-calm-short="More" aria-hidden="true"></span>' + Calm.icon('chevron-right');
  };
  function initNavMenu(m) {
    if (!once(m, 'nav')) return;
    var body = m.querySelector(':scope > .calm-menu__body');
    if (!body) { body = doc.createElement('div'); body.className = 'calm-menu__body'; while (m.firstChild) body.appendChild(m.firstChild); m.appendChild(body); }
    var reposition = function () { m.dispatchEvent(new CustomEvent('calm:reposition')); };

    // sections: a separator with text starts one; an empty separator ends it
    var sections = {}, cur = null, n = 0, defMax = m.hasAttribute('data-section-max') ? +m.getAttribute('data-section-max') : Infinity;
    [].slice.call(body.children).forEach(function (el) {
      if (el.classList.contains('calm-menu__sep')) {
        var name = el.textContent.trim();
        cur = name ? { id: 's' + (n++), name: name, sep: el, items: [], max: el.hasAttribute('data-max') ? +el.getAttribute('data-max') || Infinity : defMax, more: el.getAttribute('data-more') } : null;
        if (cur) sections[cur.id] = cur;
        return;
      }
      if (!el.classList.contains('calm-menu__item')) return;
      var lab = itemLabel(el);
      el.__label = lab ? lab.textContent : el.textContent.trim();
      el.__also = alsoOf(el);
      if (cur) {
        el.setAttribute('data-section', cur.id); cur.items.push(el);
        var inn = doc.createElement('span'); inn.className = 'calm-menu__in'; inn.textContent = cur.name;
        (lab || el).insertAdjacentElement('afterend', inn);
      }
    });
    Object.keys(sections).forEach(function (id) {
      var s = sections[id];
      if (s.items.length <= s.max + 1) return; // hiding just one isn't worth a level
      s.items.forEach(function (it, i) { if (i >= s.max) it.setAttribute('data-overflow', ''); });
      var more = doc.createElement('button'); more.type = 'button';
      more.className = 'calm-menu__item calm-menu__more'; more.setAttribute('role', 'menuitem'); more.setAttribute('data-keep-open', '');
      more.setAttribute('aria-haspopup', 'menu');
      Calm.__moreRow(more, s.more || ('All ' + s.items.length + ' ' + s.name.toLowerCase()));
      more.addEventListener('click', function () { openLevel(s); });
      s.items[s.items.length - 1].insertAdjacentElement('afterend', more);
      more.setAttribute('data-section', id);
      s.moreBtn = more;
    });

    // back row, empty state, "opening…" row
    var back = doc.createElement('button'); back.type = 'button';
    back.className = 'calm-menu__item calm-menu__back'; back.setAttribute('role', 'menuitem'); back.setAttribute('data-keep-open', '');
    back.addEventListener('click', function () { closeLevel(); });
    var empty = doc.createElement('div'); empty.className = 'calm-menu__empty';
    var going = doc.createElement('div'); going.className = 'calm-menu__going'; going.setAttribute('role', 'status');
    body.insertBefore(going, body.firstChild); body.insertBefore(back, body.firstChild);
    body.appendChild(empty);

    // search
    var field = null, head = null;
    if (m.hasAttribute('data-search')) {
      head = doc.createElement('div'); head.className = 'calm-menu__head';
      var w = doc.createElement('div'); w.className = 'calm-search';
      w.setAttribute('data-placeholder', m.getAttribute('data-search') || 'Find a place');
      w.setAttribute('data-voice-placeholder', m.getAttribute('data-voice-search') || 'Tap and say a place');
      head.appendChild(w); body.insertBefore(head, body.firstChild);
      field = searchField(w, search);
      field.input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); var f = visible()[0]; if (f) f.focus(); }
        if (e.key === 'Enter' && field.mode === 'keyboard') { var h = hits()[0]; if (h) { e.preventDefault(); h.click(); } }
        if (e.key === 'Backspace' && !field.input.value && m.hasAttribute('data-level')) { e.preventDefault(); closeLevel(); }
      });
    }
    var level = null, timer = 0;
    function items() { return [].slice.call(body.querySelectorAll(':scope > .calm-menu__item:not(.calm-menu__more):not(.calm-menu__back):not([data-pin-copy])')); }
    function visible() { return [].slice.call(body.querySelectorAll(':scope > .calm-menu__item')).filter(function (i) { return i.offsetParent !== null; }); }
    function hits() { return items().filter(function (i) { return i.hasAttribute('data-hit'); }).sort(function (a, b) { return a.__rank - b.__rank; }); }
    function openLevel(s) {
      cancelGoing(); if (field && field.input.value) { field.input.value = ''; search(''); }
      level = s; m.setAttribute('data-level', s.id); m.removeAttribute('data-level-out');
      s.items.forEach(function (it) { it.setAttribute('data-in-level', ''); });
      back.innerHTML = Calm.icon('chevron-left') + '<span class="calm-menu__label">' + esc(s.name) + '</span>';
      back.setAttribute('aria-label', 'Back from ' + s.name);
      reposition(); (s.items[0] || back).focus({ preventScroll: true });
      announce(s.name + ', ' + s.items.length + ' places');
    }
    function closeLevel() {
      if (!level) return; var s = level; level = null;
      m.removeAttribute('data-level'); m.setAttribute('data-level-out', '');
      setTimeout(function () { m.removeAttribute('data-level-out'); }, 260);
      s.items.forEach(function (it) { it.removeAttribute('data-in-level'); });
      reposition(); if (s.moreBtn) s.moreBtn.focus({ preventScroll: true });
    }
    function cancelGoing() { clearTimeout(timer); timer = 0; going.removeAttribute('data-show'); going.textContent = ''; }
    function search(text, how) {
      how = how || {};
      cancelGoing();
      var q = String(text || '').trim();
      if (level && q) { level.items.forEach(function (it) { it.removeAttribute('data-in-level'); }); level = null; m.removeAttribute('data-level'); }
      m.toggleAttribute('data-searching', !!q);
      var count = 0;
      items().forEach(function (it, i) {
        var lab = it.querySelector(':scope > .calm-menu__label'), m0 = q ? itemScore(it, q) : { sc: 0, by: '' }, sc = m0.sc;
        // found by another name: show which, so people learn the item's real name
        if (lab) lab.innerHTML = q && sc && !m0.by ? mark(it.__label, q) : esc(it.__label);
        var why = it.querySelector(':scope > .calm-menu__why');
        if (q && sc && m0.by) {
          if (!why) { why = doc.createElement('span'); why.className = 'calm-menu__why'; (lab || it).insertAdjacentElement('afterend', why); }
          why.innerHTML = mark(m0.by, q);
        } else if (why) why.remove();
        if (q && sc) { it.setAttribute('data-hit', ''); it.__rank = (5 - sc) * 100 + i; it.style.setProperty('--_rank', it.__rank); count++; }
        else { it.removeAttribute('data-hit'); it.style.removeProperty('--_rank'); }
      });
      if (q && !count) {
        var near = closest(items(), q, 3);
        empty.innerHTML = '<span>No place called “' + esc(q) + '”.</span>' +
          (near.length ? '<span class="calm-menu__near-title">Closest</span><div class="calm-menu__near">' + near.map(function (it, k) { return '<button type="button" class="calm-btn" data-variant="soft" data-size="sm" data-k="' + k + '">' + esc(it.__label) + '</button>'; }).join('') + '</div>' : '') +
          '<button type="button" class="calm-btn calm-menu__ask" data-variant="soft" data-size="sm">' + Calm.icon('audio-lines') + 'Ask instead</button>';
        [].forEach.call(empty.querySelectorAll('.calm-menu__near button'), function (b) { b.addEventListener('click', function () { near[+b.getAttribute('data-k')].click(); }); });
        empty.querySelector('.calm-menu__ask').addEventListener('click', function () { emit(m, 'ask', { text: q }); hide(m); });
        empty.setAttribute('data-show', '');
      } else empty.removeAttribute('data-show');
      if (q) announce(count ? count + (count === 1 ? ' place' : ' places') : 'No places match');
      // Spoken, and one clear answer: open it after a short pause you can cancel.
      if (how.final && how.voice && count && !m.hasAttribute('data-editing')) {
        var h = hits(), best = h[0], clear = h.length === 1 || itemScore(best, q).sc >= 3.5;
        if (clear) {
          going.innerHTML = '<span>Opening ' + esc(best.__label) + '</span><button type="button">Cancel</button>';
          going.querySelector('button').addEventListener('click', function () { cancelGoing(); best.focus(); });
          going.setAttribute('data-show', ''); going.style.setProperty('--_t', '1500ms');
          timer = setTimeout(function () { cancelGoing(); best.click(); }, 1500);
        }
      }
      reposition();
    }
    body.addEventListener('pointerdown', function (e) { if (timer && !going.contains(e.target)) cancelGoing(); });
    m.addEventListener('keydown', function (e) {
      var t = doc.activeElement;
      if (e.key === 'ArrowRight' && t && t.classList.contains('calm-menu__more')) { e.preventDefault(); t.click(); }
      if (e.key === 'ArrowLeft' && level && t && t.classList.contains('calm-menu__item')) { e.preventDefault(); closeLevel(); }
      // type to search: a letter on an item goes into the search box
      if (field && field.mode === 'keyboard' && t && t.classList.contains('calm-menu__item') && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) field.input.focus();
      if (timer && e.key !== 'Tab') cancelGoing();
    });
    m.addEventListener('toggle', function (e) {
      if (e.newState === 'open') return;
      cancelGoing();
      if (level) { level.items.forEach(function (it) { it.removeAttribute('data-in-level'); }); level = null; m.removeAttribute('data-level'); }
      if (field) { field.reset(); search(''); }
    });
    m.addEventListener('beforetoggle', function (e) { if (e.newState === 'open' && field) field.reset(); });
    // Pinned section: data-pins (calmness-pins.js)
    var nav = { body: body, sections: sections, items: items, openLevel: openLevel, closeLevel: closeLevel, level: function () { return level; }, reposition: reposition, field: field, head: head, top: toTop, changed: null, opened: null };
    if (m.hasAttribute('data-pins') && Calm.__pinMenu) Calm.__pinMenu(m, nav);
    /** Back to the first level with an empty search: where the menu rests. */
    function toTop() {
      cancelGoing();
      if (field && (field.input.value || m.hasAttribute('data-searching'))) { field.reset(); search(''); }
      if (level) { var inside = m.contains(doc.activeElement); closeLevel(); if (!inside && doc.activeElement) doc.activeElement.blur(); }
    }
    // As a sidebar the menu stays on screen, so it goes back to its first level once a place is opened. New-tab clicks leave it alone.
    m.addEventListener('click', function (e) {
      var it = e.target.closest && e.target.closest('.calm-menu__item');
      if (!it || it.hasAttribute('data-keep-open') || !m.hasAttribute('data-docked') || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var typed = field ? field.input.value : '';
      setTimeout(function () { if (nav.opened) nav.opened(); if (!m.hasAttribute('data-over') && (!field || field.input.value === typed)) toTop(); });
    });
    // The page you are on can be a level down: its "All…" row then says so.
    function markMore() {
      Object.keys(sections).forEach(function (id) {
        var s = sections[id]; if (!s.moreBtn) return;
        var at = s.items.filter(function (it) { return it.hasAttribute('data-overflow') && it.hasAttribute('aria-current'); })[0], tag = s.moreBtn.querySelector('.calm-menu__at'), text = at ? at.__label : '';
        if ((tag ? tag.textContent : '') === text) return;
        if (tag) tag.remove();
        s.moreBtn.toggleAttribute('data-here', !!at);
        if (at) { tag = doc.createElement('span'); tag.className = 'calm-menu__at'; tag.textContent = text; s.moreBtn.querySelector('.calm-menu__label').insertAdjacentElement('afterend', tag); }
      });
      if (nav.changed) nav.changed();
    }
    if (global.MutationObserver) new MutationObserver(markMore).observe(body, { attributes: true, attributeFilter: ['aria-current', 'href', 'data-calm-new'], subtree: true });
    markMore();
    // Docked: from data-dock-at pixels wide, the same menu is an always-visible sidebar (role navigation, no popover).
    var dockAt = +m.getAttribute('data-dock-at') || 0;
    if (dockAt && global.matchMedia) {
      var wide = global.matchMedia('(min-width: ' + dockAt + 'px)');
      var all = function () { return [].slice.call(m.querySelectorAll('.calm-menu__item')); };
      var invokers = function () { return m.id ? [].slice.call(doc.querySelectorAll('[popovertarget="' + m.id + '"]')) : []; };
      var setDock = function () {
        var on = wide.matches;
        if (on === m.hasAttribute('data-docked')) return;
        cancelGoing();
        if (on) {
          hide(m);
          m.__pop = m.getAttribute('popover'); m.removeAttribute('popover');
          m.__role = m.getAttribute('role'); m.setAttribute('role', 'navigation');
          if (!m.getAttribute('aria-label')) m.setAttribute('aria-label', 'All places');
          all().forEach(function (it) { if (it.getAttribute('role')) { it.__role = it.getAttribute('role'); it.removeAttribute('role'); } });
          invokers().forEach(function (b) { b.setAttribute('data-calm-docked-invoker', ''); });
          m.setAttribute('data-docked', ''); doc.documentElement.setAttribute('data-calm-docked', '');
          if (field) field.reset();
        } else {
          m.removeAttribute('data-docked'); doc.documentElement.removeAttribute('data-calm-docked');
          if (m.__pop != null) m.setAttribute('popover', m.__pop);
          if (m.__role) m.setAttribute('role', m.__role); else m.removeAttribute('role');
          all().forEach(function (it) { if (it.__role) it.setAttribute('role', it.__role); });
          invokers().forEach(function (b) { b.removeAttribute('data-calm-docked-invoker'); });
          if (level) closeLevel();
          if (field) { field.reset(); search(''); }
        }
        emit(m, 'dock', { docked: on });
      };
      wide.addEventListener ? wide.addEventListener('change', setDock) : wide.addListener(setDock);
      setDock();
      // Invokers drawn after the menu (a React re-render) are hidden too.
      m.__redock = function () { if (m.hasAttribute('data-docked')) invokers().forEach(function (b) { b.setAttribute('data-calm-docked-invoker', ''); }); };
    }
    if (Calm.__sideMenu) Calm.__sideMenu(m, nav);
    // Drawn-open examples can start with a query: data-query="gro".
    if (field && m.getAttribute('data-query')) { field.input.value = m.getAttribute('data-query'); search(field.input.value); }
  }

  // ---------- smart dropdown ----------
  function initCombo(sel) {
    if (sel.__calmCombo || !once(sel, 'combo')) return sel.__calmCombo;
    var creatable = sel.getAttribute('data-calm-combo') === 'create', id = 'calm-combo-' + (++uid);
    var label = sel.closest('label') || (sel.id && doc.querySelector('label[for="' + sel.id + '"]'));
    var labelText = sel.getAttribute('aria-label') || (label ? (label.querySelector('.calm-field__label') || label).textContent.trim() : '') || 'Choose';
    var ctl = doc.createElement('span'); ctl.className = 'calm-field__control calm-combo';
    ctl.innerHTML = '<span class="calm-combo__lead calm-field__affix"></span><input id="' + id + '" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="' + id + '-list" aria-haspopup="listbox" autocomplete="off" spellcheck="false"><button type="button" class="calm-combo__toggle" tabindex="-1" aria-label="Show options" title="Show options">' + Calm.icon('chevron-down') + '</button>';
    sel.parentNode.insertBefore(ctl, sel);
    sel.hidden = true; sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    var input = ctl.querySelector('input'), lead = ctl.querySelector('.calm-combo__lead'), toggle = ctl.querySelector('.calm-combo__toggle');
    if (sel.getAttribute('aria-label')) input.setAttribute('aria-label', sel.getAttribute('aria-label'));
    if (label && label.getAttribute('for') === sel.id) label.setAttribute('for', id);
    if (sel.disabled) input.disabled = true;
    if (sel.required) input.setAttribute('aria-required', 'true');
    input.placeholder = sel.getAttribute('data-placeholder') || (creatable ? 'Search or add' : 'Search');

    var list = doc.createElement('div'); list.className = 'calm-combo__list'; list.id = id + '-list'; list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', labelText);
    var live = doc.createElement('div'); live.className = 'calm-sr-only'; live.setAttribute('aria-live', 'polite');
    var pop = doc.createElement('div'); pop.className = 'calm-combo__pop'; pop.setAttribute('popover', 'manual');
    pop.appendChild(list); pop.appendChild(live);
    (label && label.contains(sel) ? label : ctl).insertAdjacentElement('afterend', pop);
    var sheet = null, sheetSearch = null, active = null, opts = [], createRow = null, emptyRow = null, query = '', sheetOpen = false;

    function model() {
      var out = [];
      [].forEach.call(sel.options, function (o) {
        if (o.value === '' && !o.textContent.trim()) return;
        if (o.value === '' && o.hasAttribute('data-placeholder')) return;
        out.push({ value: o.value, label: o.textContent.trim(), icon: o.getAttribute('data-icon'), hint: o.getAttribute('data-hint'),
          group: o.parentNode.tagName === 'OPTGROUP' ? o.parentNode.label : '', disabled: o.disabled });
      });
      return out;
    }
    function render() {
      var m = model(), g = null, html = '';
      m.forEach(function (o, i) {
        if (o.group !== g) { g = o.group; if (g) html += '<div class="calm-combo__group" role="presentation">' + esc(g) + '</div>'; }
        html += '<div class="calm-combo__opt" role="option" id="' + id + '-o' + i + '" data-i="' + i + '" aria-selected="' + (o.value === sel.value) + '"' + (o.disabled ? ' aria-disabled="true"' : '') + '>' +
          (o.icon ? Calm.icon(o.icon) : '') + '<span class="calm-combo__text"><span class="calm-combo__label">' + esc(o.label) + '</span>' + (o.hint ? '<span class="calm-combo__hint">' + esc(o.hint) + '</span>' : '') + '</span></div>';
      });
      html += '<div class="calm-combo__empty" hidden>No match</div>';
      if (creatable) html += '<div class="calm-combo__opt" role="option" id="' + id + '-add" data-create hidden aria-selected="false"></div>';
      list.innerHTML = html;
      opts = m;
      createRow = list.querySelector('[data-create]'); emptyRow = list.querySelector('.calm-combo__empty');
      show();
    }
    function selected() { for (var i = 0; i < opts.length; i++) if (opts[i].value === sel.value) return opts[i]; return null; }
    function show() {
      var s = selected();
      if (!ctl.contains(doc.activeElement) || !ctl.hasAttribute('data-open')) input.value = s ? s.label : '';
      lead.innerHTML = s && s.icon ? Calm.icon(s.icon) : '';
    }
    function rows() { // in display order: ranked matches, then Add last
      return [].slice.call(list.querySelectorAll('.calm-combo__opt')).filter(function (r) { return !r.hidden && r.getAttribute('aria-disabled') !== 'true'; })
        .sort(function (a, b) { return (a.hasAttribute('data-create') ? 1 : 0) - (b.hasAttribute('data-create') ? 1 : 0) || (+a.style.getPropertyValue('--_rank') || 0) - (+b.style.getPropertyValue('--_rank') || 0); }); }
    function setActive(r) {
      if (active) active.removeAttribute('data-active');
      active = r || null;
      if (active) { active.setAttribute('data-active', ''); input.setAttribute('aria-activedescendant', active.id); active.scrollIntoView({ block: 'nearest' }); }
      else input.removeAttribute('aria-activedescendant');
    }
    function filter(q, how) {
      query = String(q || '').trim(); how = how || {};
      list.toggleAttribute('data-searching', !!query);
      var count = 0, exact = null;
      [].forEach.call(list.querySelectorAll('.calm-combo__opt:not([data-create])'), function (r) {
        var o = opts[+r.getAttribute('data-i')], sc = query ? score(o.label, query) : 1;
        r.hidden = !sc;
        r.querySelector('.calm-combo__label').innerHTML = query && sc ? mark(o.label, query) : esc(o.label);
        if (query && sc) { r.style.setProperty('--_rank', (5 - sc) * 1000 + +r.getAttribute('data-i')); count++; if (sc === 4) exact = r; }
        else r.style.removeProperty('--_rank');
      });
      if (createRow) {
        var canAdd = !!query && !exact;
        createRow.hidden = !canAdd; createRow.removeAttribute('data-failed'); createRow.removeAttribute('data-busy');
        if (canAdd) createRow.innerHTML = Calm.icon('plus') + '<span class="calm-combo__text"><span>Add “' + esc(clean(query)) + '”</span></span>';
      }
      emptyRow.hidden = !(query && !count && !creatable);
      live.textContent = query ? (count ? count + (count === 1 ? ' option' : ' options') : 'No match') + (createRow && !createRow.hidden ? '. Add ' + clean(query) + ' is available' : '') : '';
      var r = rows(); setActive(query ? r[0] : (list.querySelector('[aria-selected="true"]:not([hidden])') || r[0]));
      // Spoken: an exact name picks it. Voice never adds anything new: that waits for a tap.
      if (how.final && how.voice && exact) setTimeout(function () { choose(exact); }, 450);
    }
    function clean(s) { return String(s).trim().replace(/\s+/g, ' '); }
    function slug(s) { return norm(s).replace(/ /g, '-') || 'item'; }
    function commit(value, created) {
      sel.value = value;
      [].forEach.call(list.querySelectorAll('.calm-combo__opt'), function (r) { r.setAttribute('aria-selected', String(!r.hasAttribute('data-create') && opts[+r.getAttribute('data-i')] && opts[+r.getAttribute('data-i')].value === value)); });
      close(false);
      show();
      var s = selected();
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      emit(sel, 'pick', { value: value, label: s ? s.label : value, created: !!created });
      announce((created ? 'Added ' : '') + (s ? s.label : value));
    }
    function create(text) {
      var labelNew = clean(text); if (!labelNew || createRow.hasAttribute('data-busy')) return;
      var pending = null;
      var ev = emit(sel, 'create', { label: labelNew, value: slug(labelNew), waitUntil: function (p) { pending = p; } }, true);
      if (ev.defaultPrevented) return;
      createRow.setAttribute('data-busy', ''); createRow.innerHTML = Calm.icon('loader') + '<span class="calm-combo__text"><span>Adding “' + esc(labelNew) + '”…</span></span>';
      Promise.resolve(pending).then(function (res) {
        var value = typeof res === 'string' ? res : (res && res.value) || slug(labelNew);
        var lab = (res && typeof res === 'object' && res.label) || labelNew;
        if (![].some.call(sel.options, function (o) { return o.value === value; })) {
          var o = new Option(lab, value);
          var grp = res && typeof res === 'object' && res.group && [].filter.call(sel.querySelectorAll('optgroup'), function (g) { return g.label === res.group; })[0];
          (grp || sel).appendChild(o);
        }
        render(); commit(value, true);
      }, function () {
        createRow.removeAttribute('data-busy'); createRow.setAttribute('data-failed', '');
        createRow.innerHTML = Calm.icon('circle-alert') + '<span class="calm-combo__text"><span>Couldn’t add “' + esc(labelNew) + '”. Tap to try again.</span></span>';
      });
    }
    function choose(r) {
      if (!r) return;
      if (r.hasAttribute('data-create')) { create(query); return; }
      commit(opts[+r.getAttribute('data-i')].value, false);
    }
    // Desktop and iPad: a list under the field. Phone: a bottom sheet with a voice-first search.
    function useSheet() { return mm('(pointer: coarse) and (max-width: 640px)') || (!!ctl.closest('[data-calm-input="voice"]') && mm('(max-width: 640px)')); }
    function place() {
      var r = ctl.getBoundingClientRect(), vh = global.innerHeight, below = vh - r.bottom - 12, above = r.top - 12;
      var up = below < 220 && above > below, maxh = Math.min(340, up ? above : below);
      pop.style.setProperty('--_w', Math.max(r.width, 220) + 'px'); pop.style.setProperty('--_left', Math.min(r.left, global.innerWidth - Math.max(r.width, 220) - 8) + 'px');
      pop.style.setProperty('--_maxh', maxh + 'px');
      pop.style.setProperty('--_top', (up ? r.top - 6 - Math.min(maxh, pop.scrollHeight) : r.bottom + 6) + 'px');
    }
    function open() {
      if (input.disabled) return;
      if (useSheet()) { openSheet(); return; }
      if (ctl.hasAttribute('data-open')) return;
      ctl.setAttribute('data-open', ''); input.setAttribute('aria-expanded', 'true');
      if (pop.parentNode !== list.parentNode || list.parentNode !== pop) pop.insertBefore(list, live);
      try { pop.showPopover(); } catch (e) {}
      filter(''); place();
      global.addEventListener('resize', place); doc.addEventListener('scroll', place, true);
    }
    function close(revert) {
      if (sheetOpen) { sheetOpen = false; if (sheetSearch) sheetSearch.end(); sheet.close(); }
      if (!ctl.hasAttribute('data-open')) { if (revert !== false) show(); return; }
      ctl.removeAttribute('data-open'); input.setAttribute('aria-expanded', 'false'); setActive(null);
      try { pop.hidePopover(); } catch (e) {}
      global.removeEventListener('resize', place); doc.removeEventListener('scroll', place, true);
      if (revert !== false) { query = ''; show(); }
    }
    function openSheet() {
      if (!sheet) {
        sheet = doc.createElement('dialog'); sheet.className = 'calm-dialog calm-sheet calm-combo__sheet';
        sheet.setAttribute('aria-label', labelText);
        sheet.innerHTML = '<div class="calm-dialog__inner"><div class="calm-combo__sheet-head"><span class="calm-dialog__title">' + esc(labelText) + '</span>' +
          '<button type="button" class="calm-btn" data-variant="ghost" data-icon-only aria-label="Close" title="Close">' + Calm.icon('x') + '</button></div><div class="calm-search"></div></div>';
        pop.insertAdjacentElement('afterend', sheet);
        var w = sheet.querySelector('.calm-search');
        w.setAttribute('data-placeholder', creatable ? 'Search or add' : 'Search'); w.setAttribute('data-voice-placeholder', 'Tap and say it, or type');
        w.setAttribute('data-label', 'Search ' + labelText.toLowerCase());
        sheetSearch = searchField(w, function (t, how) { filter(t, how); });
        sheetSearch.input.setAttribute('role', 'combobox'); sheetSearch.input.setAttribute('aria-controls', list.id); sheetSearch.input.setAttribute('aria-expanded', 'true');
        sheetSearch.input.addEventListener('keydown', keys);
        sheet.querySelector('.calm-combo__sheet-head button').addEventListener('click', function () { close(); });
        sheet.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
        sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
      }
      sheet.querySelector('.calm-dialog__inner').appendChild(list); sheet.querySelector('.calm-dialog__inner').appendChild(live);
      sheetOpen = true; sheet.showModal(); sheetSearch.reset(); filter('');
      // Tapping the field is the gesture: on a voice-first phone, start listening straight away.
      if (sheetSearch.mode === 'voice') sheetSearch.listen();
    }
    function keys(e) {
      var r = rows(), i = r.indexOf(active);
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!ctl.hasAttribute('data-open') && !sheetOpen) { open(); return; } setActive(r[Math.min(i + 1, r.length - 1)]); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(r[Math.max(i - 1, 0)]); }
      else if (e.key === 'Enter') { if (ctl.hasAttribute('data-open') || sheetOpen) { e.preventDefault(); choose(active); } }
      else if (e.key === 'Escape') { if (ctl.hasAttribute('data-open')) { e.preventDefault(); e.stopPropagation(); close(); } }
      else if (e.key === 'Tab') close();
    }
    input.addEventListener('keydown', keys);
    input.addEventListener('input', function () { if (!ctl.hasAttribute('data-open')) open(); filter(input.value); });
    input.addEventListener('click', function () { if (useSheet()) openSheet(); else if (ctl.hasAttribute('data-open')) close(); else { open(); input.select(); } });
    input.addEventListener('focus', function () { ctl.toggleAttribute('data-sheet-mode', useSheet()); input.readOnly = useSheet(); });
    toggle.addEventListener('click', function () { if (ctl.hasAttribute('data-open')) close(); else { input.focus(); open(); } });
    ctl.addEventListener('click', function (e) { if (e.target === ctl || e.target === lead) input.click(); });
    list.addEventListener('pointerdown', function (e) { if (!sheetOpen) e.preventDefault(); });
    list.addEventListener('click', function (e) { var r = e.target.closest('.calm-combo__opt'); if (r && r.getAttribute('aria-disabled') !== 'true') choose(r); });
    list.addEventListener('pointermove', function (e) { var r = e.target.closest('.calm-combo__opt'); if (r && r !== active && !r.hidden) setActive(r); });
    doc.addEventListener('pointerdown', function (e) { if (ctl.hasAttribute('data-open') && !ctl.contains(e.target) && !pop.contains(e.target)) close(); });
    input.addEventListener('blur', function () { setTimeout(function () { if (ctl.hasAttribute('data-open') && !ctl.contains(doc.activeElement) && !pop.contains(doc.activeElement)) close(); }, 0); });
    sel.addEventListener('change', function (e) { if (e.isTrusted === false && !ctl.hasAttribute('data-open')) show(); });
    render();

    var api = {
      get value() { return sel.value; },
      set value(v) { sel.value = v; render(); },
      open: open, close: function () { close(); },
      refresh: render,
      add: function (lab, value) { var v = value || slug(lab); sel.appendChild(new Option(lab, v)); render(); return v; }
    };
    sel.__calmCombo = api;
    return api;
  }

  // ---------- "not opened yet": data-calm-new="feature-id" ----------
  // A dot on anything not opened yet. The menu's button and a section's "All…" row show a dot when something inside is new.
  // Opening it clears the dot and fires calm:seen { id, label }; the app remembers it (CALMness keeps nothing).
  var NEW_DESC = 'Not opened yet';
  function refreshNew() {
    [].forEach.call(doc.querySelectorAll('.calm-menu'), function (m) {
      var any = !!m.querySelector('.calm-menu__item[data-calm-new]');
      if (m.id) [].forEach.call(doc.querySelectorAll('[popovertarget="' + m.id + '"]'), function (b) { b.toggleAttribute('data-has-new', any); });
      [].forEach.call(m.querySelectorAll('.calm-menu__more[data-section]'), function (more) {
        more.toggleAttribute('data-has-new', !!m.querySelector('.calm-menu__item[data-section="' + more.getAttribute('data-section') + '"][data-overflow][data-calm-new]'));
      });
      if (m.__redock) m.__redock();
    });
    [].forEach.call(doc.querySelectorAll('[data-calm-new]'), function (el) { if (!el.getAttribute('aria-description')) el.setAttribute('aria-description', NEW_DESC); });
    [].forEach.call(doc.querySelectorAll('[aria-description="' + NEW_DESC + '"]:not([data-calm-new])'), function (el) { el.removeAttribute('aria-description'); });
  }
  var newQueued = false;
  function queueNew() { if (newQueued) return; newQueued = true; (global.requestAnimationFrame || setTimeout)(function () { newQueued = false; refreshNew(); }); }
  function seenId(el) { return el.getAttribute('data-calm-new') || el.id || el.getAttribute('href') || ''; }
  function markSeen(el) {
    if (!el.hasAttribute('data-calm-new')) return;
    var id = seenId(el), label = el.__label || (el.textContent || '').trim();
    el.removeAttribute('data-calm-new'); queueNew();
    emit(el, 'seen', { id: id, label: label });
  }
  if (doc) {
    doc.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('[data-calm-new]'); if (el && !el.closest('[data-editing]')) markSeen(el); }, true);
    if (global.MutationObserver) new MutationObserver(queueNew).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-calm-new'], subtree: true });
  }
  // Calm.seen('recurring') — reached another way (Ask, a link): clear every dot for it.
  Calm.seen = function (id) { [].forEach.call(doc.querySelectorAll('[data-calm-new]'), function (el) { if (seenId(el) === id) markSeen(el); }); };

  // ---------- suggestions: <div class="calm-suggest"> with a few buttons, each with "not now" ----------
  // calm:suggest { id, text, feature } when one is opened; calm:dismiss { id, feature } when one is waved away.
  function suggestItem(host, s) {
    var wrap = doc.createElement('span'); wrap.className = 'calm-suggest__item';
    var go = s.el || doc.createElement('button');
    go.type = 'button'; go.className = 'calm-suggest__go';
    if (!s.el) { go.innerHTML = (s.icon ? Calm.icon(s.icon) : ''); go.appendChild(doc.createTextNode(s.text)); }
    var id = s.id || go.getAttribute('data-id') || go.textContent.trim(), feature = s.feature || go.getAttribute('data-feature') || '';
    var text = go.textContent.trim();
    go.setAttribute('data-id', id); if (feature) go.setAttribute('data-feature', feature);
    wrap.appendChild(go);
    if (!host.hasAttribute('data-no-dismiss')) {
      var x = doc.createElement('button'); x.type = 'button'; x.className = 'calm-suggest__x';
      x.setAttribute('aria-label', 'Not now: ' + text); x.setAttribute('data-calm-tip', 'Not now'); x.innerHTML = Calm.icon('x');
      x.addEventListener('click', function () {
        emit(host, 'dismiss', { id: id, feature: feature });
        wrap.setAttribute('data-leaving', '');
        setTimeout(function () { wrap.remove(); host.toggleAttribute('data-empty', !host.querySelector('.calm-suggest__item')); }, Calm.reduced && Calm.reduced.matches ? 0 : 200);
      });
      wrap.appendChild(x);
    }
    go.addEventListener('click', function () { emit(host, 'suggest', { id: id, text: text, feature: feature }); });
    return wrap;
  }
  function initSuggest(host) {
    if (!once(host, 'suggest')) return;
    if (!host.getAttribute('role')) host.setAttribute('role', 'group');
    if (!host.getAttribute('aria-label')) host.setAttribute('aria-label', host.getAttribute('data-label') || 'Suggestions');
    [].slice.call(host.children).forEach(function (b) {
      if (b.tagName !== 'BUTTON') return;
      var w = suggestItem(host, { el: b }); host.appendChild(w);
    });
    host.toggleAttribute('data-empty', !host.querySelector('.calm-suggest__item'));
  }
  var DAY = 864e5;
  function when(t) { return typeof t === 'number' ? t : t ? Date.parse(t) : 0; }
  Calm.suggest = {
    // Fill a .calm-suggest with [{ id, text, feature?, icon? }] (replaces what is there).
    render: function (host, list) {
      host = typeof host === 'string' ? doc.querySelector(host) : host; if (!host) return;
      once(host, 'suggest');
      if (!host.getAttribute('role')) host.setAttribute('role', 'group');
      if (!host.getAttribute('aria-label')) host.setAttribute('aria-label', host.getAttribute('data-label') || 'Suggestions');
      host.innerHTML = '';
      (list || []).forEach(function (s) { host.appendChild(suggestItem(host, s)); });
      host.toggleAttribute('data-empty', !(list || []).length);
      if (Calm.init) Calm.init(host);
    },
    // Order candidates: relevant now first, then less familiar. Pure: history is { opened: { feature: n }, dismissed: { id: { count, last } } }.
    // A dismissal hides a suggestion for coolDays (30); giveUp (3) dismissals hide it for good. One per feature.
    rank: function (candidates, history, o) {
      o = Object.assign({ max: 3, now: Date.now(), coolDays: 30, giveUp: 3, weight: 0.7 }, o || {});
      history = history || {}; var opened = history.opened || {}, dismissed = history.dismissed || {}, used = {};
      return (candidates || []).filter(function (c) {
        var d = dismissed[c.id]; if (!d) return true;
        return (d.count || 0) < o.giveUp && o.now - when(d.last) >= o.coolDays * DAY;
      }).map(function (c) {
        var rel = c.relevance == null ? 0.5 : Math.max(0, Math.min(1, c.relevance));
        var novelty = 1 / (1 + (opened[c.feature || c.id] || 0));
        return Object.assign({}, c, { score: Math.round((o.weight * rel + (1 - o.weight) * novelty) * 1000) / 1000 });
      }).sort(function (a, b) { return b.score - a.score; }).filter(function (c) {
        var f = c.feature || c.id; if (used[f]) return false; used[f] = true; return true;
      }).slice(0, o.max);
    },
    // History helpers that return a new history (nothing is stored by CALMness).
    opened: function (history, feature) { var h = JSON.parse(JSON.stringify(history || {})); h.opened = h.opened || {}; h.opened[feature] = (h.opened[feature] || 0) + 1; return h; },
    dismissed: function (history, id, now) { var h = JSON.parse(JSON.stringify(history || {})); h.dismissed = h.dismissed || {}; var d = h.dismissed[id] || { count: 0 }; h.dismissed[id] = { count: d.count + 1, last: now || Date.now() }; return h; }
  };

  function init(root) {
    $$(root, '.calm-menu[data-search], .calm-menu[data-section-max], .calm-menu[data-dock-at]').forEach(initNavMenu);
    $$(root, '.calm-suggest').forEach(initSuggest);
    refreshNew();
    $$(root, 'select[data-calm-combo]').forEach(initCombo);
    $$(root, '.calm-search[data-standalone]').forEach(function (w) {
      if (!once(w, 'search')) return;
      searchField(w, function (t, how) { emit(w, 'search', { text: t, final: !!how.final, voice: !!how.voice }); });
    });
  }
  Calm.combo = function (el) { el = typeof el === 'string' ? doc.querySelector(el) : el; return el ? initCombo(el) : null; };
  Calm.use(init);
})(typeof window !== 'undefined' ? window : this);

/* CALMness talk button — one button, two ways of talking: hold to talk, or lock listening on.
   Looks, gestures and accessibility only. It never touches the microphone or the network: it reports events, the app drives it.

   <div class="calm-talk"></div>                       → a raised round button for the centre of a .calm-bottomnav
   <div class="calm-talk" data-placement="top"></div>  → a mic for a top bar
   <button data-talk-keep="#talk"></button>            → "Keep listening", for the panel a tap opens (the way in without a swipe)
   var talk = Calm.talk(el, options)                   → attach by hand (needed inside [data-calm-managed], e.g. React)

   Events on the element: calm:talkstart, calm:talkend, calm:talkcancel, calm:tap, calm:listenstart, calm:listenstop, calm:talkstate.
   calm:listenstart always fires synchronously inside the person's own pointerup, click or keydown, because iPhones only
   start audio from a direct action. A time limit can end a hold; it can never start listening. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;

  var TAP_MS = 350, LOCK_PX = 60, AWAY_PX = 80, SEEN_MS = 4000, RECOGNISED_MS = 1500, FADE_MS = 3000;
  var WORDS = {
    ask: 'Ask', askHint: 'Tap to type or keep listening, hold to talk', askHintTop: 'Hold to talk, or hold Space',
    holding: 'Release to send', holdingUp: 'Swipe up to keep listening', holdingDown: 'Swipe down to keep listening', keepKey: 'keep listening', cancelKey: 'cancel',
    armed: 'Release to keep listening', armedUp: 'Slide back down to undo', armedDown: 'Slide back up to undo',
    cancel: 'Cancel', cancelling: 'Release to cancel', cancellingHint: 'Slide back to keep talking',
    starting: 'Starting\u2026', startingHint: 'Not hearing you yet',
    listening: 'Listening', listeningHint: 'Tap the button to stop', stop: 'Stop listening', keep: 'Keep listening', still: 'Still listening',
    person: 'Listening is off', quiet: 'Off after 2 quiet minutes', hidden: 'Off while you were away', lost: 'Connection lost', failed: 'Couldn\u2019t start listening',
    again: 'Listen again', retry: 'Try again'
  };
  var OWN_SPACE = 'input, textarea, select, button, a, summary, audio, video, dialog, [contenteditable]:not([contenteditable="false"]), [role]:not([role="main"]):not([role="region"]):not([role="article"]):not([role="document"]):not([role="presentation"]):not([role="none"])';
  var uid = 0;

  function on(s) { return s === 'starting' || s === 'listening'; }
  function held(s) { return s === 'holding' || s === 'armed' || s === 'cancelling'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function onScreen(el) { return el.checkVisibility ? el.checkVisibility({ checkVisibilityCSS: true }) : el.getClientRects().length > 0; }

  function Talk(el, options) {
    var self = this;
    this.el = el; this.o = { lock: true, keys: true, lockKey: 'l', maxHold: 30000 };
    this.state = 'idle'; this.info = {}; this.press = null; this.space = false; this.swallow = 0; this.spent = null;
    /* An empty element is filled in; one that already holds a .calm-talk__button belongs to the app, which draws it from calm:talkstate. */
    this.own = !el.querySelector('.calm-talk__button');
    this.off = []; this.keeps = [];
    if (this.own) this.build();
    this.update(options || {});
    function add(t, type, fn, opt) { t.addEventListener(type, fn, opt); self.off.push(function () { t.removeEventListener(type, fn, opt); }); }
    var part = function (e, name) { return e.target.closest && e.target.closest('.calm-talk__' + name); };

    add(el, 'pointerdown', function (e) { if (part(e, 'button')) self.down(e); });
    add(el, 'pointermove', function (e) { self.move(e); });
    add(el, 'pointerup', function (e) { self.up(e); });
    add(el, 'pointercancel', function (e) { if (self.press && e.pointerId === self.press.id) { self.swallow = 0; self.cancel(); } });
    add(el, 'lostpointercapture', function (e) { if (self.press && e.pointerId === self.press.id) self.cancel(); });
    // A press must not move focus: a text box opened by a tap would lose it again to the click that follows.
    add(el, 'mousedown', function (e) { if (part(e, 'button')) e.preventDefault(); });
    add(el, 'contextmenu', function (e) { if (part(e, 'button')) e.preventDefault(); });
    add(el, 'dragstart', function (e) { e.preventDefault(); });
    add(el, 'touchmove', function (e) { if (self.press && e.cancelable) e.preventDefault(); }, { passive: false });
    add(el, 'click', function (e) {
      if (part(e, 'again')) return self.lock('again');
      if (!part(e, 'button')) return;
      // The click that ends a press was already handled by it. Keyboard, screen reader and voice clicks arrive on their own.
      if (e.detail && Date.now() - self.swallow < 700) { self.swallow = 0; return; }
      if (on(self.state)) self.stopListening('person'); else if (!held(self.state)) self.tap('click');
    });
    add(doc, 'keydown', function (e) { self.keydown(e); });
    add(doc, 'keyup', function (e) { self.keyup(e); });
    add(global, 'blur', function () { if (self.space || held(self.state)) { self.space = false; self.cancel(); } });
    add(doc, 'visibilitychange', function () { if (doc.hidden && held(self.state)) self.cancel(); });
    // A message that waits for the person has been seen once they touch anything else: it then fades by itself.
    add(doc, 'pointerdown', function (e) { if (self.state === 'off' && !el.contains(e.target)) self.fade(FADE_MS); }, true);
  }

  Talk.prototype = {
    constructor: Talk,
    word: function (k) { var w = this.o.words; return w && w[k] !== undefined ? w[k] : WORDS[k]; },
    top: function () { return this.el.getAttribute('data-placement') === 'top'; },
    fire: function (name, detail) {
      this.el.dispatchEvent(new CustomEvent('calm:' + name, { bubbles: true, detail: detail || {} }));
    },

    // ---------- looks ----------
    build: function () {
      var id = 'calm-talk-' + (++uid);
      this.el.innerHTML = '<button type="button" class="calm-talk__button" aria-describedby="' + id + '"><span class="calm-talk__disc"></span><span class="calm-talk__name"></span></button>' +
        '<span class="calm-talk__rail" aria-hidden="true"></span><div class="calm-talk__note" hidden></div><span class="calm-sr-only" id="' + id + '"></span>';
    },
    describe: function () {
      var s = this.state, w = this.word.bind(this), top = this.top(), i = this.info, d = { state: s, icon: 'mic', name: this.o.label || w('ask'), title: '', hint: '', action: '', noteIcon: '', keys: null };
      var canLock = this.o.lock, touch = this.press && this.press.touch;
      if (s === 'holding') {
        d.title = w('holding');
        if (this.space || (this.press && !touch)) d.keys = canLock ? [[this.o.lockKey, w('keepKey')], ['Esc', w('cancelKey')]] : [['Esc', w('cancelKey')]];
        else if (canLock && touch) d.hint = w(top ? 'holdingDown' : 'holdingUp');
      } else if (s === 'armed') { d.title = w('armed'); d.hint = w(top ? 'armedDown' : 'armedUp'); }
      else if (s === 'cancelling') { d.icon = 'x'; d.name = w('cancel'); d.title = w('cancelling'); d.hint = w('cancellingHint'); }
      else if (s === 'starting') { d.name = w('starting'); d.title = top ? w('startingHint') : w('starting'); d.hint = top ? '' : w('startingHint'); }
      else if (s === 'listening') {
        d.icon = 'square'; d.name = w('listening');
        if (i.heard) { d.icon = 'check'; d.noteIcon = 'check'; d.title = i.heard; d.hint = top ? '' : w('still'); }
        else if (!top && i.fresh) { d.title = w('listening'); d.hint = w('listeningHint'); }
      } else if (s === 'off') {
        var bad = i.reason === 'lost' || i.reason === 'failed';
        d.reason = i.reason; d.noteIcon = bad ? 'triangle-alert' : 'mic-off'; d.title = i.title || w(i.reason);
        d.action = i.action === false || !canLock || i.reason === 'person' ? '' : i.action || w(bad ? 'retry' : 'again');
      } else if (i.heard) { d.icon = 'check'; d.noteIcon = 'check'; d.title = i.heard; }
      return d;
    },
    render: function () {
      var el = this.el, d = this.describe(), s = this.state, i = this.info;
      el.setAttribute('data-state', s);
      el.toggleAttribute('data-heard', !!i.heard);
      if (s === 'off') el.setAttribute('data-reason', i.reason); else el.removeAttribute('data-reason');
      if (this.o.lock) el.removeAttribute('data-lock'); else el.setAttribute('data-lock', 'off');
      el.toggleAttribute('data-rail', !!(this.o.lock && this.press && this.press.touch && (s === 'holding' || s === 'armed')));
      if (this.own) {
        var q = function (n) { return el.querySelector('.calm-talk__' + n); }, b = q('button'), note = q('note'), again = q('again');
        var focused = again && doc.activeElement === again;
        q('disc').innerHTML = Calm.icon(d.icon);
        q('name').textContent = d.name;
        var said = on(s) ? this.word('stop') : this.o.label || this.word('ask'), hint = on(s) ? '' : this.word(this.top() ? 'askHintTop' : 'askHint');
        // While on, the name must hold the visible word (WCAG 2.5.3), whatever language the words are in.
        if (on(s) && said.toLowerCase().indexOf(d.name.toLowerCase()) < 0) said = d.name + ' ' + said;
        b.setAttribute('aria-label', said);
        b.setAttribute('data-calm-tip', on(s) ? said : hint);
        el.lastElementChild.textContent = hint;
        q('rail').innerHTML = this.top() ? Calm.icon('chevron-down') + Calm.icon(s === 'armed' ? 'lock' : 'lock-open') : Calm.icon(s === 'armed' ? 'lock' : 'lock-open') + Calm.icon('chevron-up');
        note.hidden = !d.title;
        note.innerHTML = !d.title ? '' : (d.noteIcon ? Calm.icon(d.noteIcon) : s === 'listening' ? '<span class="calm-talk__live"></span>' : '') +
          '<span class="calm-talk__text"><b>' + esc(d.title) + '</b>' + (d.hint ? '<small>' + esc(d.hint) + '</small>' : '') + '</span>' +
          (d.keys ? d.keys.map(function (k) { return '<span class="calm-talk__key"><kbd>' + esc(k[0].length === 1 ? k[0].toUpperCase() : k[0]) + '</kbd>' + esc(k[1]) + '</span>'; }).join('') : '') +
          (d.action ? '<button type="button" class="calm-talk__again">' + esc(d.action) + '</button>' : '');
        if (focused) (q('again') || b).focus({ preventScroll: true });
      }
      this.keeps.forEach(function (k) { k.draw(); });
      this.fire('talkstate', d);
      return d;
    },
    /** Changes what is shown. Nothing here fires a talk or listen event. */
    show: function (state, info) {
      if (this.gone) return; // a late answer from the microphone, after the button was removed
      var was = this.state;
      clearTimeout(this.timer);
      this.state = state; this.info = info || {};
      var d = this.render();
      // Holding is silent: speaking then would talk over the person.
      var say = state === 'off' || state === 'armed' || state === 'cancelling' || this.info.heard ? d.title
        : state === 'starting' && was !== 'starting' ? this.word('starting') : state === 'listening' && !on(was) || state === 'listening' && was === 'starting' ? this.word('listening') + '. ' + this.word('listeningHint') : '';
      if (say && Calm.voice) Calm.voice.announce(say);
      if (state === 'off' && this.info.reason === 'person') this.fade(FADE_MS);
      return d;
    },
    fade: function (ms) { var self = this; clearTimeout(this.timer); this.timer = setTimeout(function () { if (self.state === 'off') self.show('idle'); }, ms); },

    // ---------- one command ----------
    begin: function (by) {
      var self = this;
      this.at = Date.now(); this.by = by;
      this.show('holding');
      clearTimeout(this.limit);
      // The limit sends what was said (or drops it, if sliding away). It never locks, even when armed: no person acted.
      if (this.o.maxHold > 0) this.limit = setTimeout(function () { if (self.state === 'cancelling') self.cancel('away'); else if (held(self.state)) self.end('talkend', { by: by, reason: 'limit' }); }, this.o.maxHold);
      this.fire('talkstart', { by: by });
    },
    end: function (name, detail) {
      clearTimeout(this.limit);
      detail.ms = Date.now() - this.at;
      this.release();
      this.show('idle');
      this.fire(name, detail);
    },
    release: function () {
      var p = this.press; this.press = null;
      if (p) this.spent = p.id; // still down, perhaps: its click is not a tap
      if (p && p.target.hasPointerCapture && p.target.hasPointerCapture(p.id)) p.target.releasePointerCapture(p.id);
    },
    tap: function (by) { if (this.state !== 'idle') this.show('idle'); this.fire('tap', { by: by }); },
    cancel: function (reason) { if (held(this.state)) this.end('talkcancel', { by: this.by, reason: reason || 'interrupted' }); else this.release(); },

    // ---------- the lock ----------
    lock: function (by) {
      if (this.gone || !this.o.lock || on(this.state)) return;
      if (held(this.state)) { // what was said while holding is dropped
        clearTimeout(this.limit); this.release();
        this.fire('talkcancel', { by: this.by, reason: 'lock', ms: Date.now() - this.at });
      }
      this.show('starting');
      this.fire('listenstart', { by: by });
    },
    stopListening: function (reason, info) {
      var was = on(this.state);
      if (held(this.state)) this.cancel();
      this.show('off', Object.assign({}, info, { reason: reason }));
      if (was) this.fire('listenstop', { reason: reason });
    },

    /** A "Keep listening" button anywhere else, usually first in the panel a tap opens. It says Stop while on, and hides when not offered. */
    keep: function (el) {
      if (typeof el === 'string') el = doc.querySelector(el);
      if (!el) return null;
      if (el.__calmKeep) return el.__calmKeep;
      var self = this, shown = '', ask = el.closest('.calm-ask');
      function draw() {
        var live = on(self.state), now = self.word(live ? 'stop' : 'keep');
        el.hidden = !self.o.lock;
        el.toggleAttribute('data-on', live);
        if (shown === now) return;
        shown = now;
        el.innerHTML = Calm.icon(live ? 'mic-off' : 'audio-lines') + '<span>' + esc(now) + '</span>' +
          (!live && self.o.keys && self.o.lockKey ? '<span class="calm-talk-keep__keys" aria-hidden="true"><kbd>Space</kbd>+<kbd>' + esc(self.o.lockKey.toUpperCase()) + '</kbd></span>' : '');
      }
      function click() {
        if (on(self.state)) self.stopListening('person'); else self.lock('lock');
        if (ask && ask.contains(doc.activeElement)) doc.activeElement.blur(); // the panel under an ask box closes, and Esc and Space are the button's again
      }
      function stay(e) { e.preventDefault(); } // Safari: pressing a button would close a panel that is open by focus
      function away(e) { if (e.key === 'Escape' && !e.defaultPrevented && !on(self.state) && ask.contains(doc.activeElement)) { e.preventDefault(); doc.activeElement.blur(); } }
      el.classList.add('calm-talk-keep'); if (!el.getAttribute('type')) el.setAttribute('type', 'button');
      el.addEventListener('click', click); el.addEventListener('mousedown', stay); if (ask) ask.addEventListener('keydown', away);
      var k = { draw: draw }; this.keeps.push(k); draw();
      el.__calmKeep = function () {
        el.removeEventListener('click', click); el.removeEventListener('mousedown', stay); if (ask) ask.removeEventListener('keydown', away);
        self.keeps = self.keeps.filter(function (x) { return x !== k; });
        el.innerHTML = ''; el.hidden = false; el.removeAttribute('data-on'); delete el.__calmKeep;
      };
      k.undo = el.__calmKeep;
      return el.__calmKeep;
    },

    // ---------- pointer ----------
    down: function (e) {
      if (this.press || e.button || e.isPrimary === false || held(this.state)) return;
      this.swallow = 0; this.spent = null;
      this.press = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', target: e.target, stop: on(this.state) };
      try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
      if (!this.press.stop) this.begin(this.press.touch ? 'touch' : 'mouse');
    },
    read: function (e) {
      var p = this.press, dx = e.clientX - p.x, dy = e.clientY - p.y, toward = this.top() ? dy : -dy;
      if (this.o.lock && p.touch && toward >= LOCK_PX && toward > Math.abs(dx)) return 'armed';
      return Math.sqrt(dx * dx + dy * dy) > AWAY_PX ? 'cancelling' : 'holding';
    },
    move: function (e) {
      if (!this.press || e.pointerId !== this.press.id || this.press.stop) return;
      var s = this.read(e); if (s !== this.state && held(this.state)) this.show(s);
    },
    up: function (e) {
      var p = this.press;
      if (!p && e.pointerId === this.spent) { this.spent = null; this.swallow = Date.now(); return; }
      if (!p || e.pointerId !== p.id) return;
      this.swallow = Date.now();
      this.spent = null;
      var s = this.read(e); // the last word is where the finger lifts: a fast flick may have sent no moves
      if (p.stop) { this.release(); if (s !== 'cancelling') this.stopListening('person'); return; }
      if (s === 'armed') this.lock('swipe');
      else if (s === 'cancelling') this.cancel('away');
      else if (Date.now() - this.at < TAP_MS) { this.cancel('tap'); this.tap(p.touch ? 'touch' : 'mouse'); }
      else this.end('talkend', { by: this.by, reason: 'release' });
    },

    // ---------- keyboard ----------
    keydown: function (e) {
      var k = e.key;
      if (e.code === 'Space' && this.space) return e.preventDefault(); // still down: no scrolling, no repeats
      if (e.defaultPrevented || !onScreen(this.el)) return;
      var mods = e.ctrlKey || e.metaKey || e.altKey, t = e.target, mine = t.closest && t.closest('.calm-talk__button') && this.el.contains(t);
      if (e.code === 'Space' && !mods && !e.shiftKey && !e.repeat && !this.press) {
        if (!mine && (!this.o.keys || on(this.state) || (t.closest && t.closest(OWN_SPACE)) || doc.querySelector('dialog[open]'))) return;
        e.preventDefault(); this.space = true; this.mine = !!mine;
        if (on(this.state)) this.stopListening('person'); else this.begin(mine ? 'key' : 'space');
      } else if (held(this.state) && this.o.lock && this.o.lockKey && !mods && !e.repeat && k && k.toLowerCase() === this.o.lockKey) {
        e.preventDefault(); this.lock('key');
      } else if (k === 'Escape' && !e.repeat) {
        if (held(this.state)) { e.preventDefault(); this.swallow = Date.now(); this.cancel('escape'); }
        else if (this.state !== 'idle' && !this.covered()) {
          e.preventDefault();
          if (on(this.state)) this.stopListening('person'); else this.show('idle');
        }
      }
    },
    keyup: function (e) {
      if (e.code !== 'Space' || !this.space) return;
      e.preventDefault(); this.space = false; // also stops the browser's own click on a focused button
      if (!held(this.state) || this.press) return;
      if (Date.now() - this.at < TAP_MS) { this.cancel('tap'); if (this.mine) this.tap('key'); }
      else this.end('talkend', { by: this.by, reason: 'release' });
    },
    /** Something else on screen is waiting for Escape: a dialog, an open menu or a dropdown list. */
    covered: function () {
      var d = doc.querySelector('dialog[open], .calm-menu:popover-open'), a = doc.activeElement;
      return !!(d && !d.contains(this.el)) || !!(a && a.getAttribute('aria-expanded') === 'true');
    },

    // ---------- for the app ----------
    update: function (options) {
      if (this.gone) return this.api;
      var lock = this.o.lock;
      for (var k in options) if (options[k] !== undefined) this.o[k] = options[k];
      if (lock && !this.o.lock && this.state === 'armed') this.state = 'holding';
      this.render();
      return this.api;
    },
    listening: function () {
      if (!on(this.state)) return; // the person already turned it off
      var self = this;
      this.show('listening', { fresh: true });
      this.timer = setTimeout(function () { if (self.state === 'listening') self.show('listening'); }, SEEN_MS);
    },
    recognised: function (text) {
      if (held(this.state)) return;
      var self = this, back = on(this.state) ? 'listening' : 'idle';
      this.show(back, { heard: text });
      this.timer = setTimeout(function () { self.show(back); }, RECOGNISED_MS);
    },
    destroy: function () {
      if (this.gone) return;
      // Whatever is running ends first, while the app can still hear it: otherwise the microphone would stay on.
      this.gone = true;
      var s = this.state; this.state = 'idle';
      if (held(s)) this.fire('talkcancel', { by: this.by, reason: 'interrupted', ms: Date.now() - this.at });
      else if (on(s)) this.fire('listenstop', { reason: 'removed' });
      clearTimeout(this.timer); clearTimeout(this.limit); this.release();
      this.off.forEach(function (f) { f(); }); this.keeps.slice().forEach(function (k) { k.undo(); });
      if (this.own) this.el.innerHTML = '';
      ['data-state', 'data-heard', 'data-reason', 'data-lock', 'data-rail'].forEach(function (a) { this.el.removeAttribute(a); }, this);
      delete this.el.__calmTalk;
    }
  };

  function talk(el, options) {
    if (typeof el === 'string') el = doc.querySelector(el);
    if (!el) return null;
    if (el.__calmTalk) return options ? el.__calmTalk.update(options) : el.__calmTalk;
    var t = new Talk(el, options);
    t.api = {
      el: el,
      get state() { return t.state; },
      lock: function () { t.lock('lock'); },
      keep: function (el) { return t.keep(el); },
      listening: function () { t.listening(); },
      recognised: function (text) { t.recognised(text); },
      stop: function (reason, info) { t.stopListening(reason || 'person', info); },
      cancel: function () { t.cancel(); },
      show: function (state, info) { t.show(state, info); },
      update: function (o) { return t.update(o || {}); },
      destroy: function () { t.destroy(); }
    };
    el.__calmTalk = t.api;
    return t.api;
  }
  Calm.talk = talk;

  Calm.use(function (root) {
    var list = [].slice.call(root.querySelectorAll ? root.querySelectorAll('.calm-talk') : []);
    if (root.nodeType === 1 && root.matches('.calm-talk')) list.push(root);
    list.forEach(function (el) { if (!el.__calmTalk && !Calm.managed(el)) talk(el, el.getAttribute('data-lock') === 'off' ? { lock: false } : undefined); });
    var keeps = [].slice.call(root.querySelectorAll ? root.querySelectorAll('[data-talk-keep]') : []);
    if (root.nodeType === 1 && root.matches('[data-talk-keep]')) keeps.push(root);
    keeps.forEach(function (el) {
      if (el.__calmKeep || Calm.managed(el)) return;
      var host = doc.querySelector(el.getAttribute('data-talk-keep') || '.calm-talk'); if (host && host.matches('.calm-talk')) talk(host).keep(el);
    });
  });
})(typeof window !== 'undefined' ? window : this);

/* CALMness board: dashboard cards people can move and size, for .calm-board[data-sizes].

   <div class="calm-board" data-sizes id="home">
     <a class="calm-card" data-card="flow" data-size="2x2" data-max="3x3" data-kinds="Bars, Lines" href="/flow">
       <span class="calm-card__head"><span class="calm-card__title">Money in and out</span><i data-icon="chevron-right"></i></span>
       <span class="calm-board__figure"><b>$1,510</b><span>more in than out</span></span>
       <div class="calm-board__chart" data-when="small">…sparkline…</div>
       <div class="calm-board__chart" data-when="Bars">…bar chart…</div>
     </a>
   </div>
   <button data-board-arrange="#home">Arrange</button>  <button data-board-reset="#home" hidden>Reset</button>

   The layout is the app's to keep: calm:layout carries it after every change, and set() gives it back. Nothing is stored here.
   While arranging, each card is inert and a sheet over it holds its tools. The sheets are siblings of the cards, because a card
   that is a link can't hold buttons. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm; if (!doc || !Calm) return;
  var GRIP = '<svg class="calm-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
  var EASE = 'cubic-bezier(.2, .8, .2, 1)';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var emit = function (el, type, detail) { el.dispatchEvent(new CustomEvent('calm:' + type, { bubbles: true, detail: detail })); };
  var say = function (t) { if (Calm.voice) Calm.voice.announce(t); };
  /** "3x2" → [3, 2], held between 1 and 3. */
  function pair(s, or) { var m = /^\s*([1-3])\s*x\s*([1-3])\s*$/.exec(s || ''); return m ? [+m[1], +m[2]] : or; }

  function board(el, o) {
    if (typeof el === 'string') el = doc.querySelector(el);
    if (!el) return null;
    if (el.__calmBoard) { if (o && o.layout) el.__calmBoard.set(o.layout); return el.__calmBoard; }
    o = o || {}; el.setAttribute('data-sizes', '');
    var on = false, held = null, chosen = null, pick = null, picked = null, hint = null, learnt = o.hint === false || el.hasAttribute('data-no-hint'), dropped = false, rest = [];

    // ---------- cards ----------
    function cards() { return [].filter.call(el.children, function (c) { return c.hasAttribute('data-card'); }); }
    function id(c) { return c.getAttribute('data-card'); }
    function find(x) { return cards().filter(function (c) { return id(c) === x; })[0] || null; }
    function name(c) { var t = c.querySelector('.calm-card__title') || c.firstElementChild; return c.getAttribute('data-label') || (t ? t.textContent.trim() : '') || id(c); }
    function size(c) { return pair(c.getAttribute('data-size'), [1, 1]); }
    function max(c) { return pair(c.getAttribute('data-max'), [3, 3]); }
    function min(c) { return pair(c.getAttribute('data-min'), [1, 1]); }
    function kinds(c) { return (c.getAttribute('data-kinds') || '').split(',').map(function (k) { return k.trim(); }).filter(Boolean); }
    function kind(c) { var all = kinds(c), k = c.getAttribute('data-kind'); return all.indexOf(k) >= 0 ? k : all[0] || ''; }
    function read(c) { var s = size(c), e = { id: id(c), w: s[0], h: s[1] }; if (kinds(c).length) e.kind = kind(c); return e; }
    /** Show the parts that suit this size: data-when is "small" (1 × 1), "big", or the name of a kind. */
    function suit(c, still) {
      var s = size(c), big = s[0] * s[1] > 1, k = kind(c), key = s.join('x') + k; if (!c.hasAttribute('data-size')) c.setAttribute('data-size', '1x1');
      if (c.__calmKey === key) return; var first = c.__calmKey === undefined; c.__calmKey = key;
      c.querySelectorAll('[data-when]').forEach(function (p) {
        var w = p.getAttribute('data-when'), show = w === 'small' ? !big : w === 'big' ? big : big && w === k; if (p.hidden === !show) return; p.hidden = !show;
        if (show && !first) { Calm.init(p); [].forEach.call(p.querySelectorAll('.calm-chart'), function (h) { if (h._calmChart) h._calmChart.still(); }); }
      });
      emit(c, 'card', read(c));
      if (!first && !still && c.animate && !Calm.reduced.matches) c.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    }

    // ---------- layout ----------
    function current() { // entries for cards that aren't here now keep their place, so a hidden card comes back where it was
      var list = cards().map(read); rest.forEach(function (r) { if (!find(r.entry.id)) list.splice(Math.min(r.at, list.length), 0, r.entry); }); return list;
    }
    function order(list) {
      var at = cards()[0]; list.forEach(function (c) { if (c !== at) el.insertBefore(c, at); else do { at = at.nextElementSibling; } while (at && !at.hasAttribute('data-card')); });
    }
    function put(layout) {
      var left = cards(), list = []; rest = [];
      (layout || []).forEach(function (e, i) {
        var c = e && find(e.id); if (!c) { if (e && e.id) rest.push({ at: i, entry: e }); return; } if (left.indexOf(c) < 0) return; left.splice(left.indexOf(c), 1); list.push(c);
        fit(c, e.w, e.h); if (e.kind && kinds(c).indexOf(e.kind) >= 0) c.setAttribute('data-kind', e.kind);
      });
      order(list.concat(left)); cards().forEach(function (c) { suit(c); }); lay();
    }
    function fit(c, w, h) { var a = max(c), b = min(c), s = size(c), lim = function (v, i) { return Math.max(b[i], Math.min(a[i], +v || s[i])); }; c.setAttribute('data-size', lim(w, 0) + 'x' + lim(h, 1)); }
    /** Everything that changes place glides there from where it is on screen now, even halfway through another move. */
    function glide(act) {
      var o0 = el.getBoundingClientRect(), was = cards().map(function (c) { var r = c.getBoundingClientRect(); return [c, r.left - o0.left, r.top - o0.top]; });
      act(); lay(); if (Calm.reduced.matches || !el.animate) return;
      var o1 = el.getBoundingClientRect(), k = zoom();
      was.forEach(function (w) {
        var c = w[0]; if (c === held || !c.isConnected) return; if (c.__glide) c.__glide.forEach(function (a) { a.cancel(); });
        var r = c.getBoundingClientRect(), dx = (w[1] - r.left + o1.left) / k, dy = (w[2] - r.top + o1.top) / k; if (Math.abs(dx) + Math.abs(dy) < 1) { c.__glide = null; return; }
        c.__glide = [c, c.__tool].filter(Boolean).map(function (n) { return n.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0 0' }], { duration: 220, easing: EASE }); });
      });
    }
    function zoom() { return el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1; }
    /** A change the person made: glide, tell the app, and offer Undo. */
    function change(what, c, title, act) {
      var was = current(); glide(act); var now = current(); if (JSON.stringify(was) === JSON.stringify(now)) return false;
      done(what, c, title, was); return true;
    }
    function done(what, c, title, was) {
      if (hint) { hint.remove(); hint = null; } learnt = true;
      emit(el, 'layout', { layout: current(), id: c ? id(c) : null, change: what }); say(title);
      Calm.toast({ id: 'calm-board', icon: 'undo-2', title: title, undo: function () { shut(); choose(null); glide(function () { put(was); }); tools(); emit(el, 'layout', { layout: current(), id: c ? id(c) : null, change: 'undo' }); } });
    }

    // ---------- tools ----------
    function tools() {
      if (!on) return; var focus = doc.activeElement;
      cards().forEach(function (c) {
        var t = c.__tool, s = size(c), n = esc(name(c));
        if (!t) {
          t = c.__tool = doc.createElement('div'); t.className = 'calm-board__tools'; t.__card = c;
          t.innerHTML = '<div><button type="button" class="calm-board__size" aria-haspopup="dialog"></button><button type="button" class="calm-board__grip">' + GRIP + '</button></div>';
        }
        var b = t.querySelector('.calm-board__size'), g = t.querySelector('.calm-board__grip'), m = max(c), low = min(c);
        b.hidden = m[0] === low[0] && m[1] === low[1] && kinds(c).length < 2;
        b.innerHTML = s[0] + ' × ' + s[1] + Calm.icon('chevron-down'); b.setAttribute('aria-label', 'Size of ' + name(c) + ', ' + s[0] + ' wide, ' + s[1] + ' high'); g.setAttribute('aria-label', 'Move ' + name(c)); g.setAttribute('title', 'Drag to move, or press for arrows');
        if (c.nextElementSibling !== t) c.insertAdjacentElement('afterend', t); c.inert = true;
      });
      [].forEach.call(el.querySelectorAll(':scope > .calm-board__tools'), function (t) { if (t.__card.parentNode !== el) t.remove(); });
      if (focus && focus !== doc.activeElement && el.contains(focus)) focus.focus({ preventScroll: true });
      lay();
    }
    function lay() { if (on) cards().forEach(function (c) { var t = c.__tool; if (!t) return; t.style.left = c.offsetLeft + 'px'; t.style.top = c.offsetTop + 'px'; t.style.width = c.offsetWidth + 'px'; t.style.height = c.offsetHeight + 'px'; }); }
    function choose(c) {
      if (chosen && chosen.__tool) { chosen.__tool.removeAttribute('data-chosen'); chosen.__tool.querySelectorAll('.calm-board__step').forEach(function (b) { b.remove(); }); }
      chosen = c; if (!c || !c.__tool) return;
      var all = cards(), i = all.indexOf(c), n = esc(name(c)), b = function (by, word, icon, off) { return '<button type="button" class="calm-board__step" data-by="' + by + '" aria-label="Move ' + n + ' ' + word + '" title="Move ' + word + '"' + (off ? ' disabled' : '') + '>' + Calm.icon(icon) + '</button>'; };
      c.__tool.setAttribute('data-chosen', ''); c.__tool.firstChild.insertAdjacentHTML('afterbegin', b(-1, 'earlier', 'arrow-left', i < 1) + b(1, 'later', 'arrow-right', i === all.length - 1));
    }
    /** One place earlier or later. Cards fill gaps, so keep going until something can be seen to move. */
    function step(c, by) {
      var all = cards(), from = all.indexOf(c), to = from, spot = function () { return cards().map(function (x) { return id(x) + x.offsetLeft + ',' + x.offsetTop; }).sort().join(); };
      if (from + by < 0 || from + by >= all.length) return false;
      var moved = change('move', c, 'Moved ' + name(c), function () { var was = spot(); do { to += by; var list = all.filter(function (x) { return x !== c; }); list.splice(to, 0, c); order(list); } while (spot() === was && to + by >= 0 && to + by < all.length); });
      tools(); return moved;
    }
    function resize(c, w, h) { var k = change('size', c, 'Resized ' + name(c), function () { fit(c, w, h); suit(c); }); tools(); return k; }
    function swap(c, k) { var r = change('kind', c, 'Changed ' + name(c), function () { c.setAttribute('data-kind', k); suit(c); }); tools(); return r; }

    // ---------- the size picker ----------
    function shut() { if (pick && pick.matches(':popover-open')) pick.hidePopover(); picked = null; }
    function fill() {
      var c = picked, s = size(c), a = max(c), b = min(c), cells = '', all = kinds(c), k = kind(c);
      for (var h = 1; h < 4; h++) for (var w = 1; w < 4; w++) cells += '<button type="button" data-w="' + w + '" data-h="' + h + '" aria-label="' + w + ' wide, ' + h + ' high" aria-pressed="' + (w === s[0] && h === s[1]) + '"' + (w <= s[0] && h <= s[1] ? ' data-in' : '') + (w > a[0] || h > a[1] || w < b[0] || h < b[1] ? ' disabled' : '') + '></button>';
      pick.setAttribute('aria-label', 'Size of ' + name(c));
      pick.innerHTML = '<strong>' + s[0] + ' wide × ' + s[1] + ' high</strong><div class="calm-board__cells">' + cells + '</div>' + (a[0] * a[1] < 9 ? '<span>Bigger adds nothing to this card.</span>' : '') +
        (all.length > 1 && s[0] * s[1] > 1 ? '<div class="calm-board__kinds" role="group" aria-label="Chart">' + all.map(function (x) { return '<button type="button" data-kind="' + esc(x) + '" aria-pressed="' + (x === k) + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '');
    }
    function spot() {
      if (!picked) return; var o0 = el.getBoundingClientRect(), z = zoom(), c = picked, right = o0.left + (c.offsetLeft + c.offsetWidth) * z - 8, top = o0.top + c.offsetTop * z + 46, h = pick.offsetHeight, w = pick.offsetWidth;
      pick.style.left = Math.max(8, Math.min(global.innerWidth - w - 8, right - w)) + 'px'; pick.style.top = Math.max(8, Math.min(global.innerHeight - h - 8, top)) + 'px';
    }
    function show(c) {
      if (!pick) {
        pick = doc.createElement('div'); pick.className = 'calm-board__pick'; pick.setAttribute('popover', ''); pick.setAttribute('role', 'dialog'); el.appendChild(pick);
        pick.addEventListener('pointerover', function (e) { var b = e.target.closest('[data-w]'); if (b && !b.disabled) hover(+b.getAttribute('data-w'), +b.getAttribute('data-h')); });
        pick.addEventListener('pointerleave', function () { if (picked) { var s = size(picked); hover(s[0], s[1]); } });
        pick.addEventListener('click', function (e) {
          var b = e.target.closest('button'), c0 = picked; if (!b || !c0) return; var w = b.getAttribute('data-w'), sel = w ? '[data-w="' + w + '"][data-h="' + b.getAttribute('data-h') + '"]' : '[data-kind="' + b.getAttribute('data-kind').replace(/["\\]/g, '\\$&') + '"]';
          if (w) resize(c0, +w, +b.getAttribute('data-h')); else swap(c0, b.getAttribute('data-kind'));
          fill(); spot(); var f = pick.querySelector(sel); if (f) f.focus({ preventScroll: true });
        });
        pick.addEventListener('keydown', function (e) {
          var b = e.target.closest('[data-w]'), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key]; if (!b || !d) return; e.preventDefault(); e.stopPropagation();
          var all = [].slice.call(pick.querySelectorAll('[data-w]')), i = all.indexOf(b), n = i + d; if (n < 0 || n > 8 || (Math.abs(d) === 1 && Math.floor(n / 3) !== Math.floor(i / 3)) || all[n].disabled) return; all[n].focus();
        });
        pick.addEventListener('focusin', function (e) { var b = e.target.closest('[data-w]'); if (b) hover(+b.getAttribute('data-w'), +b.getAttribute('data-h')); });
        pick.addEventListener('toggle', function (e) { if (e.newState === 'closed') picked = null; });
      }
      picked = c; choose(null); fill(); pick.showPopover(); spot(); var f = pick.querySelector('[aria-pressed="true"]'); if (f) f.focus({ preventScroll: true });
    }
    function hover(w, h) { pick.querySelectorAll('[data-w]').forEach(function (q) { q.toggleAttribute('data-in', +q.getAttribute('data-w') <= w && +q.getAttribute('data-h') <= h); }); pick.querySelector('strong').textContent = w + ' wide × ' + h + ' high'; }

    // ---------- dragging ----------
    function scroller() { for (var n = el.parentElement; n && n !== doc.body && n !== doc.documentElement; n = n.parentElement) if (/(auto|scroll)/.test(global.getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight) return n; return doc.scrollingElement || doc.documentElement; }
    function down(e) {
      dropped = false; if (!on || held || e.button) return;
      var t = e.target.closest('.calm-board__tools'), g = e.target.closest('.calm-board__grip'); if (!t || (!g && (e.pointerType !== 'mouse' || e.target.closest('button')))) return; // a finger off the handle scrolls
      if (!g) e.preventDefault();
      var c = t.__card, r = c.getBoundingClientRect(), k = zoom(), gx = (e.clientX - r.left) / k, gy = (e.clientY - r.top) / k, x0 = e.clientX, y0 = e.clientY, px = x0, py = y0, was = null, start = null, last = null, raf = 0, box = null;
      function paint() {
        raf = global.requestAnimationFrame(paint);
        var root = box === doc.scrollingElement || box === doc.documentElement, v = root ? { top: 0, bottom: global.innerHeight } : box.getBoundingClientRect(), near = py < v.top + 64 ? py - v.top - 64 : py > v.bottom - 64 ? py - v.bottom + 64 : 0;
        if (near) box.scrollTop += Math.max(-18, Math.min(18, near / 3));
        follow();
      }
      function follow() {
        var o0 = el.getBoundingClientRect(), cx = (px - o0.left) / k - gx, cy = (py - o0.top) / k - gy, mx = cx + c.offsetWidth / 2, my = cy + c.offsetHeight / 2, hit = null;
        // Its own centre, against where each other card rests (not where it is mid-glide), so nothing flickers back and forth.
        cards().forEach(function (q) { if (q !== c && mx > q.offsetLeft + q.offsetWidth * .2 && mx < q.offsetLeft + q.offsetWidth * .8 && my > q.offsetTop + q.offsetHeight * .2 && my < q.offsetTop + q.offsetHeight * .8) hit = q; });
        if (hit && hit !== last) glide(function () { var all = cards(), to = all.indexOf(hit), list = all.filter(function (q) { return q !== c; }); list.splice(to, 0, c); order(list); });
        last = hit;
        [c, c.__tool].forEach(function (n) { n.style.translate = (cx - c.offsetLeft) + 'px ' + (cy - c.offsetTop) + 'px'; });
      }
      function move(ev) {
        if (ev.pointerId !== e.pointerId) return; px = ev.clientX; py = ev.clientY; if (held || Math.hypot(px - x0, py - y0) < 6) return;
        held = c; was = current(); start = cards(); box = scroller(); shut(); choose(null); if (c.__glide) c.__glide.forEach(function (a) { a.cancel(); });
        [c, c.__tool].forEach(function (n) { n.setAttribute('data-lift', ''); }); el.setAttribute('data-dragging', ''); paint();
      }
      function key(ev) { if (ev.key === 'Escape' && held) { ev.preventDefault(); ev.stopImmediatePropagation(); glide(function () { order(start); }); end(ev); } }
      function end(ev) {
        if (ev.pointerId !== undefined && ev.pointerId !== e.pointerId) return;
        doc.removeEventListener('pointermove', move); doc.removeEventListener('pointerup', end); doc.removeEventListener('pointercancel', end); doc.removeEventListener('keydown', key, true); stop = null;
        if (!held) return; global.cancelAnimationFrame(raf); if (ev.type === 'pointerup') follow(); dropped = true; setTimeout(function () { dropped = false; }, 60);
        glideHome(); if (JSON.stringify(was) !== JSON.stringify(current())) done('move', c, 'Moved ' + name(c), was); tools();
      }
      /** Letting go never jumps: it glides from where it was dropped. */
      function glideHome() {
        var from = c.style.translate; held = null; el.removeAttribute('data-dragging'); lay();
        [c, c.__tool].forEach(function (n) { n.style.translate = ''; if (Calm.reduced.matches || !n.animate || !from) { n.removeAttribute('data-lift'); return; } var a = n.animate([{ translate: from }, { translate: '0 0' }], { duration: 220, easing: EASE }), off = function () { n.removeAttribute('data-lift'); }; a.onfinish = off; a.oncancel = off; });
      }
      stop = end; doc.addEventListener('pointermove', move); doc.addEventListener('pointerup', end); doc.addEventListener('pointercancel', end); doc.addEventListener('keydown', key, true);
    }
    var stop = null;

    function click(e) {
      var t = e.target.closest('.calm-board__tools'); if (!t) return; if (dropped && e.detail) { e.preventDefault(); return; }
      var c = t.__card, by = e.target.closest('.calm-board__step');
      if (by) { var d = +by.getAttribute('data-by'); step(c, d); choose(c); (t.querySelector('[data-by="' + d + '"]:not([disabled])') || t.querySelector('.calm-board__step:not([disabled])') || t.querySelector('.calm-board__grip')).focus({ preventScroll: true }); t.scrollIntoView({ block: 'nearest' }); return; }
      if (e.target.closest('.calm-board__grip')) { choose(chosen === c ? null : c); return; }
      if (e.target.closest('.calm-board__size')) show(c);
    }
    function keys(e) {
      if (!on) return; var t = e.target.closest('.calm-board__tools'), c = t && t.__card, dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, dy = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0;
      if (e.key === 'Escape' && t) { e.preventDefault(); if (chosen) { choose(null); t.querySelector('.calm-board__grip').focus(); } else arrange(false); return; }
      if (!c || !(dx || dy)) return; e.preventDefault();
      if (e.target.closest('.calm-board__size')) { var s = size(c), a = max(c), b = min(c), w = s[0] + dx, h = s[1] + dy; if (w <= a[0] && w >= b[0] && h <= a[1] && h >= b[1]) resize(c, w, h); return; }
      var f = doc.activeElement; step(c, dx || dy); if (chosen) choose(c); (f.isConnected ? f : t.querySelector('.calm-board__grip')).focus({ preventScroll: true }); t.scrollIntoView({ block: 'nearest' });
    }

    // ---------- the mode ----------
    function buttons() {
      doc.querySelectorAll('[data-board-arrange], [data-board-reset]').forEach(function (b) {
        var reset = b.hasAttribute('data-board-reset'), sel = b.getAttribute(reset ? 'data-board-reset' : 'data-board-arrange'); if (target(sel) !== el) return;
        if (reset) { b.hidden = !on; if (!b.textContent.trim()) b.textContent = 'Reset'; } else if (b.__calmFill || /^(Arrange)?$/.test(b.textContent.trim())) { b.__calmFill = true; b.textContent = on ? 'Done' : 'Arrange'; }
      });
    }
    function arrange(want) {
      if (want === undefined) return on; want = !!want; if (want === on) return on;
      if (held && stop) stop({ type: 'pointercancel' }); var inside = el.contains(doc.activeElement); on = want; el.toggleAttribute('data-arranging', on);
      if (on) { tools(); if (!learnt && !hint) { hint = doc.createElement('p'); hint.className = 'calm-board__hint'; hint.textContent = el.clientWidth < 640 ? 'Drag the handle to move a card.' : 'Drag a card to move it. Press its size to change it.'; /* sizes are hidden on a narrow board */ el.insertAdjacentElement('beforebegin', hint); lay(); } }
      else { shut(); choose(null); if (hint) { hint.remove(); hint = null; } cards().forEach(function (c) { c.inert = false; if (c.__tool) { c.__tool.remove(); c.__tool = null; } }); if (inside) { var b = [].filter.call(doc.querySelectorAll('[data-board-arrange]'), function (x) { return target(x.getAttribute('data-board-arrange')) === el; })[0]; if (b) b.focus(); } }
      buttons(); emit(el, 'arrange', { on: on }); say(on ? 'Arranging cards' : 'Done arranging'); return on;
    }
    function reset() { shut(); choose(null); var r = change('reset', null, 'Back to the original layout', function () { put(first); }); tools(); return r; }

    // ---------- keeping up with the page ----------
    function sync() { if (held) return; cards().forEach(function (c) { suit(c); }); tools(); lay(); }
    var ro = global.ResizeObserver ? new ResizeObserver(function () { lay(); spot(); }) : null, mo = null;
    cards().forEach(function (c) { suit(c, true); }); var first = (o.defaults || cards().map(read)).slice();
    if (o.layout) put(o.layout);
    el.addEventListener('pointerdown', down); el.addEventListener('click', click); el.addEventListener('keydown', keys); global.addEventListener('scroll', spot, true); if (ro) ro.observe(el);
    if (global.MutationObserver) { // a framework drew the cards again, added one, or changed a size
      mo = new MutationObserver(function (ms) { if (ms.some(function (m) { return m.type === 'childList' ? m.target === el && [].some.call(m.addedNodes, isCard) || m.target === el && [].some.call(m.removedNodes, isCard) : m.target.parentNode === el && m.target.hasAttribute('data-card'); })) sync(); });
      mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-size', 'data-kind', 'data-kinds', 'data-max', 'data-min'] });
    }
    function isCard(n) { return n.nodeType === 1 && n.hasAttribute('data-card'); }
    buttons();
    return el.__calmBoard = {
      el: el, arrange: arrange, layout: current, reset: reset, buttons: buttons,
      set: function (layout) { glide(function () { put(layout); }); tools(); },
      destroy: function () { arrange(false); el.removeEventListener('pointerdown', down); el.removeEventListener('click', click); el.removeEventListener('keydown', keys); global.removeEventListener('scroll', spot, true); if (ro) ro.disconnect(); if (mo) mo.disconnect(); if (pick) pick.remove(); cards().forEach(function (c) { delete c.__calmKey; }); delete el.__calmBoard; }
    };
  }
  function target(sel) { try { return sel ? doc.querySelector(sel) : null; } catch (e) { return null; } }

  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-board-arrange], [data-board-reset]'); if (!b) return;
    var reset = b.hasAttribute('data-board-reset'), el = target(b.getAttribute(reset ? 'data-board-reset' : 'data-board-arrange')), x = el && el.__calmBoard; if (!x) return;
    if (reset) x.reset(); else x.arrange(!x.arrange());
  });
  Calm.board = board;
  Calm.use(function (root) {
    var all = [].slice.call(root.querySelectorAll ? root.querySelectorAll('.calm-board[data-sizes]') : []); if (root.nodeType === 1 && root.matches('.calm-board[data-sizes]')) all.push(root);
    all.forEach(function (el) { if (!el.__calmBoard && !Calm.managed(el)) board(el); });
    var late = root.nodeType === 1 && (root.matches('[data-board-arrange], [data-board-reset]') ? [root] : root.querySelectorAll('[data-board-arrange], [data-board-reset]'));
    [].forEach.call(late || [], function (b) { var el = target(b.getAttribute('data-board-arrange') || b.getAttribute('data-board-reset')); if (el && el.__calmBoard) el.__calmBoard.buttons(); });
  });
})(typeof window !== 'undefined' ? window : this);

/* CALMness forms and states: notices, forms, password reveal, upload.
   - .calm-notice: a message that stays in the page. data-calm-offline shows one only while the device is offline.
   - form.calm-form: says what needs fixing next to each field and in one summary, keeps track of unsaved changes.
   - input[type=password] in a field gets a show/hide button; .calm-upload takes files by click, drop or paste.
   Needs calmness.js. */
(function (global) {
  'use strict';
  var doc = global.document, Calm = global.Calm;
  if (!doc || !Calm) return;
  var DONE = '__calmForm', uid = 0;
  function once(el, key) { el[DONE] = el[DONE] || {}; if (el[DONE][key]) return false; el[DONE][key] = true; return true; }
  function $$(root, sel) {
    var list = [].slice.call((root.querySelectorAll ? root : doc).querySelectorAll(sel)); if (root.nodeType === 1 && root.matches(sel)) list.unshift(root);
    return list.filter(function (el) { return !Calm.managed(el); });
  }
  function emit(el, name, detail) { el.dispatchEvent(new CustomEvent('calm:' + name, { bubbles: true, detail: detail })); }
  function make(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function hintButton(cls, name, ic) { var b = make('button', cls); b.type = 'button'; b.setAttribute('aria-label', name); b.setAttribute('data-calm-tip', name); b.innerHTML = Calm.icon(ic); return b; }

  // ---------- notice ----------
  var ICON = { info: 'info', success: 'circle-check', warning: 'triangle-alert', danger: 'circle-alert' };
  function notices(root) {
    $$(root, '.calm-notice').forEach(function (n) {
      if (!once(n, 'notice')) return;
      if (!n.hasAttribute('role')) n.setAttribute('role', n.dataset.tone === 'danger' ? 'alert' : 'status');
      if (!n.querySelector(':scope > .calm-icon, :scope > i[data-icon]')) n.insertAdjacentHTML('afterbegin', Calm.icon(n.hasAttribute('data-calm-offline') ? 'wifi-off' : ICON[n.dataset.tone] || 'info'));
      n.addEventListener('click', function (e) { if (e.target.closest('[data-calm-dismiss]')) { n.hidden = true; emit(n, 'dismiss', { id: n.id }); } });
    });
    online();
  }
  function online() { [].forEach.call(doc.querySelectorAll('.calm-notice[data-calm-offline]'), function (n) { n.hidden = global.navigator.onLine !== false; }); }
  global.addEventListener('online', online); global.addEventListener('offline', online);

  // ---------- form ----------
  var KINDS = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea';
  function labelOf(c) {
    var g = c.type === 'radio' && c.closest('fieldset'), l = g ? g.querySelector('legend') : c.closest('.calm-field') && c.closest('.calm-field').querySelector('.calm-field__label') || c.labels && c.labels[0];
    return l ? [].map.call(l.childNodes, function (n) { return n.nodeType === 3 ? n.nodeValue : n.classList && n.classList.contains('calm-field__optional') ? '' : n.textContent; }).join('').trim() : c.getAttribute('aria-label') || c.name || 'This field';
  }
  function messageFor(c) {
    var v = c.validity, d = c.dataset; if (v.valid) return ''; var name = labelOf(c);
    if (v.customError) return c.validationMessage;
    if (v.valueMissing) return d.missing || (c.type === 'checkbox' ? 'Tick this to go on.' : c.type === 'radio' || c.tagName === 'SELECT' ? 'Choose one.' : 'Enter the ' + (/^[A-Z][a-z]/.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name) + '.');
    if (d.error) return d.error;
    if (v.rangeUnderflow) return 'Use ' + c.min + ' or more.'; if (v.rangeOverflow) return 'Use ' + c.max + ' or less.';
    if (v.tooShort) return 'Use at least ' + c.minLength + ' characters.'; if (v.typeMismatch && c.type === 'email') return 'Check the email address, for example name@example.com.';
    return c.validationMessage;
  }
  function Form(form) {
    var tried = false, summary = null, first, bar = form.querySelector('.calm-savebar'), self = this;
    form.noValidate = true;
    function controls() { return [].filter.call(form.querySelectorAll(KINDS), function (c) { return c.willValidate && !c.closest('.calm-combo__pop'); }); }
    function snap() { return JSON.stringify([].map.call(form.elements, function (c) { return !c.name && !c.id || c.type === 'file' ? 0 : /checkbox|radio/.test(c.type) ? c.checked : c.value; })); }
    function values() { var o = {}; new FormData(form).forEach(function (v, k) { if (k in o) o[k] = [].concat(o[k], v); else o[k] = v; }); return o; }
    function mark(c, text) {
      var box = c.closest('.calm-field') || c.closest('.calm-checks') || c.closest('.calm-upload'); if (!box) { if (text) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); return; }
      var err = box.querySelector(':scope > .calm-field__error');
      if (!text) { box.removeAttribute('data-invalid'); if (err) err.remove(); return; }
      if (!err) { err = make('span', 'calm-field__error'); box.appendChild(err); }
      if (err.textContent !== text) err.textContent = text; box.setAttribute('data-invalid', '');
    }
    function check() { var seen = [], bad = []; controls().forEach(function (c) { if (c.type === 'radio') { if (seen.indexOf(c.name) >= 0) return; seen.push(c.name); } var m = messageFor(c); mark(c, m); if (m) bad.push([c, m]); }); return bad; }
    function summarise(bad) {
      if (!bad.length) { if (summary) { summary.remove(); summary = null; } return; }
      if (!summary) { summary = make('div', 'calm-notice calm-form__summary'); summary.dataset.tone = 'danger'; summary.tabIndex = -1; form.prepend(summary); }
      summary.innerHTML = Calm.icon('circle-alert') + '<div class="calm-notice__text"><strong class="calm-notice__title"></strong><ul></ul></div>'; once(summary, 'notice'); summary.setAttribute('role', 'group');
      var title = summary.querySelector('strong'); title.id = title.id || 'calm-sum' + (++uid); title.textContent = bad.length === 1 ? 'One thing to fix' : bad.length + ' things to fix'; summary.setAttribute('aria-labelledby', title.id);
      bad.forEach(function (b) { var li = make('li'), a = make('button', 'calm-link', labelOf(b[0]) + ': ' + b[1]); a.type = 'button'; a.addEventListener('click', function () { b[0].focus(); }); li.appendChild(a); summary.querySelector('ul').appendChild(li); });
    }
    function dirty() { var d = snap() !== first; if (d !== form.hasAttribute('data-dirty')) { form.toggleAttribute('data-dirty', d); if (bar) bar.hidden = !d; emit(form, 'dirty', { dirty: d }); } return d; }
    form.addEventListener('submit', function (e) {
      e.preventDefault(); tried = true; var bad = check(); summarise(bad);
      if (bad.length) { if (bad.length === 1) bad[0][0].focus(); else summary.focus(); return; }
      emit(form, 'submit', { values: values(), form: form });
    });
    // Nothing is called wrong before the first try; after it, each field clears the moment it is right.
    form.addEventListener('input', function (e) { dirty(); if (tried && e.target.willValidate) { if (e.target.validity.customError) e.target.setCustomValidity(''); if (e.target.validity.valid) { mark(e.target, ''); if (summary) summarise(controls().map(function (c) { return [c, messageFor(c)]; }).filter(function (b, i, all) { return b[1] && !(b[0].type === 'radio' && all.slice(0, i).some(function (x) { return x[0].name === b[0].name; })); })); } } });
    form.addEventListener('change', dirty); form.addEventListener('calm:change', dirty);
    form.addEventListener('reset', function () { setTimeout(function () { tried = false; controls().forEach(function (c) { c.setCustomValidity(''); mark(c, ''); }); summarise([]); dirty(); }); });
    global.addEventListener('beforeunload', function (e) { if (form.isConnected && form.hasAttribute('data-guard') && form.hasAttribute('data-dirty')) e.preventDefault(); });
    self.dirty = dirty;
    self.saved = function () { first = snap(); tried = false; dirty(); };
    self.errors = function (map) { Object.keys(map || {}).forEach(function (k) { var c = form.elements[k]; c = c && c.length && !c.tagName ? c[0] : c; if (c) c.setCustomValidity(map[k]); }); tried = true; var bad = check(); summarise(bad); if (bad.length) bad.length === 1 ? bad[0][0].focus() : summary.focus(); };
    first = snap(); if (bar) bar.hidden = true;
  }
  function form(el) { el = typeof el === 'string' ? doc.querySelector(el) : el; if (!el) return null; return el.__calmFormApi || (el.__calmFormApi = new Form(el)); }
  Calm.form = form;

  // ---------- password ----------
  function passwords(root) {
    $$(root, '.calm-field__control > input[type="password"]').forEach(function (i) {
      if (!once(i, 'reveal') || i.hasAttribute('data-no-reveal')) return;
      var b = hintButton('calm-field__reveal', 'Show password', 'eye'); b.setAttribute('data-calm-voice', 'off'); i.insertAdjacentElement('afterend', b);
      function set(on) { i.type = on ? 'text' : 'password'; b.innerHTML = Calm.icon(on ? 'eye-off' : 'eye'); var n = on ? 'Hide password' : 'Show password'; b.setAttribute('aria-label', n); b.setAttribute('data-calm-tip', n); }
      b.addEventListener('click', function (e) { e.preventDefault(); set(i.type === 'password'); i.focus(); });
      if (i.form) i.form.addEventListener('submit', function () { set(false); }); // never left readable, and password managers see a password
    });
  }

  // ---------- upload ----------
  function size(n) { return n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + ' KB' : (n / 1e6).toFixed(1) + ' MB'; }
  function accepts(input, f) { var a = input.accept; return !a || a.split(',').some(function (t) { t = t.trim().toLowerCase(); return t.charAt(0) === '.' ? f.name.toLowerCase().slice(-t.length) === t : t.slice(-2) === '/*' ? f.type.indexOf(t.slice(0, -1)) === 0 : f.type === t; }); }
  function uploads(root) {
    $$(root, '.calm-upload').forEach(function (u) {
      var input = u.querySelector('input[type="file"]'); if (!input || !once(u, 'upload')) return;
      var list = u.querySelector('.calm-upload__list') || u.appendChild(make('ul', 'calm-upload__list')), files = [], max = (+u.dataset.maxMb || 0) * 1e6;
      if (!u.querySelector('.calm-upload__drop > .calm-icon, .calm-upload__drop > i')) u.querySelector('.calm-upload__drop').insertAdjacentHTML('afterbegin', Calm.icon('upload'));
      function put() { try { var t = new DataTransfer(); files.forEach(function (f) { t.items.add(f); }); input.files = t.files; } catch (e) { /* older browsers: the event still carries the files */ } }
      function error(text) { var e = u.querySelector(':scope > .calm-field__error'); if (!text) { if (e) e.remove(); return; } if (!e) { e = make('span', 'calm-field__error'); e.setAttribute('role', 'alert'); u.insertBefore(e, list); } e.textContent = text; }
      function draw() {
        [].forEach.call(list.querySelectorAll('img'), function (i) { URL.revokeObjectURL(i.src); }); list.innerHTML = '';
        files.forEach(function (f, n) {
          var li = make('li', 'calm-upload__file'), t = make('span', 'calm-upload__thumb');
          if (/^image\/(?!svg|hei)/.test(f.type)) { var img = make('img'); img.alt = ''; img.src = URL.createObjectURL(f); t.appendChild(img); } else t.innerHTML = Calm.icon('file');
          var x = hintButton('calm-btn', 'Remove ' + f.name, 'x'); x.dataset.variant = 'ghost'; x.setAttribute('data-icon-only', '');
          x.addEventListener('click', function () { files.splice(n, 1); error(''); put(); draw(); tell(); var next = list.querySelectorAll('button')[Math.min(n, files.length - 1)] || input; next.focus(); });
          li.append(t, make('span', 'calm-upload__name', f.name), make('span', 'calm-upload__size', size(f.size)), x); list.appendChild(li);
        });
      }
      function tell() { emit(u, 'change', { files: files.slice() }); if (Calm.voice) Calm.voice.announce(files.length === 1 ? files[0].name + ' added' : files.length + ' files'); }
      function add(more) {
        var no = []; more = [].filter.call(more, function (f) { if (!accepts(input, f)) { no.push(f.name + " isn't a type this takes."); return false; } if (max && f.size > max) { no.push(f.name + ' is ' + size(f.size) + '. The limit is ' + u.dataset.maxMb + ' MB.'); return false; } return true; });
        error(no.join(' ')); if (!more.length) { put(); return; }
        files = input.multiple ? files.concat(more) : more.slice(0, 1); put(); draw(); tell();
      }
      input.addEventListener('change', function (e) { e.stopPropagation(); add(input.files); });
      ['dragenter', 'dragover'].forEach(function (t) { u.addEventListener(t, function (e) { e.preventDefault(); u.setAttribute('data-over', ''); }); });
      u.addEventListener('dragleave', function (e) { if (!u.contains(e.relatedTarget)) u.removeAttribute('data-over'); });
      u.addEventListener('drop', function (e) { e.preventDefault(); u.removeAttribute('data-over'); if (!input.disabled) add(e.dataTransfer.files); });
      u.addEventListener('paste', function (e) { if (e.clipboardData && e.clipboardData.files.length) { e.preventDefault(); add(e.clipboardData.files); } });
      u.addEventListener('calm:clear', function () { files = []; error(''); put(); draw(); });
    });
  }

  Calm.use(function (root) { notices(root); passwords(root); uploads(root); $$(root, 'form.calm-form').forEach(form); });
})(typeof window !== 'undefined' ? window : this);
