# Synthetic demonstration data — Maple Street Auto

Static, synthetic-only data for interactive marketing demonstrations. It has no backend dependency: import the JSON
directly (Vite supports JSON imports).

| File | Contents |
|---|---|
| `maple-street-auto.json` | the demo shop, opening hours, staff and roles, technician availability (shifts, weekly hours, skill tier, efficiency), facility geometry (7 bays with Birdseye floor-plan rectangles, an 8-spot parking lot with polygons), job menu |
| `dayboard.json` | 10 customers, 11 vehicles, 16 repair orders (type, start time relative to the demo day, planned minutes, jobs, technician, bay or parking location, advisor, timer state, FOH/BOH custody), a pending recommendation, an online booking awaiting confirmation, FOH/BOH lane membership |
| `customer-legacy.json` | Customer Legacy scenarios A–E in full (people, dated relationships, households and fleet accounts with membership history, vehicles, vehicle relationships, ownership transfers), plus summaries of the business scenarios G and H1–H3 shown in the screenshots |

**Source:** the definitions of OptiBay's local preview seed, the same data the marketing screenshots were captured
from (released application `8983d1cdd`). The data was generated from those definitions, not exported from any
database.

**Sanitized:**
- Every person, business, vehicle, VIN and plate is fictional.
- No emails, phone numbers, street addresses, logins, credentials, tokens, keys or database identifiers.
- No production records.
- Staff display names have the "(Preview)" suffix removed.

**Times:** `start` is shop-local wall-clock time and `dayOffset` is relative to the demo day (0 = today). Render them
against the visitor's current date.

The matching screenshots and their manifest are in `public/marketing/screenshots/` (`manifest.json`).
