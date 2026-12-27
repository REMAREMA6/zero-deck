# User requirements: ZeroDeck

Context of use: [context-of-use.md](context-of-use.md). None are confirmed by the owner yet.

| No. | Requirement | From | How it is tested |
|---|---|---|---|
| R1 | No screen claims a file or link is safe | Issue #9 outcome 6 | Read every result state |
| R2 | Every control does something | Issue #9 outcome 7 | Press each one |
| R3 | Text contrast at least 4.5:1 | WCAG 2.2, 1.4.3 | axe-core |
| R4 | Targets at least 24 by 24 CSS px on web, 48 dp on Android | WCAG 2.2, 2.5.8; Material | Measure |
| R5 | Each page has a title and a heading | WCAG 2.2, 2.4.2 and 1.3.1 | axe-core |
| R6 | No sideways scrolling at 320 px | WCAG 2.2, 1.4.10 | Measure |
| R7 | Every control works from the keyboard and shows focus | WCAG 2.2, 2.1.1 and 2.4.7 | Tab through |
| R8 | Words the user knows | Nielsen heuristic 2 | Read every screen |
| R9 | One name and one way of doing things on every screen | Nielsen heuristic 4 | Compare screens |
