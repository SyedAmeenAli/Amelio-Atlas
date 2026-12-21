# Social and print sizes in the Poster studio

Source of truth: `src/lib/posterData.ts`. Method: official help pages were searched on 2026-12-19 and the figures were taken from the search results for those pages. The pages themselves were not opened in a browser, so treat every row as "reported" and check the live page before production.

| Preset | Size | Status | Source and note |
|---|---|---|---|
| Instagram feed 4:5 | 1080×1350 | conflict | help.instagram.com/1631821640426723. Feed range 1.91:1 to 4:5; another page says 3:4 is the tall limit. 4:5 is inside both |
| Instagram feed 1:1 | 1080×1080 | reported | same page |
| Instagram feed 1.91:1 | 1080×566 | reported | same page |
| Instagram Story / Reel 9:16 | 1080×1920 | reported | facebook.com/business/help/2222978001316177 (1080×1920 recommended, 600×1067 min). Safe zone 14% top, 20% bottom is Meta's carousel Stories ad guidance, applied as an assumption |
| Facebook 1:1, 4:5 | 1080×1080, 1080×1350 | reported | facebook.com/business/ads-guide/update/image. 1440×1800 is also recommended for 4:5 |
| LinkedIn 1.91:1 | 1200×628 | conflict | LinkedIn ad spec says 628, other pages 627 |
| LinkedIn 1:1, 4:5 | 1200×1200, 720×900 | reported | linkedin.com/help/lms/answer/a426534 |
| X 1:1, 16:9, 4:5 | 1080×1080, 1920×1080, 1440×1800 | reported | help.x.com creative ad specs. Older pages gave 1200×1200 and 1200×628 |
| Pinterest 2:3 | 1000×1500 | reported | help.pinterest.com/en/article/review-pin-specs (old page) |
| YouTube thumbnail | 1280×720 | conflict | support.google.com/youtube/answer/72431 suggests 3840×2160, minimum width 640. 1280×720 comes from Google Ads specs |
| TikTok 9:16 | 1080×1920 | reported | Video ad spec (min 540×960). No static-image spec verified. No safe zone drawn |
| A6, A5, A4, A3, A2, A1 | ISO 216 | standard | Paper sizes, not platform specs |
| US Letter, Tabloid, 18×24, 24×36 in | | standard | Common US sizes |

Rows marked "conflict" have a note in the app explaining which value was chosen. Nothing here is a guarantee that a platform will accept or will not crop an image.
