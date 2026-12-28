# Raw measurements — Stranded /map mobile audit (2026-09-16)

Method summary is in `../STRANDED-MAP-MOBILE-AUDIT-2026-09-16.md` §2.
Every block below is verbatim tool output from the live site; nothing here was edited.



---

## `measure.json` — static geometry at 360/390/430 (overflow, chrome rects, map-stage coverage, sub-44 targets, small text)

```
{
 "360": {
  "data": {
   "innerWidth": 360,
   "innerHeight": 800,
   "docScrollWidth": 360,
   "hScroll": false,
   "overflowers": [
    {
     "sel": "div[data-testid=map-toolbar].pointer-events-auto.no-print",
     "rect": [
      -2,
      267,
      364,
      72
     ],
     "text": "Fit to filtered sites"
    },
    {
     "sel": "div.map-toolbar-pill.flex.items-center",
     "rect": [
      -2,
      267,
      364,
      72
     ],
     "text": "Fit to filtered sites"
    }
   ],
   "chrome": [
    {
     "sel": "nav.nav-root.sticky.top-0",
     "rect": [
      0,
      0,
      360,
      56
     ],
     "z": "50",
     "pointerEvents": "auto",
     "text": "Main"
    },
    {
     "sel": "button[data-testid=mobile-filters-btn].xl:hidden.fixed.top-[4.5rem]",
     "rect": [
      12,
      72,
      84,
      44
     ],
     "z": "68",
     "pointerEvents": "auto",
     "text": "Filters"
    },
    {
     "sel": "div[data-testid=quick-actions-fab].fixed.bottom-20.right-4",
     "rect": [
      300,
      664,
      48,
      48
     ],
     "z": "78",
     "pointerEvents": "auto",
     "text": "DIV"
    }
   ],
   "mapStage": {
    "rect": [
     0,
     56,
     360,
     744
    ],
    "centreColumnCoveredPct": 100,
    "blockers": [
     [
      "span.leading-relaxed",
      9
     ],
     [
      "div[data-testid=onboarding-tour].absolute.left-3.right-3",
      7
     ],
     [
      "div.map-top-hud__inner.glass.rounded-2xl",
      6
     ],
     [
      "button.text-micro.px-2.py-0.5",
      4
     ],
     [
      "button.mt-4.w-full.py-2.5",
      4
     ],
     [
      "div.map-footer-bar.absolute.bottom-0",
      4
     ]
    ]
   },
   "smallTargets": [
    {
     "sel": "a.skip-link",
     "rect": [
      1,
      1
     ],
     "text": "Skip to main content",
     "inProse": false
    },
    {
     "sel": "a.flex.items-center.gap-3",
     "rect": [
      129,
      43
     ],
     "text": "Stranded Value",
     "inProse": false
    },
    {
     "sel": "input.accent-[#FF8C00].w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-[#5BC0BE].w-3.5.h-3.5",
     "rect": [
      13,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-blue-400.w-3.5.h-3.5",
     "rect": [
      13,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-purple-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-emerald-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-rose-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-amber-400.w-3.5.h-3.5",
     "rect": [
      13,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-cyan-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-slate-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    }
   ],
   "inlineProseLinks": [],
   "smallText": [],
   "smallTextKinds": 0,
   "loadingText": "Loading site G12350…",
   "bodyStart": "Skip to main content | Stranded | Value | EN | 2611 of 2611 sites visible | Loading site G12350… | 2,611 | / 2,611 visible | Proof check did not complete | My location | BTC $76,068 | Fit to filtered sites | 1 | Pick a site | Click any pin on the map. | 2 | See the build | Drag the miner stack and watch sats/day. | 3 | Send it | Hand the build to the team in one click. | Tip: press Ctrl K to fuzzy-search 2,611 sites by name, province or c"
  },
  "log": []
 },
 "390": {
  "data": {
   "innerWidth": 390,
   "innerHeight": 800,
   "docScrollWidth": 390,
   "hScroll": false,
   "overflowers": [
    {
     "sel": "div.h-full.w-1/3.bg-[#FF8C00]/80",
     "rect": [
      329,
      411,
      64,
      6
     ],
     "text": "DIV"
    }
   ],
   "chrome": [
    {
     "sel": "nav.nav-root.sticky.top-0",
     "rect": [
      0,
      0,
      390,
      56
     ],
     "z": "50",
     "pointerEvents": "auto",
     "text": "Main"
    },
    {
     "sel": "button[data-testid=mobile-filters-btn].xl:hidden.fixed.top-[4.5rem]",
     "rect": [
      12,
      72,
      84,
      44
     ],
     "z": "68",
     "pointerEvents": "auto",
     "text": "Filters"
    },
    {
     "sel": "div[data-testid=quick-actions-fab].fixed.bottom-20.right-4",
     "rect": [
      330,
      664,
      48,
      48
     ],
     "z": "78",
     "pointerEvents": "auto",
     "text": "DIV"
    },
    {
     "sel": "div[data-testid=mobile-site-sheet].xl:hidden.fixed.inset-x-0",
     "rect": [
      0,
      574,
      390,
      226
     ],
     "z": "82",
     "pointerEvents": "auto",
     "text": "Mission Landfill Mission, British Columbia 80"
    }
   ],
   "mapStage": {
    "rect": [
     0,
     56,
     390,
     744
    ],
    "centreColumnCoveredPct": 100,
    "blockers": [
     [
      "div.bg-[#1e293b]/95.backdrop-blur.border",
      6
     ],
     [
      "div.map-top-hud__inner.glass.rounded-2xl",
      5
     ],
     [
      "div[data-testid=onboarding-tour].absolute.left-3.right-3",
      5
     ],
     [
      "span.leading-relaxed",
      5
     ],
     [
      "div.map-toolbar-pill.flex.items-center",
      4
     ],
     [
      "div.flex.flex-col.items-center",
      4
     ]
    ]
   },
   "smallTargets": [
    {
     "sel": "a.skip-link",
     "rect": [
      1,
      1
     ],
     "text": "Skip to main content",
     "inProse": false
    },
    {
     "sel": "a.flex.items-center.gap-3",
     "rect": [
      129,
      43
     ],
     "text": "Stranded Value",
     "inProse": false
    },
    {
     "sel": "input.accent-[#FF8C00].w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-[#5BC0BE].w-3.5.h-3.5",
     "rect": [
      13,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-blue-400.w-3.5.h-3.5",
     "rect": [
      13,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-purple-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-emerald-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-rose-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-amber-400.w-3.5.h-3.5",
     "rect": [
      13,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-cyan-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-slate-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    }
   ],
   "inlineProseLinks": [],
   "smallText": [],
   "smallTextKinds": 0,
   "sheet": {
    "rect": [
     0,
     574,
     390,
     226
    ],
    "text": "Mission Landfill |  | Mission, British Columbia |  | 80.2 | HIGH | Top 5% | DQ A | 95 | ✕ | View full details ↑ | + Mission"
   },
   "loadingText": null,
   "bodyStart": "Skip to main content | Stranded | Value | EN | 2611 of 2611 sites visible | 2,611 | / 2,611 visible | Anchored to Bitcoin · block 966,549 · own node | My location | BTC $76,068 | Fit to filtered sites | 1 | Pick a site | Click any pin on the map. | 2 | See the build | Drag the miner stack and watch sats/day. | 3 | Send it | Hand the build to the team in one click. | Tip: press Ctrl K to fuzzy-search 2,611 sites by name, province or comp"
  },
  "log": []
 },
 "430": {
  "data": {
   "innerWidth": 430,
   "innerHeight": 800,
   "docScrollWidth": 430,
   "hScroll": false,
   "overflowers": [],
   "chrome": [
    {
     "sel": "nav.nav-root.sticky.top-0",
     "rect": [
      0,
      0,
      430,
      56
     ],
     "z": "50",
     "pointerEvents": "auto",
     "text": "Main"
    },
    {
     "sel": "button[data-testid=mobile-filters-btn].xl:hidden.fixed.top-[4.5rem]",
     "rect": [
      12,
      72,
      84,
      44
     ],
     "z": "68",
     "pointerEvents": "auto",
     "text": "Filters"
    },
    {
     "sel": "div[data-testid=quick-actions-fab].fixed.bottom-20.right-4",
     "rect": [
      370,
      664,
      48,
      48
     ],
     "z": "78",
     "pointerEvents": "auto",
     "text": "DIV"
    }
   ],
   "mapStage": {
    "rect": [
     0,
     56,
     430,
     744
    ],
    "centreColumnCoveredPct": 90,
    "blockers": [
     [
      "span.leading-relaxed",
      9
     ],
     [
      "div[data-testid=onboarding-tour].absolute.left-3.right-3",
      7
     ],
     [
      "div.map-top-hud__inner.glass.rounded-2xl",
      5
     ],
     [
      "div.flex.flex-col.items-center",
      4
     ],
     [
      "button.mt-4.w-full.py-2.5",
      4
     ],
     [
      "div.map-status-bar__inner.glass.px-5",
      4
     ]
    ]
   },
   "smallTargets": [
    {
     "sel": "a.skip-link",
     "rect": [
      1,
      1
     ],
     "text": "Skip to main content",
     "inProse": false
    },
    {
     "sel": "a.flex.items-center.gap-3",
     "rect": [
      129,
      43
     ],
     "text": "Stranded Value",
     "inProse": false
    },
    {
     "sel": "input.accent-[#FF8C00].w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-[#5BC0BE].w-3.5.h-3.5",
     "rect": [
      13,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-blue-400.w-3.5.h-3.5",
     "rect": [
      13,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-purple-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-emerald-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-rose-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-amber-400.w-3.5.h-3.5",
     "rect": [
      13,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-cyan-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    },
    {
     "sel": "input.accent-slate-400.w-3.5.h-3.5",
     "rect": [
      14,
      14
     ],
     "text": "INPUT",
     "inProse": false
    }
   ],
   "inlineProseLinks": [],
   "smallText": [],
   "smallTextKinds": 0,
   "loadingText": "Loading site G12350…",
   "bodyStart": "Skip to main content | Stranded | Value | EN | 2611 of 2611 sites visible | Loading site G12350… | 2,611 | / 2,611 visible | Proof check did not complete | My location | BTC $76,068 | Fit to filtered sites | 1 | Pick a site | Click any pin on the map. | 2 | See the build | Drag the miner stack and watch sats/day. | 3 | Send it | Hand the build to the team in one click. | Tip: press Ctrl K to fuzzy-search 2,611 sites by name, province or c"
  },
  "log": []
 }
}
```


---

## `overlaymap.log` — per-viewport overlay inventory + who owns each screen row + bare-map share

```

########## 360 ########## bareMap=11%
overlay inventory (z desc):
  z 78 y 708 h  48 x300 w 48 auto   div[quick-actions-fab].fixed  «»
  z 70 y 108 h 462 x 11 w338 none   div[map-top-stack].map-top-stack  «2,611 / 2,611 visible Anchored»
  z 68 y  72 h  44 x 12 w 84 auto   button[mobile-filters-btn].xl:hidden  «Filters»
  z 60 y-195 h 950 x156 w192 auto   div.map-layer-stack  «SCORE V3 ≥85 Elite ≥65 High ≥4»
  z 60 y 672 h 120 x 12 w336 auto   div.map-status-bar  «2,611 sites in view • 0 in act»
  z 58 y 746 h  98 x  0 w360 auto   div.map-footer-bar  «Data: Environment and Climate »
  z 50 y   0 h  56 x  0 w360 auto   nav.nav-root  «Stranded Value EN»
  z 12 y  68 h  44 x 12 w100 auto   a[map-attribution].absolute  «© CARTO · OSM»
  z 12 y 729 h  31 x 12 w115 none   div.maplibregl-ctrl-bottom-left  «500 km»
  z  2 y 116 h 144 x292 w 56 none   div.maplibregl-ctrl-top-right  «»
row ownership (centre | x78%):
  y  62  div.flex                                   div.flex
  y  76  button.text-micro                          div.flex
  y  90  button.text-micro                          div.flex
  y 104  button.text-micro                          div.flex
  y 118  span.text-gray-400                         div.map-top-hud__inner
  y 132  div.map-top-hud__inner                     div.map-top-hud__inner
  y 146  span[pin-proof-badge-text]                 span[pin-proof-badge-text]
  y 160  span[pin-proof-badge].inline-flex          span[pin-proof-badge].inline-flex
  y 174  div.map-top-hud__inner                     div.map-top-hud__inner
  y 188  div.map-top-hud__inner                     div.map-top-hud__inner
  y 202  div.map-top-hud__inner                     div.map-top-hud__inner
  y 216  div.map-top-hud__inner                     div.map-top-hud__inner
  y 230  div.map-toolbar-pill                       div.map-toolbar-pill
  y 244  div.map-toolbar-pill                       button.map-toolbar-pill__btn
  y 258  button[map-toolbar-share].map-toolbar-pi   svg
  y 272  button[map-toolbar-share].map-toolbar-pi   svg
  y 286  div.map-toolbar-pill                       button.map-toolbar-pill__btn
  y 300  div.map-toolbar-pill                       div.map-toolbar-pill
  y 314  div[map-first-run-strip].pointer-events-   div[map-first-run-strip].pointer-events-
  y 328  span.min-w-0                               div.flex
  y 342  span.block                                 div.flex
  y 356  ol.flex-1                                  div.flex
  y 370  span.min-w-0                               div.flex
  y 384  span.block                                 div.flex
  y 398  span.block                                 div.flex
  y 412  ol.flex-1                                  div.flex
  y 426  span.min-w-0                               div.flex
  y 440  span.block                                 div.flex
  y 454  div[map-first-run-strip].pointer-events-   div[map-first-run-strip].pointer-events-
  y 468  div.mt-2                                   div.mt-2
  y 482  div.mt-2                                   div.mt-2
  y 496  div.mt-2                                   div.mt-2
  y 510  div.mt-2                                   div.mt-2
  y 524  div.mt-2                                   div.mt-2
  y 538  div.mt-2                                   div.mt-2
  y 552  div.mt-2                                   div.mt-2
  y 566  div[map-first-run-strip].pointer-events-   div[map-first-run-strip].pointer-events-
  y 580  input.accent-cyan-400                      span.text-gray-300
  y 594  label.flex                                 label.flex
  y 608  label.flex                                 label.flex
  y 622  input.accent-slate-400                     span.text-gray-300
  y 636  label.flex                                 label.flex
  y 650  div.bg-[#1e293b]/95                        div.bg-[#1e293b]/95
  y 664  div.border-t                               div.border-t
  y 678  div.map-status-bar__inner                  div.map-status-bar__inner
  y 692  div.map-status-bar__inner                  div.map-status-bar__inner
  y 706  div.map-status-bar__inner                  div.map-status-bar__inner
  y 720  span[map-site-density].map-status-bar__d   div.map-status-bar__inner
  y 734  div.map-status-bar__inner                  div.map-status-bar__inner
  y 748  button.map-status-bar__action              div.map-status-bar__inner
  y 762  button.map-status-bar__action              div.map-status-bar__inner
  y 776  button.map-status-bar__action              div.map-status-bar__inner
  y 790  div.map-status-bar__inner                  div.map-status-bar__inner
  y 804  div.map-footer-bar                         div.map-footer-bar
  y 818  div.map-footer-bar                         div.map-footer-bar
  y 832  div.map-footer-bar                         div.map-footer-bar

########## 390 ########## bareMap=15%
overlay inventory (z desc):
  z 78 y 708 h  48 x330 w 48 auto   div[quick-actions-fab].fixed  «»
  z 70 y 108 h 432 x 12 w367 none   div[map-top-stack].map-top-stack  «2,611 / 2,611 visible Anchored»
  z 68 y  72 h  44 x 12 w 84 auto   button[mobile-filters-btn].xl:hidden  «Filters»
  z 60 y-195 h 950 x186 w192 auto   div.map-layer-stack  «SCORE V3 ≥85 Elite ≥65 High ≥4»
  z 60 y 672 h 120 x 12 w366 auto   div.map-status-bar  «2,611 sites in view • 0 in act»
  z 58 y 746 h  98 x  0 w390 auto   div.map-footer-bar  «Data: Environment and Climate »
  z 50 y   0 h  56 x  0 w390 auto   nav.nav-root  «Stranded Value EN»
  z 12 y  68 h  44 x 12 w100 auto   a[map-attribution].absolute  «© CARTO · OSM»
  z 12 y 729 h  31 x 12 w115 none   div.maplibregl-ctrl-bottom-left  «500 km»
  z  2 y 116 h 144 x322 w 56 none   div.maplibregl-ctrl-top-right  «»
row ownership (centre | x78%):
  y  62  div.bg-[#1e293b]/95                        div.flex
  y  76  div.bg-[#1e293b]/95                        div.flex
  y  90  div.bg-[#1e293b]/95                        div.flex
  y 104  div.bg-[#1e293b]/95                        div.flex
  y 118  span.text-gray-400                         div.map-top-hud__inner
  y 132  div.map-top-hud__inner                     div.map-top-hud__inner
  y 146  span[pin-proof-badge-text]                 span[pin-proof-badge-text]
  y 160  span[pin-proof-badge].inline-flex          span[pin-proof-badge].inline-flex
  y 174  div.map-top-hud__inner                     div.map-top-hud__inner
  y 188  button[geolocate-btn].text-micro           div.map-top-hud__inner
  y 202  div.map-top-hud__inner                     div.map-top-hud__inner
  y 216  div.map-top-hud__inner                     div.map-top-hud__inner
  y 230  div.map-toolbar-pill                       div.map-toolbar-pill
  y 244  div.map-toolbar-pill                       button.map-toolbar-pill__btn
  y 258  button[map-toolbar-share].map-toolbar-pi   button.map-toolbar-pill__btn
  y 272  button[map-toolbar-share].map-toolbar-pi   button.map-toolbar-pill__btn
  y 286  div.map-toolbar-pill                       button.map-toolbar-pill__btn
  y 300  div.map-toolbar-pill                       div.map-toolbar-pill
  y 314  div[map-first-run-strip].pointer-events-   div[map-first-run-strip].pointer-events-
  y 328  li.flex                                    li.flex
  y 342  li.flex                                    li.flex
  y 356  ol.flex-1                                  ol.flex-1
  y 370  span.min-w-0                               li.flex
  y 384  span.block                                 li.flex
  y 398  ol.flex-1                                  ol.flex-1
  y 412  span.min-w-0                               li.flex
  y 426  span.block                                 li.flex
  y 440  div[map-first-run-strip].pointer-events-   div[map-first-run-strip].pointer-events-
  y 454  div.mt-2                                   div.mt-2
  y 468  div.mt-2                                   div.mt-2
  y 482  div.mt-2                                   div.mt-2
  y 496  div.mt-2                                   div.mt-2
  y 510  div.mt-2                                   div.mt-2
  y 524  div.mt-2                                   div.mt-2
  y 538  div[map-first-run-strip].pointer-events-   div[map-first-run-strip].pointer-events-
  y 552  div.bg-[#1e293b]/95                        label.flex
  y 566  div.bg-[#1e293b]/95                        span.text-gray-300
  y 580  div.bg-[#1e293b]/95                        span.text-gray-300
  y 594  div.bg-[#1e293b]/95                        label.flex
  y 608  div.bg-[#1e293b]/95                        label.flex
  y 622  div.bg-[#1e293b]/95                        span.text-gray-300
  y 636  div.bg-[#1e293b]/95                        label.flex
  y 650  div.bg-[#1e293b]/95                        div.bg-[#1e293b]/95
  y 664  div.bg-[#1e293b]/95                        div.border-t
  y 678  div.map-status-bar__inner                  div.map-status-bar__inner
  y 692  div.map-status-bar__inner                  div.map-status-bar__inner
  y 706  div.map-status-bar__inner                  div.map-status-bar__inner
  y 720  span[map-site-density].map-status-bar__d   div.map-status-bar__inner
  y 734  div.map-status-bar__inner                  div.map-status-bar__inner
  y 748  button.map-status-bar__action              div.map-status-bar__inner
  y 762  button.map-status-bar__action              div.map-status-bar__inner
  y 776  button.map-status-bar__action              div.map-status-bar__inner
  y 790  div.map-status-bar__inner                  div.map-status-bar__inner
  y 804  div.map-footer-bar                         div.map-footer-bar
  y 818  div.map-footer-bar                         div.map-footer-bar
  y 832  div.map-footer-bar                         div.map-footer-bar

########## 430 ########## bareMap=19%
overlay inventory (z desc):
  z 78 y 708 h  48 x370 w 48 auto   div[quick-actions-fab].fixed  «»
  z 70 y 108 h 415 x 13 w404 none   div[map-top-stack].map-top-stack  «2,611 / 2,611 visible Anchored»
  z 68 y  72 h  44 x 12 w 84 auto   button[mobile-filters-btn].xl:hidden  «Filters»
  z 60 y-195 h 950 x226 w192 auto   div.map-layer-stack  «SCORE V3 ≥85 Elite ≥65 High ≥4»
  z 60 y 706 h  86 x 12 w406 auto   div.map-status-bar  «2,611 sites in view • 0 in act»
  z 58 y 746 h  98 x  0 w430 auto   div.map-footer-bar  «Data: Environment and Climate »
  z 50 y   0 h  56 x  0 w430 auto   nav.nav-root  «Stranded Value EN»
  z 12 y  68 h  44 x 12 w100 auto   a[map-attribution].absolute  «© CARTO · OSM»
  z 12 y 729 h  31 x 12 w115 none   div.maplibregl-ctrl-bottom-left  «500 km»
  z  2 y 116 h 144 x362 w 56 none   div.maplibregl-ctrl-top-right  «»
row ownership (centre | x78%):
  y  62  canvas.maplibregl-canvas                   div.flex
  y  76  canvas.maplibregl-canvas                   div.flex
  y  90  canvas.maplibregl-canvas                   div.flex
  y 104  canvas.maplibregl-canvas                   div.flex
  y 118  span.text-gray-400                         div.map-top-hud__inner
  y 132  div.map-top-hud__inner                     div.map-top-hud__inner
  y 146  span[pin-proof-badge-text]                 span[pin-proof-badge-text]
  y 160  span[pin-proof-badge].inline-flex          span[pin-proof-badge].inline-flex
  y 174  div.map-top-hud__inner                     div.map-top-hud__inner
  y 188  div.map-top-hud__inner                     div.map-top-hud__inner
  y 202  div.map-top-hud__inner                     div.map-top-hud__inner
  y 216  div.map-top-hud__inner                     div.map-top-hud__inner
  y 230  div.map-toolbar-pill                       div.map-toolbar-pill
  y 244  button.map-toolbar-pill__btn               button.map-toolbar-pill__btn
  y 258  button.map-toolbar-pill__btn               rect
  y 272  button.map-toolbar-pill__btn               button.map-toolbar-pill__btn
  y 286  canvas.maplibregl-canvas                   span.text-gray-300
  y 300  div[map-first-run-strip].pointer-events-   div[map-first-run-strip].pointer-events-
  y 314  li.flex                                    li.flex
  y 328  li.flex                                    li.flex
  y 342  ol.flex-1                                  ol.flex-1
  y 356  span.min-w-0                               li.flex
  y 370  span.block                                 li.flex
  y 384  ol.flex-1                                  ol.flex-1
  y 398  span.min-w-0                               li.flex
  y 412  span.block                                 li.flex
  y 426  div[map-first-run-strip].pointer-events-   div[map-first-run-strip].pointer-events-
  y 440  div.mt-2                                   div.mt-2
  y 454  div.mt-2                                   div.mt-2
  y 468  div.mt-2                                   div.mt-2
  y 482  div.mt-2                                   div.mt-2
  y 496  div.mt-2                                   div.mt-2
  y 510  div.mt-2                                   div.mt-2
  y 524  canvas.maplibregl-canvas                   span.text-gray-300
  y 538  canvas.maplibregl-canvas                   span.text-gray-300
  y 552  canvas.maplibregl-canvas                   label.flex
  y 566  canvas.maplibregl-canvas                   span.text-gray-300
  y 580  canvas.maplibregl-canvas                   span.text-gray-300
  y 594  canvas.maplibregl-canvas                   label.flex
  y 608  canvas.maplibregl-canvas                   label.flex
  y 622  canvas.maplibregl-canvas                   span.text-gray-300
  y 636  canvas.maplibregl-canvas                   label.flex
  y 650  canvas.maplibregl-canvas                   div.bg-[#1e293b]/95
  y 664  canvas.maplibregl-canvas                   div.border-t
  y 678  canvas.maplibregl-canvas                   div.border-t
  y 692  canvas.maplibregl-canvas                   div.bg-[#1e293b]/95
  y 706  div.map-status-bar__inner                  div.map-status-bar__inner
  y 720  div.map-status-bar__inner                  div.map-status-bar__inner
  y 734  div.map-status-bar__inner                  div.map-status-bar__inner
  y 748  div.map-status-bar__inner                  button.map-status-bar__action
  y 762  div.map-status-bar__inner                  button.map-status-bar__action
  y 776  div.map-status-bar__inner                  button.map-status-bar__action
  y 790  div.map-status-bar__inner                  div.map-status-bar__inner
  y 804  div.map-footer-bar                         div.map-footer-bar
  y 818  div.map-footer-bar                         div.map-footer-bar
  y 832  div.map-footer-bar                         div.map-footer-bar

```


---

## `layerstack.log` — layer-stack geometry and per-control reachability at 390

```
{
 "scrollY": 0,
 "docScrollH": 844,
 "innerH": 844,
 "stack": {
  "y": -195,
  "h": 950,
  "bottom": 754,
  "w": 192,
  "top": -195,
  "css": {
   "bottom": "89.6px",
   "top": "-251.281px",
   "position": "absolute",
   "overflowY": "visible",
   "maxHeight": "none"
  }
 },
 "legend": {
  "y": -195,
  "h": 89,
  "bottom": -107,
  "w": 192
 },
 "panel": {
  "y": -99,
  "h": 853,
  "bottom": 754,
  "w": 192
 },
 "controls": {
  "total": 28,
  "offScreen": 1,
  "unreachableInView": 22
 },
 "detail": [
  {
   "text": "Mission rings ON",
   "y": -98,
   "h": 44,
   "inView": false,
   "reachable": false,
   "topEl": "off-screen"
  },
  {
   "text": "Light",
   "y": 16,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "BUTTON.p-1.5 rounded-lg border bo"
  },
  {
   "text": "Dark",
   "y": 16,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "BUTTON.flex items-center gap-1 px"
  },
  {
   "text": "Satellite",
   "y": 16,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.flex items-center gap-2 te"
  },
  {
   "text": "Terrain",
   "y": 64,
   "h": 44,
   "inView": true,
   "reachable": true,
   "topEl": "BUTTON.text-micro px-2 py-0.5 rou"
  },
  {
   "text": "Analysis",
   "y": 116,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.map-top-hud__inner glass r"
  },
  {
   "text": "Satellite",
   "y": 116,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.map-top-hud__inner glass r"
  },
  {
   "text": "Minimal",
   "y": 164,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "SPAN.btc-ticker font-semibold t"
  },
  {
   "text": "Methane Sites",
   "y": 216,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.map-toolbar-pill flex item"
  },
  {
   "text": "INPUT",
   "y": 231,
   "h": 14,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.map-toolbar-pill flex item"
  },
  {
   "text": "Power Grid (close sites on",
   "y": 264,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.map-toolbar-pill flex item"
  },
  {
   "text": "INPUT",
   "y": 279,
   "h": 14,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.map-toolbar-pill flex item"
  },
  {
   "text": "Internet Coverage (fiber/s",
   "y": 312,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "LI.flex items-start gap-2 min"
  },
  {
   "text": "INPUT",
   "y": 327,
   "h": 14,
   "inView": true,
   "reachable": false,
   "topEl": "LI.flex items-start gap-2 min"
  },
  {
   "text": "Satellite Imagery",
   "y": 360,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "LI.flex items-start gap-2 min"
  },
  {
   "text": "INPUT",
   "y": 375,
   "h": 14,
   "inView": true,
   "reachable": false,
   "topEl": "SPAN.block text-gray-400 leadin"
  },
  {
   "text": "3D Terrain View",
   "y": 408,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "LI.flex items-start gap-2 min"
  },
  {
   "text": "INPUT",
   "y": 423,
   "h": 14,
   "inView": true,
   "reachable": false,
   "topEl": "SPAN.block text-gray-400 leadin"
  },
  {
   "text": "Emission Heatmap",
   "y": 456,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.mt-2 pt-2 border-t border-"
  },
  {
   "text": "INPUT",
   "y": 471,
   "h": 14,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.mt-2 pt-2 border-t border-"
  },
  {
   "text": "Province Emission Chorople",
   "y": 504,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.mt-2 pt-2 border-t border-"
  },
  {
   "text": "INPUT",
   "y": 519,
   "h": 14,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.mt-2 pt-2 border-t border-"
  },
  {
   "text": "Site labels (zoom > 10)",
   "y": 552,
   "h": 44,
   "inView": true,
   "reachable": true,
   "topEl": "SPAN.text-gray-300 group-hover:"
  },
  {
   "text": "INPUT",
   "y": 567,
   "h": 14,
   "inView": true,
   "reachable": true,
   "topEl": "INPUT.accent-cyan-400 w-3.5 h-3."
  },
  {
   "text": "Performance mode",
   "y": 600,
   "h": 44,
   "inView": true,
   "reachable": true,
   "topEl": "SPAN.text-gray-300 group-hover:"
  },
  {
   "text": "INPUT",
   "y": 615,
   "h": 14,
   "inView": true,
   "reachable": true,
   "topEl": "INPUT.accent-slate-400 w-3.5 h-3"
  },
  {
   "text": "DEV",
   "y": 699,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.map-status-bar__inner glas"
  },
  {
   "text": "BUTTON",
   "y": 751,
   "h": 44,
   "inView": true,
   "reachable": false,
   "topEl": "DIV.map-status-bar__inner glas"
  }
 ]
}
errors: []

```


---

## `suiteA.log` — clean-map chrome audit (S2) and the first pin hit-test attempt (S3, harness bug documented)

```

===== S2 clean map chrome @390 =====
{
 "rects": {
  "nav": {
   "rect": [
    0,
    0,
    390,
    56
   ],
   "z": "50",
   "pe": "auto"
  },
  "topStack": {
   "rect": [
    12,
    108,
    367,
    432
   ],
   "z": "70",
   "pe": "none"
  },
  "hud": {
   "rect": [
    13,
    109,
    365,
    111
   ],
   "z": "auto",
   "pe": "auto"
  },
  "toolbarPill": {
   "rect": [
    12,
    229,
    367,
    72
   ],
   "z": "auto",
   "pe": "auto"
  },
  "filtersBtn": {
   "rect": [
    12,
    72,
    84,
    44
   ],
   "z": "68",
   "pe": "auto"
  },
  "layerStack": {
   "rect": [
    186,
    -195,
    192,
    950
   ],
   "z": "60",
   "pe": "auto"
  },
  "legend": {
   "rect": [
    186,
    -195,
    192,
    89
   ],
   "z": "auto",
   "pe": "auto"
  },
  "statusBar": {
   "rect": [
    12,
    672,
    366,
    120
   ],
   "z": "60",
   "pe": "auto"
  },
  "footerBar": {
   "rect": [
    0,
    746,
    390,
    98
   ],
   "z": "58",
   "pe": "auto"
  },
  "fab": {
   "rect": [
    330,
    708,
    48,
    48
   ],
   "z": "78",
   "pe": "auto"
  },
  "ctrlTopRight": {
   "rect": [
    322,
    116,
    56,
    144
   ],
   "z": "2",
   "pe": "none"
  },
  "minimap": {
   "rect": [
    0,
    0,
    0,
    0
   ],
   "z": "12",
   "pe": "auto"
  },
  "compass": {
   "rect": [
    0,
    0,
    0,
    0
   ],
   "z": "auto",
   "pe": "none"
  },
  "coordReadout": {
   "rect": [
    0,
    0,
    0,
    0
   ],
   "z": "auto",
   "pe": "none"
  }
 },
 "coverage": {
  "pct": 86,
  "blockers": [
   [
    "div.map-status-bar__inner.glass",
    143
   ],
   [
    "div.map-top-hud__inner.glass",
    139
   ],
   [
    "div.mt-2.pt-2",
    124
   ],
   [
    "label.flex.items-center",
    91
   ],
   [
    "div.map-footer-bar.absolute",
    83
   ],
   [
    "div[map-first-run-strip].pointer-events-auto.w-[min(42rem,94vw)]",
    74
   ],
   [
    "span.block.text-gray-400",
    58
   ],
   [
    "div.map-toolbar-pill.flex",
    53
   ]
  ]
 },
 "columns": {
  "left": [
   56,
   668,
   612
  ],
  "centre": null,
  "right": null
 },
 "innerH": 844
}
layer-stack controls: [
 {
  "text": "Mission rings ON",
  "w": 190,
  "h": 44,
  "rect": [
   187,
   -98
  ],
  "occluded": false,
  "topEl": null
 },
 {
  "text": "Light",
  "w": 45,
  "h": 44,
  "rect": [
   197,
   16
  ],
  "occluded": true,
  "topEl": "BUTTON.p-1.5 rounded-lg border border"
 },
 {
  "text": "Dark",
  "w": 44,
  "h": 44,
  "rect": [
   246,
   16
  ],
  "occluded": true,
  "topEl": "BUTTON.flex items-center gap-1 px-2 p"
 },
 {
  "text": "Satellite",
  "w": 63,
  "h": 44,
  "rect": [
   295,
   16
  ],
  "occluded": true,
  "topEl": "DIV.flex items-center gap-2 text-x"
 },
 {
  "text": "Terrain",
  "w": 55,
  "h": 44,
  "rect": [
   197,
   64
  ],
  "occluded": false,
  "topEl": "BUTTON.text-micro px-2 py-0.5 rounded"
 },
 {
  "text": "Analysis",
  "w": 63,
  "h": 44,
  "rect": [
   197,
   116
  ],
  "occluded": true,
  "topEl": "DIV.map-top-hud__inner glass round"
 },
 {
  "text": "Satellite",
  "w": 63,
  "h": 44,
  "rect": [
   264,
   116
  ],
  "occluded": true,
  "topEl": "DIV.map-top-hud__inner glass round"
 },
 {
  "text": "Minimal",
  "w": 61,
  "h": 44,
  "rect": [
   197,
   164
  ],
  "occluded": true,
  "topEl": "SPAN.btc-ticker font-semibold text-"
 },
 {
  "text": "Methane Sites",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   216
  ],
  "occluded": true,
  "topEl": "DIV.map-toolbar-pill flex items-ce"
 },
 {
  "text": "INPUT",
  "w": 14,
  "h": 14,
  "rect": [
   197,
   231
  ],
  "occluded": true,
  "topEl": "DIV.map-toolbar-pill flex items-ce"
 },
 {
  "text": "Power Grid (close sites only)",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   264
  ],
  "occluded": true,
  "topEl": "DIV.map-toolbar-pill flex items-ce"
 },
 {
  "text": "INPUT",
  "w": 13,
  "h": 14,
  "rect": [
   197,
   279
  ],
  "occluded": true,
  "topEl": "DIV.map-toolbar-pill flex items-ce"
 },
 {
  "text": "Internet Coverage (fiber/starl",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   312
  ],
  "occluded": true,
  "topEl": "LI.flex items-start gap-2 min-w-0"
 },
 {
  "text": "INPUT",
  "w": 13,
  "h": 14,
  "rect": [
   197,
   327
  ],
  "occluded": true,
  "topEl": "LI.flex items-start gap-2 min-w-0"
 },
 {
  "text": "Satellite Imagery",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   360
  ],
  "occluded": true,
  "topEl": "LI.flex items-start gap-2 min-w-0"
 },
 {
  "text": "INPUT",
  "w": 14,
  "h": 14,
  "rect": [
   197,
   375
  ],
  "occluded": true,
  "topEl": "SPAN.block text-gray-400 leading-sn"
 },
 {
  "text": "3D Terrain View",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   408
  ],
  "occluded": true,
  "topEl": "LI.flex items-start gap-2 min-w-0"
 },
 {
  "text": "INPUT",
  "w": 14,
  "h": 14,
  "rect": [
   197,
   423
  ],
  "occluded": true,
  "topEl": "SPAN.block text-gray-400 leading-sn"
 },
 {
  "text": "Emission Heatmap",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   456
  ],
  "occluded": true,
  "topEl": "DIV.mt-2 pt-2 border-t border-whit"
 },
 {
  "text": "INPUT",
  "w": 14,
  "h": 14,
  "rect": [
   197,
   471
  ],
  "occluded": true,
  "topEl": "DIV.mt-2 pt-2 border-t border-whit"
 },
 {
  "text": "Province Emission Choropleth",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   504
  ],
  "occluded": true,
  "topEl": "DIV.mt-2 pt-2 border-t border-whit"
 },
 {
  "text": "INPUT",
  "w": 13,
  "h": 14,
  "rect": [
   197,
   519
  ],
  "occluded": true,
  "topEl": "DIV.mt-2 pt-2 border-t border-whit"
 },
 {
  "text": "Site labels (zoom > 10)",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   552
  ],
  "occluded": false,
  "topEl": "SPAN.text-gray-300 group-hover:text"
 },
 {
  "text": "INPUT",
  "w": 14,
  "h": 14,
  "rect": [
   197,
   567
  ],
  "occluded": false,
  "topEl": "INPUT.accent-cyan-400 w-3.5 h-3.5"
 },
 {
  "text": "Performance mode",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   600
  ],
  "occluded": false,
  "topEl": "SPAN.text-gray-300 group-hover:text"
 },
 {
  "text": "INPUT",
  "w": 14,
  "h": 14,
  "rect": [
   197,
   615
  ],
  "occluded": false,
  "topEl": "INPUT.accent-slate-400 w-3.5 h-3.5"
 },
 {
  "text": "BUTTON",
  "w": 170,
  "h": 44,
  "rect": [
   197,
   751
  ],
  "occluded": true,
  "topEl": "DIV.map-status-bar__inner glass px"
 }
]
tap [data-testid="mobile-filters-btn"] ok (box 84x44 at 12,72)
tap [data-testid="quick-actions-fab"] ok (box 48x48 at 330,708)
tap [data-testid="mission-ring-toggle"] FAILED: locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('[data-testid="mis
tap [data-testid="mission-ring-toggle"] ok (box 190x44 at 187,665)
errors: []

===== S3 pin hit-testing @390 =====
maplibre container keys: {"keys":["__reactFiber$1a8w78juugx","__reactProps$1a8w78juugx"],"w":780,"h":1576}
node:internal/modules/run_main:123
    triggerUncaughtException(
    ^

page.evaluate: TypeError: Cannot read properties of null (reading 'getImageData')
    at eval (eval at evaluate (:303:30), <anonymous>:7:22)
    at UtilityScript.evaluate (<anonymous>:305:16)
    at UtilityScript.<anonymous> (<anonymous>:1:44)
    at /root/.hermes/kanban/boards/master-brain/workspaces/t_050344bd/scripts/suiteA.mjs:126:27 {
  log: []
}

Node.js v22.23.1

```


---

## `suiteB.log` — deep-link timing x3, sheet behaviour, nav drawer, filters drawer attempt

```

===== B2 deep-link ?site=G12350 timing @390 =====
run 1: load=862ms  sheetVisible=15849ms  DCL=271ms  chipStillShowing=false
   slowest resources: [{"n":"10.png","kb":0,"ms":622},{"n":"11.png","kb":0,"ms":615},{"n":"10.png","kb":0,"ms":598},{"n":"243-7a9c67709dc7860f.js","kb":9,"ms":494},{"n":"layout-da6cc9a5ea3b462a.js","kb":15,"ms":494},{"n":"page-49a63deddaffc715.js","kb":61,"ms":492},{"n":"3145-cbd0fe8e01622dfd.js","kb":6,"ms":492},{"n":"4044-5f41b8b89aa34711.js","kb":3,"ms":410}]
run 2: load=676ms  sheetVisible=9822ms  DCL=396ms  chipStillShowing=false
   slowest resources: [{"n":"stranded-sites.geojson","kb":201,"ms":448},{"n":"23.png","kb":0,"ms":403},{"n":"23.png","kb":0,"ms":397},{"n":"1.png","kb":0,"ms":385},{"n":"1.png","kb":0,"ms":352},{"n":"0.png","kb":0,"ms":351},{"n":"0.png","kb":0,"ms":351},{"n":"1.png","kb":0,"ms":351}]
run 3: load=331ms  sheetVisible=13979ms  DCL=290ms  chipStillShowing=false
   slowest resources: [{"n":"stranded-sites.geojson","kb":201,"ms":277},{"n":"05f6971a.4696a934afb2e443.js","kb":262,"ms":78}]

===== B3 pin tap target @390 =====
stage centre = {"cx":195,"cy":450}  sheetClosed=false
tap grid around the deep-linked pin (dx,dy → sheet opened? / toast):
   (0,0) → miss
   (3,0) → miss
   (-3,0) → miss
   (6,0) → miss
   (-6,0) → miss
   (9,0) → miss
   (-9,0) → miss
   (13,0) → miss
   (-13,0) → miss
   (18,0) → miss
   (-18,0) → miss
   (0,6) → miss
   (0,-6) → miss
   (0,10) → miss
   (0,-10) → miss
   (0,16) → miss
   (0,-16) → miss
   (0,22) → miss
   (0,-22) → miss
max horizontal offset that still hit: 0px → hit width ≈ 6px
max vertical offset that still hit: 0px → hit height ≈ 6px
miss taps that copied coordinates (toast): 0/19

===== B4 bottom sheet behaviour @390 =====
peek: {"y":618,"h":226}
swipe-up inside the peek body → sheet now {"y":618,"h":226} (a scroll would leave the sheet at 226px)
after tapping “View full details ↑”: {"y":127,"h":717}
section tabs: [{"text":"Overview","w":86,"h":44},{"text":"Build","w":86,"h":44},{"text":"Financials","w":86,"h":44},{"text":"Evidence","w":86,"h":44}]
expanded panel scrollport: {"clientH":679,"scrollH":1596,"visible":[147,828]}
after a 170px upward swipe inside the expanded panel: scrollTop 0 → 155 (sheet pos {"y":127,"h":717})
section visibility after tapping tab 2: []
swipe-down 160px from the sheet top → sheet present: true
after history.back(): url=about:blank  sheetPresent=false

===== B5 filters drawer @390 =====
B5 CRASH locator.tap: Timeout 5000ms exceeded.
Call log:
  - waiting for locator('[data-testid="mobile-filters-btn"]')
    - locator resolved to <button type="button" aria-label="Filters" data-testid="mobile-filters-btn" class="xl:hidden fixed top-[4.5rem] left-3 z-[68] glass px-3 py-2 rounded-2xl border border-white/10 text-xs flex items-center gap-2 touch-manipulation min-h-[44px] min-w-[44px] active:scale-[0.97] active:bg-white/5 transition-transform">…</button>
  - attempting tap action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling


===== B6 nav drawer @390 =====
{
 "rect": [
  0,
  56,
  390,
  444
 ],
 "links": 13,
 "minH": 42,
 "offFold": 0,
 "scroll": {
  "clientH": 443,
  "scrollH": 443
 },
 "blockers": [
  "nav"
 ]
}
after tapping “All Sites”: url=https://stranded.giveabit.io/sites/  h1=All Sites

```


---

## `suiteC.log` — deep-link close/stickiness, pin discovery scan (99 taps: 31 clipboard copies), section tabs, filters drawer

```

===== C1 deep-link panel stickiness @390 =====
sheet open after deep link: true  url=https://stranded.giveabit.io/map/?site=G12350
after tapping ✕: sheet present = true   url=https://stranded.giveabit.io/map/
3s later: sheet present = false (re-opened by URL state?)
deep-link loading chip visible again: false

===== C2 pin hit radius (discovered by tapping) @390 =====
pin discovery: 99 taps, found=null, coordinate-copy toasts=31
errors: ["ERR Permissions policy violation: Geolocation access has been blocked because of a permissions policy applied to t","ERR Permissions policy violation: Geolocation access has been blocked because of a permissions policy applied to t","ERR Permissions policy violation: Geolocation access has been blocked because of a permissions policy applied to t"]

===== C3 sheet dismissal paths @390 =====
opened a site by pin tap: false

===== C4 sheet section tabs @390 =====
state before: {"scrollH":1596,"sections":[{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-overview","hidden":false,"h":44},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-overview","hidden":false,"h":352},{"cls":"site-section-overview","hidden":false,"h":62},{"cls":"site-section-overview","hidden":false,"h":151},{"cls":"site-section-overview","hidden":false,"h":36},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-overview","hidden":false,"h":70},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0}],"firstText":"Mission Landfill Mission, British Columbia 80.2 HIGH Top 5% DQ A 95 EC"}
after tapping tab 1: {"scrollH":2825,"sections":[{"cls":"site-section-build","hidden":false,"h":117},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-build","hidden":false,"h":983},{"cls":"site-section-build","hidden":false,"h":385},{"cls":"site-section-build","hidden":false,"h":167},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-build","hidden":false,"h":120},{"cls":"site-section-build","hidden":false,"h":72},{"cls":"site-section-build","hidden":false,"h":96},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0}],"firstText":"Mission Landfill Mission, British Columbia 80.2 HIGH Top 5% DQ A 95 EC"}
after tapping tab 2: {"scrollH":3366,"sections":[{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-financials","hidden":false,"h":109},{"cls":"site-section-financials","hidden":false,"h":239},{"cls":"site-section-financials","hidden":false,"h":360},{"cls":"site-section-financials","hidden":false,"h":381},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-financials","hidden":false,"h":70},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-financials","hidden":false,"h":72},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-financials","hidden":false,"h":16},{"cls":"site-section-financials","hidden":false,"h":75},{"cls":"site-section-financials","hidden":false,"h":98},{"cls":"site-section-financials","hidden":false,"h":167},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-financials","hidden":false,"h":220},{"cls":"site-section-financials","hidden":false,"h":530},{"cls":"site-section-financials","hidden":false,"h":44},{"cls":"site-section-evidence","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":true,"h":0}],"firstText":"Mission Landfill Mission, British Columbia 80.2 HIGH Top 5% DQ A 95 EC"}
after tapping tab 3: {"scrollH":2182,"sections":[{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":false,"h":44},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-overview","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":false,"h":151},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-build","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":false,"h":811},{"cls":"site-section-evidence","hidden":false,"h":104},{"cls":"site-section-evidence","hidden":false,"h":44},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-financials","hidden":true,"h":0},{"cls":"site-section-evidence","hidden":false,"h":99},{"cls":"site-section-evidence","hidden":false,"h":44}],"firstText":"Mission Landfill Mission, British Columbia 80.2 HIGH Top 5% DQ A 95 EC"}

===== C5 filters drawer @390 =====
filters button hit test: {"cx":54,"cy":94,"hitIsBtn":true,"topEl":"BUTTON.xl:hidden fixed top-[4.5rem] left-3 z-[6"}
drawer open after touch tap: true
{
 "panelW": 320,
 "panelWpct": 82,
 "scroll": {
  "clientH": 757,
  "scrollH": 1522
 },
 "inputs": [
  {
   "type": "range",
   "name": "Minimum emission",
   "w": 264,
   "h": 24,
   "font": "16px"
  },
  {
   "type": "range",
   "name": "Maximum emission",
   "w": 264,
   "h": 24,
   "font": "16px"
  },
  {
   "type": "range",
   "name": "",
   "w": 278,
   "h": 44,
   "font": "16px"
  },
  {
   "type": "text",
   "name": "Preset name",
   "w": 175,
   "h": 44,
   "font": "12px"
  }
 ],
 "smallTargets": [
  {
   "t": "All",
   "w": 32,
   "h": 44
  },
  {
   "t": "Elite",
   "w": 42,
   "h": 44
  }
 ],
 "backdropW": 390
}
closed by tapping the exposed strip: true

```


---

## `validate.log` — decisive tap test with positive control: panel swallows taps, left strip reaches the map

```
map + pin: {"ok":true,"pin":[195,394],"zoom":7.2,"canvas":[390,788]}
sheet closed: true
layer-panel geometry: {
 "stage": [
  0,
  56,
  390,
  788
 ],
 "layerStack": [
  186,
  -195,
  192,
  950
 ],
 "visibleBand": [
  186,
  56,
  192,
  698
 ],
 "pctOfStageArea": 44,
 "pctOfStageWidth": 49,
 "pctOfStageHeight": 89,
 "tapGrid": {
  "total": 1292,
  "layerPanel": 421,
  "canvas": 371,
  "other": 500,
  "layerPanelPct": 33
 }
}
deep-linked pin at [195,394] → inside the panel x-band: true  ⇒ the tap lands on the panel, not the pin
tap results (owner = element under the finger):
   {"pt":[195,394],"owner":"layer-panel","mapClicksDelta":0,"sheetOpened":false}
   {"pt":[200,300],"owner":"DIV.map-toolbar-pill flex item","mapClicksDelta":0,"sheetOpened":false}
   {"pt":[250,500],"owner":"layer-panel","mapClicksDelta":0,"sheetOpened":false}
   {"pt":[300,620],"owner":"layer-panel","mapClicksDelta":0,"sheetOpened":false}
   {"pt":[340,700],"owner":"DIV.map-status-bar__inner glas","mapClicksDelta":0,"sheetOpened":false}
   {"pt":[60,300],"owner":"DIV.map-toolbar-pill flex item","mapClicksDelta":0,"sheetOpened":false}
   {"pt":[100,450],"owner":"map-canvas","mapClicksDelta":1,"sheetOpened":false}
   {"pt":[140,600],"owner":"map-canvas","mapClicksDelta":1,"sheetOpened":false}
   {"pt":[80,700],"owner":"DIV.map-status-bar__inner glas","mapClicksDelta":0,"sheetOpened":false}
=> taps that reached the map: 2/9   (all of them in the left strip x<187)
```


---

## `validate2.log` — pin re-placement attempt (documented harness correction: project() is canvas-space)

```
map instance: true
pin moved by panning: {"before":[195,394],"after":[100,394]}
element under the pin now: map-canvas
tap on the pin centre → sheet opened: false
offset probes from the pin centre [100,394]:
   ± 3px  x+:miss x-:miss y+:miss y-:miss
   ± 6px  x+:miss x-:miss y+:miss y-:miss
   ± 9px  x+:miss x-:miss y+:miss y-:miss
   ±12px  x+:miss x-:miss y+:miss y-:miss
   ±15px  x+:miss x-:miss y+:miss y-:miss
   ±18px  x+:miss x-:miss y+:miss y-:miss
   ±22px  x+:miss x-:miss y+:miss y-:miss
   ±26px  x+:miss x-:miss y+:miss y-:miss
   ±32px  x+:miss x-:miss y+:miss y-:miss
=> measured pin hit box ≈ 0 × 0px  (44px guideline)
```


---

## `pinprobe.log` — THE control pair: pin under the panel = 0 map clicks; same pin clear of the panel = card opens

```
at zoom 7.2, pin canvas [195,394] = page [195,450]: [{"layer":"stranded-unclustered","point_count":null,"name":"Mission Landfill","radius":10.726942222222222}]
after tapping the pin at the map centre: {"ev":{"clicks":0,"layerClicks":0,"detail":[]},"zoom":7.2,"sheet":false}
after panning into the left strip: {"pinCanvas":[60,394],"pinPage":[60,450],"feats":[{"layer":"stranded-unclustered","point_count":null,"radius":10.726942222222222}]}
after tapping the pin in the left strip: {"ev":{"clicks":1,"layerClicks":0,"detail":[{"z":7.2,"feats":[{"layer":"stranded-unclustered","props":["id","name","score","emission"],"count":null,"id":"Mission Landfill"}]}]},"zoom":7.2,"sheet":true,"sheetText":"Mission Landfill Mission, British Columbia 80.2 HI"}
```


---

## `panzoom.log` — touch pan / double-tap zoom / pinch, and the occlusion of the maplibre zoom buttons

```
start: {"centre":[-95.5,55.8],"zoom":3.2}
single-finger drag 120px right, from x=100 (bare map) → {"centre":[-104.6816,55.8],"zoom":3.2}  moved: true
same drag, from x=300 (the layers panel band) → {"centre":[-104.6816,55.8],"zoom":3.2}  moved: false
double-tap at (100,500) → {"centre":[-108.316,54.7099],"zoom":4.2}  zoom changed: true
two-finger pinch out at (100,500) → {"centre":[-110.9592,53.8982],"zoom":6.07}  zoom changed: true
zoom control buttons: [{"cls":"maplibregl-ctrl-zoom-in","box":[44,44],"reachable":false,"topEl":"DIV.map-top-hud__inner glass r"},{"cls":"maplibregl-ctrl-zoom-out","box":[44,44],"reachable":false,"topEl":"DIV.map-top-hud__inner glass r"},{"cls":"maplibregl-ctrl-compass","box":[44,44],"reachable":false,"topEl":"DIV.map-toolbar-pill flex item"}]
```


---

## `whatsontop.log` — elementFromPoint chains at the map centre

```
[
 {
  "pt": [
   195,
   394
  ],
  "chain": [
   {
    "tag": "div",
    "cls": "bg-[#1e293b]/95 backdrop-blur border border-[#",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     187,
     -54,
     190,
     807
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "map-layer-panel-unified",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     186,
     -99,
     192,
     853
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "map-layer-stack absolute right-4 z-[60] flex f",
    "tid": "",
    "z": "60",
    "pos": "absolute",
    "pe": "auto",
    "rect": [
     186,
     -195,
     192,
     950
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "relative w-full overflow-hidden bg-[var(--bg-d",
    "tid": "",
    "z": "auto",
    "pos": "relative",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "main",
    "cls": "flex-1",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "body",
    "cls": "bg-[var(--bg-dark)] text-white antialiased fle",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     0,
     390,
     844
    ],
    "inlinePe": ""
   },
   {
    "tag": "html",
    "cls": "",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     0,
     390,
     844
    ],
    "inlinePe": ""
   }
  ]
 },
 {
  "pt": [
   195,
   430
  ],
  "chain": [
   {
    "tag": "div",
    "cls": "bg-[#1e293b]/95 backdrop-blur border border-[#",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     187,
     -54,
     190,
     807
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "map-layer-panel-unified",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     186,
     -99,
     192,
     853
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "map-layer-stack absolute right-4 z-[60] flex f",
    "tid": "",
    "z": "60",
    "pos": "absolute",
    "pe": "auto",
    "rect": [
     186,
     -195,
     192,
     950
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "relative w-full overflow-hidden bg-[var(--bg-d",
    "tid": "",
    "z": "auto",
    "pos": "relative",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "main",
    "cls": "flex-1",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "body",
    "cls": "bg-[var(--bg-dark)] text-white antialiased fle",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     0,
     390,
     844
    ],
    "inlinePe": ""
   },
   {
    "tag": "html",
    "cls": "",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     0,
     390,
     844
    ],
    "inlinePe": ""
   }
  ]
 },
 {
  "pt": [
   100,
   500
  ],
  "chain": [
   {
    "tag": "canvas",
    "cls": "maplibregl-canvas",
    "tid": "",
    "z": "auto",
    "pos": "absolute",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "maplibregl-canvas-container maplibregl-interac",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     0
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "w-full h-full touch-manipulation maplibregl-ma",
    "tid": "",
    "z": "auto",
    "pos": "relative",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "relative w-full h-full map-print-target map-st",
    "tid": "",
    "z": "auto",
    "pos": "relative",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "absolute inset-0 z-0 min-h-0",
    "tid": "map-stage",
    "z": "0",
    "pos": "absolute",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "relative w-full overflow-hidden bg-[var(--bg-d",
    "tid": "",
    "z": "auto",
    "pos": "relative",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "main",
    "cls": "flex-1",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "body",
    "cls": "bg-[var(--bg-dark)] text-white antialiased fle",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     0,
     390,
     844
    ],
    "inlinePe": ""
   }
  ]
 },
 {
  "pt": [
   195,
   560
  ],
  "chain": [
   {
    "tag": "div",
    "cls": "bg-[#1e293b]/95 backdrop-blur border border-[#",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     187,
     -54,
     190,
     807
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "map-layer-panel-unified",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     186,
     -99,
     192,
     853
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "map-layer-stack absolute right-4 z-[60] flex f",
    "tid": "",
    "z": "60",
    "pos": "absolute",
    "pe": "auto",
    "rect": [
     186,
     -195,
     192,
     950
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "relative w-full overflow-hidden bg-[var(--bg-d",
    "tid": "",
    "z": "auto",
    "pos": "relative",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "main",
    "cls": "flex-1",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "body",
    "cls": "bg-[var(--bg-dark)] text-white antialiased fle",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     0,
     390,
     844
    ],
    "inlinePe": ""
   },
   {
    "tag": "html",
    "cls": "",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     0,
     390,
     844
    ],
    "inlinePe": ""
   }
  ]
 },
 {
  "pt": [
   300,
   620
  ],
  "chain": [
   {
    "tag": "span",
    "cls": "text-gray-300 group-hover:text-white text-micr",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     219,
     615,
     104,
     14
    ],
    "inlinePe": ""
   },
   {
    "tag": "label",
    "cls": "flex items-center cursor-pointer group gap-2",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     197,
     600,
     170,
     44
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "space-y-1",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     197,
     216,
     170,
     428
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "bg-[#1e293b]/95 backdrop-blur border border-[#",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     187,
     -54,
     190,
     807
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "map-layer-panel-unified",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     186,
     -99,
     192,
     853
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "map-layer-stack absolute right-4 z-[60] flex f",
    "tid": "",
    "z": "60",
    "pos": "absolute",
    "pe": "auto",
    "rect": [
     186,
     -195,
     192,
     950
    ],
    "inlinePe": ""
   },
   {
    "tag": "div",
    "cls": "relative w-full overflow-hidden bg-[var(--bg-d",
    "tid": "",
    "z": "auto",
    "pos": "relative",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   },
   {
    "tag": "main",
    "cls": "flex-1",
    "tid": "",
    "z": "auto",
    "pos": "static",
    "pe": "auto",
    "rect": [
     0,
     56,
     390,
     788
    ],
    "inlinePe": ""
   }
  ]
 }
]
pin screen position: null
tap at the pin → {"mapClicks":0,"canvasTouch":0,"docClick":0,"docTouch":0}  sheetOpen= false

```


---

## `perf-run.log` — FCP/LCP/CLS/long tasks under 4x CPU + Slow 4G, plus the fast-network control

```

### phone-profile: Slow 4G + 4x CPU (cpu 4x, 1638 kbps down / 150ms rtt)
load event: 3264ms   DCL: 1657ms   FCP: 1624ms   LCP: 5160ms   CLS: 0.123
long tasks: 34  total 23022ms   requests: 90  transferred: 622 KB
CLS shifts: [{"t":5517,"v":0},{"t":5934,"v":0},{"t":23573,"v":0.072},{"t":24028,"v":0.036},{"t":24750,"v":0.015}]
site sheet (the deep link) appeared at: 28294ms
progress: {
 "t3s": {
  "canvas": false,
  "hudCount": null,
  "chip": false,
  "sheet": false,
  "siteName": null
 },
 "t8s": {
  "canvas": false,
  "hudCount": null,
  "chip": true,
  "sheet": false,
  "siteName": null
 },
 "t15s": {
  "canvas": true,
  "hudCount": null,
  "chip": true,
  "sheet": false,
  "siteName": null
 },
 "t25s": {
  "canvas": true,
  "hudCount": null,
  "chip": false,
  "sheet": true,
  "siteName": "Mission Landfill"
 }
}

### fast-connection control: 4x CPU, no throttle (cpu 4x, 10240 kbps down / 20ms rtt)
load event: 1067ms   DCL: 775ms   FCP: 448ms   LCP: 2208ms   CLS: 0.123
long tasks: 31  total 33385ms   requests: 61  transferred: 624 KB
CLS shifts: [{"t":2379,"v":0},{"t":3344,"v":0},{"t":32111,"v":0.072},{"t":33088,"v":0.014},{"t":34807,"v":0.036}]
site sheet (the deep link) appeared at: 36767ms
progress: {
 "t3s": {
  "canvas": true,
  "hudCount": null,
  "chip": true,
  "sheet": false,
  "siteName": null
 },
 "t8s": {
  "canvas": true,
  "hudCount": null,
  "chip": true,
  "sheet": false,
  "siteName": null
 },
 "t15s": {
  "canvas": true,
  "hudCount": null,
  "chip": true,
  "sheet": false,
  "siteName": null
 },
 "t25s": {
  "canvas": true,
  "hudCount": null,
  "chip": false,
  "sheet": true,
  "siteName": "Mission Landfill"
 }
}

### phone-profile: plain /map/ (no deep link) (cpu 4x, 1638 kbps down / 150ms rtt)
load event: 3147ms   DCL: 1851ms   FCP: 1664ms   LCP: 4884ms   CLS: 0.104
long tasks: 32  total 25958ms   requests: 55  transferred: 622 KB
CLS shifts: [{"t":25693,"v":0.067},{"t":26677,"v":0.036}]
site sheet (the deep link) appeared at: NEVER within 60s
progress: {
 "t3s": {
  "canvas": false,
  "hudCount": null,
  "chip": false,
  "sheet": false,
  "siteName": null
 },
 "t8s": {
  "canvas": false,
  "hudCount": null,
  "chip": false,
  "sheet": false,
  "siteName": null
 },
 "t15s": {
  "canvas": false,
  "hudCount": null,
  "chip": false,
  "sheet": false,
  "siteName": null
 },
 "t25s": {
  "canvas": true,
  "hudCount": null,
  "chip": false,
  "sheet": false,
  "siteName": null
 }
}
exit=0

```


---

## `swcheck.log` — service worker cold vs warm, cached vs live dataset

```
cold (fresh context, no SW yet): sheet in 16087ms  {"controller":true,"sw":true,"active":"activated","caches":["stranded-v14"],"entries":20}
warm reload #1 (SW installed): sheet in 18018ms  {"controller":true,"sw":true,"active":"activated","caches":["stranded-v14"],"entries":22}
warm reload #2: sheet in 13197ms  {"controller":true,"sw":true,"active":"activated","caches":["stranded-v14"],"entries":22}
data freshness (network vs SW cache): {"network":{"generated":"2026-09-11","total":2611},"cached":{"generated":"2026-09-11","total":2611}}
```


---

## `suiteE-run.log` — text-size histogram, 360 chrome, first-visit stacking, entry routes, back-button semantics

```

===== E1 visible text sizes @390 (deep-linked sheet open) =====
font-size histogram (text nodes): {"11":43,"12":10,"15":1,"16":2,"20":1}
   12px «Value» .nav-logo-sub text-label text-[#FF8C00] -
   11px «2,611» .font-mono text-[#FF8C00] tabular-nums
   11px «2,611» .text-gray-400
   11px «Anchored to Bitcoin · block 966,54» .
   11px «My location» .text-micro px-2 py-0.5 rounded-full bord
   11px «BTC» .shrink-0
   11px «75,927» .btc-ticker font-semibold text-emerald-40
   11px «Fit to filtered sites» .map-toolbar-pill__btn map-toolbar-pill__
   12px «Filters» .xl:hidden fixed top-[4.5rem] left-3 z-[6
   11px «30 km» .maplibregl-ctrl maplibregl-ctrl-scale
   11px «© CARTO · OSM» .absolute top-3 left-3 z-[12] text-micro 
   12px «Mission» .text-gray-400 truncate text-label mt-0.5
   12px «British Columbia» .hit-area-row text-[#5BC0BE] hover:underl
   11px «80.2» .border-b border-dotted border-[#5BC0BE]/
   12px «high» .uppercase tracking-wider text-gray-400 t
   12px «Top 5%» .text-[#5BC0BE] text-label
   12px «View full details ↑» .flex-1 py-2 text-label font-medium round
   12px «+ Mission» .flex-1 py-2 text-label font-semibold rou

===== E2 360px chrome squeeze =====
{
 "layerStack": {
  "rect": [
   156,
   -195,
   192,
   950
  ],
  "scrollW": 192,
  "clientW": 192,
  "scrollH": 950,
  "clientH": 950
 },
 "hud": {
  "rect": [
   12,
   109,
   336,
   111
  ],
  "scrollW": 334,
  "clientW": 334,
  "scrollH": 109,
  "clientH": 109
 },
 "toolbar": {
  "rect": [
   -2,
   229,
   364,
   72
  ],
  "scrollW": 362,
  "clientW": 362,
  "scrollH": 70,
  "clientH": 70
 },
 "status": {
  "rect": [
   12,
   672,
   336,
   120
  ],
  "scrollW": 334,
  "clientW": 334,
  "scrollH": 118,
  "clientH": 118
 },
 "footer": {
  "rect": [
   0,
   746,
   360,
   98
  ],
  "scrollW": 360,
  "clientW": 360,
  "scrollH": 97,
  "clientH": 97
 },
 "clipped": []
}

===== E3 first-visit stacking @390 =====
{
 "tour": [
  12,
  376,
  320,
  376
 ],
 "strip": [
  12,
  309,
  367,
  231
 ],
 "sheet": [
  0,
  618,
  390,
  226
 ],
 "overlapTourSheet": 42880,
 "overlapStripSheet": 0,
 "probes": [
  {
   "label": "tour",
   "topCentre": "tour",
   "mid": "tour"
  },
  {
   "label": "strip",
   "topCentre": "strip",
   "mid": "tour"
  },
  {
   "label": "sheet",
   "topCentre": "sheet",
   "mid": "sheet"
  }
 ]
}

===== E4 routes the map leads into @390 =====
/sites/ → {"h1":"All Sites","hScroll":false,"scrollW":390,"smallTargetsUnder44":242,"sample":[{"t":"Skip to main content","w":1,"h":1},{"t":"Stranded\nValue","w":129,"h":43},{"t":"INPUT","w":24,"h":24},{"t":"INPUT","w":24,"h":24},{"t":"INPUT","w":24,"h":24},{"t":"INPUT","w":24,"h":24}],"fixedCoveragePct":0}
/open-data/ → {"h1":"Open Data","hScroll":false,"scrollW":390,"smallTargetsUnder44":13,"sample":[{"t":"Skip to main content","w":1,"h":1},{"t":"Stranded\nValue","w":129,"h":43},{"t":"/data/stranded-sites","w":269,"h":19},{"t":"direct download","w":312,"h":43},{"t":"/data/live-stats.jso","w":202,"h":19},{"t":"direct download","w":336,"h":43}],"fixedCoveragePct":0}
/dashboard/ → {"h1":"Stranded Command Dashboard","hScroll":false,"scrollW":390,"smallTargetsUnder44":14,"sample":[{"t":"Skip to main content","w":1,"h":1},{"t":"Stranded\nValue","w":129,"h":43},{"t":"Open Map","w":144,"h":40},{"t":"Pitch Deck","w":140,"h":42},{"t":"System Status","w":167,"h":42},{"t":"Funding wizard","w":117,"h":30}],"fixedCoveragePct":0}
/provinces/?name=British%20Columbia → {"h1":"Provincial Intelligence","hScroll":false,"scrollW":390,"smallTargetsUnder44":15,"sample":[{"t":"Skip to main content","w":1,"h":1},{"t":"Stranded\nValue","w":129,"h":43},{"t":"Alberta","w":51,"h":16},{"t":"Ontario","w":52,"h":16},{"t":"British Columbia","w":66,"h":36},{"t":"Saskatchewan","w":101,"h":16}],"fixedCoveragePct":0}

===== E5 back-button after opening a site @390 =====
after clicking the nav “Map” link: https://stranded.giveabit.io/map/
pin placed for tapping: {"page":[60,450],"feats":1}
site panel open: true  url now: https://stranded.giveabit.io/map/?site=G12350
after the browser/hardware Back: {"url":"https://stranded.giveabit.io/","sheet":false,"h1":"Stranded Energy,\nBitcoin Access","onMap":false}
exit=0

```
