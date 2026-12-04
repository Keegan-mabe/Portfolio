/* ============================================================
   CONTENT — the project archive
   ------------------------------------------------------------
   One source of truth. Every page that lists projects reads from
   here, so adding or reordering work is a single edit.

   Nothing in this file describes how a project looks. Sizes,
   colours, type and layout live in the theme (css/museum.css);
   class names live in the renderer (js/render.js).

   Paths are relative to the site root. Pages that sit in a
   subfolder pass their own prefix via data-base on the mount,
   so the same record works from / and from /projects/.

   Fields
     num       catalogue number, shown in the card
     name      display name
     slug      folder under /projects/ — also the route
     category  discipline label
     year      as shown
     note      optional extra label (rendered in the accent)
     image     { src, srcset, alt, focal } — focal is object-position;
               srcset lists [path, width] WebP sizes, src is the largest
     imageWide optional alternate for full-width presentation
     surface   'photo' (default) | 'panel' for the dark drawing
     drawing   true when the card shows the working drawing
     edge      true when a render sits on white and needs a hairline
   ============================================================ */

window.KO_PROJECTS = [
  {
    num: '01',
    name: 'Grill Speaker',
    slug: 'grill-speaker',
    category: 'Product Design',
    year: '2025',
    image: {
      src: 'projects/grill-speaker/images/web/main-3840.webp',
      srcset: [['projects/grill-speaker/images/web/main-960.webp', 960], ['projects/grill-speaker/images/web/main-1600.webp', 1600], ['projects/grill-speaker/images/web/main-2400.webp', 2400], ['projects/grill-speaker/images/web/main-3840.webp', 3840]],
      alt: 'Grill Speaker, exploded view of the modular street speaker',
      focal: '50% 50%'
    },
    edge: true
  },
  {
    num: '02',
    name: 'Pure Mountain Fun',
    slug: 'pmf',
    category: 'Design Competition',
    year: '2025',
    image: {
      src: 'projects/pmf/images/web/main-1395.webp',
      alt: 'Pure Mountain Fun, snow play kit laid out on fresh snow',
      focal: '50% 46%'
    }
  },
  {
    num: '03',
    name: 'Stark Watch',
    slug: 'stark-watch',
    category: 'Product Design',
    year: '2026',
    note: 'In development',
    surface: 'panel',
    drawing: true
  },
  {
    num: '04',
    name: 'Basics Packaging',
    slug: 'basics-packaging',
    category: 'Brand & Packaging',
    year: '2026',
    image: {
      src: 'projects/basics-packaging/images/web/1-1444.webp',
      srcset: [['projects/basics-packaging/images/web/1-960.webp', 960], ['projects/basics-packaging/images/web/1-1444.webp', 1444]],
      alt: 'Basics Packaging, four cartons photographed in daylight',
      focal: '50% 50%'
    }
  },
  {
    num: '05',
    name: 'MNLegit',
    slug: 'mnlegit',
    category: 'Brand / Content / Product',
    year: '2025',
    image: {
      src: 'projects/mnlegit/images/web/main-2400.webp',
      srcset: [['projects/mnlegit/images/web/main-960.webp', 960], ['projects/mnlegit/images/web/main-1600.webp', 1600], ['projects/mnlegit/images/web/main-2400.webp', 2400]],
      alt: 'MNLegit, apparel campaign photography',
      focal: '50% 38%'
    },
    imageWide: {
      src: 'projects/mnlegit/images/web/wideboi-1-5400.webp',
      srcset: [['projects/mnlegit/images/web/wideboi-1-960.webp', 960], ['projects/mnlegit/images/web/wideboi-1-1600.webp', 1600], ['projects/mnlegit/images/web/wideboi-1-2400.webp', 2400], ['projects/mnlegit/images/web/wideboi-1-3840.webp', 3840], ['projects/mnlegit/images/web/wideboi-1-5400.webp', 5400]],
      alt: 'MNLegit, apparel campaign photography',
      focal: '50% 50%'
    }
  },
  {
    num: '06',
    name: 'Write and Reveal Wand',
    slug: 'write-and-reveal',
    category: 'Product Design',
    year: '2025',
    image: {
      src: 'projects/write-and-reveal/images/web/hero-1920.webp',
      srcset: [['projects/write-and-reveal/images/web/hero-960.webp', 960], ['projects/write-and-reveal/images/web/hero-1440.webp', 1440], ['projects/write-and-reveal/images/web/hero-1920.webp', 1920]],
      alt: 'Write and Reveal Wand, the wand held in a hand',
      focal: '50% 50%'
    }
  }
];
