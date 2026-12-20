# D.P. Accounting Solutions — Website

Στατικό site (GitHub Pages, χωρίς build step) του λογιστικού γραφείου D.P. Accounting Solutions, Βενιζέλου 4, Τρίκαλα.

**Live:** https://www.dpeconomy.dpdns.org/ (custom domain μέσω `CNAME`)

## Δομή

```
index.html                 Αρχική (hero, υπηρεσίες, Φορολογικό Ραντάρ, γραφείο, φόρμα)
home-2027.css / .js        Στυλ & «τερματικό» αρχικής
site-2026.js               Κοινό JS αρχικής/privacy (nav, reveal, φόρμα, utm_source)
radar.js                   Φορολογικό Ραντάρ (διαβάζει data/deadlines.json)
motion-3d.css / .js        3D/tilt εφέ (σέβεται prefers-reduced-motion)
pages-2026.css / .js       Υποσελίδες (services/, blog/, faq, tools, κ.λπ.)
site-2026.css              Στυλ privacy.html
data/deadlines.json        Αυτόματα παραγόμενες προθεσμίες (ΜΗΝ το επεξεργάζεστε)
data/overrides.json        Χειροκίνητες έκτακτες/ετήσιες προθεσμίες & παρατάσεις
scripts/build-deadlines.mjs  Παράγει το deadlines.json (τρέχει καθημερινά από GitHub Action)
scripts/set-base-url.mjs   Αλλάζει το δημόσιο domain σε όλα τα αρχεία
scripts/set-booking-url.mjs  Ενεργοποιεί/κρύβει τα κουμπιά online κράτησης
fonts.css + assets/fonts/  Τοπικά fonts (χωρίς Google Fonts)
site.config.json           Τρέχον base URL και booking URL
docs/launch-checklist.md   Βήματα προώθησης (Google Business Profile, social, κριτικές)
```

## Τοπική προβολή

```bash
python3 -m http.server 8000
```

Άνοιγμα: http://localhost:8000

## Αλλαγή domain (π.χ. όταν αγοραστεί .gr)

```bash
node scripts/set-base-url.mjs --check
```

```bash
node scripts/set-base-url.mjs https://www.νέο-domain.gr/
```

Μετά: ενημέρωση `CNAME`, ρύθμιση custom domain + «Enforce HTTPS» στο GitHub → Settings → Pages, και νέα υποβολή sitemap στο Google Search Console.

## Online κράτηση

```bash
node scripts/set-booking-url.mjs https://calendar.app.google/XXXX
```

```bash
node scripts/set-booking-url.mjs --off
```

Χωρίς URL τα κουμπιά έχουν `hidden` (κανένα νεκρό link).

## Φορολογικό Ραντάρ

- Το `.github/workflows/deadlines.yml` τρέχει κάθε μέρα 04:00 UTC, ξαναχτίζει το `data/deadlines.json` και κάνει commit αν άλλαξε.
- Επαναλαμβανόμενες προθεσμίες: κανόνες στο `scripts/build-deadlines.mjs`.
- Έκτακτες/ετήσιες ή παρατάσεις: προσθήκη στο `data/overrides.json` (μορφή `YYYY-MM-DD`).
- Οι ημερομηνίες είναι ενδεικτικές· το site το δηλώνει ρητά.

## Φόρμα επικοινωνίας

FormSubmit → dpeconsolutions@gmail.com. Το κρυφό πεδίο «Πηγή» συμπληρώνεται από `?utm_source=` / `?utm_campaign=` του link (χωρίς cookies), ώστε κάθε αίτημα να δείχνει από ποιο κανάλι ήρθε.

## Έλεγχοι πριν από merge

```bash
node scripts/set-base-url.mjs --check
```

```bash
node -e "JSON.parse(require('fs').readFileSync('data/deadlines.json'))" && echo OK
```

Οπτικός έλεγχος desktop & mobile σε τοπικό server· 0 σφάλματα στην κονσόλα.

© D.P. Accounting Solutions. All rights reserved.
