# LIFE_LINK — Emergency Blood, Organ & Medical Resource Coordination Platform

**LIFE_LINK** is a full-stack, real-time clinical coordination platform connecting trauma centers, blood banks, organ procurement networks, emergency dispatch teams, and verified donors. Designed for zero-latency decision-making during critical medical emergencies, LIFE_LINK combines deterministic clinical algorithms with a live geospatial command center.

---

## Key Capabilities

- **Live Geospatial Command Center**: Interactive regional network map tracking trauma centers, blood banks, mobile donation units, and active ambulance dispatches with real-time ETA and cold-chain status.
- **Clinical Compatibility Engine**: Full ABO/Rh compatibility matrix across Whole Blood, Packed RBCs, Platelets, Fresh Frozen Plasma (FFP), and Cryoprecipitate—complete with substitution rules and clinical warnings.
- **Emergency SOS & Triage Dispatch**: P1/P2/P3 severity scoring (shock index, hemorrhage class, vitals, MELD/SOFA), automated optimal blood-bank ranking via Haversine + traffic-weighted ETA, and one-click ambulance dispatch.
- **Cold-Chain & FEFO Inventory Manager**: Lot-level blood component tracking with First-Expired-First-Out (FEFO) allocation, cold-storage temperature monitoring (`2–6°C`, `-18°C`, `20–24°C`), and automated burn-rate forecasting.
- **Organ & HLA Tissue Exchange**: Active waitlist and donor organ registry (Kidney, Liver, Heart, Lung, Cornea, Bone Marrow) with HLA-A/B/DR mismatch scoring, PRA sensitization adjustments, and live cold-ischemia countdowns.
- **Donor Network & Eligibility Screener**: Verified donor directory, multi-step registration wizard, automated clinical deferral screening, and community blood drive scheduling.
- **Immutable Audit Trail & Analytics**: Hash-chained clinical audit log, regional supply/demand index charts, wastage analytics, and JSON/CSV report exports.

---

## Architecture

```text
LIFE_LINK/
├── src/
│   ├── types/          # Domain models (Blood, Donor, Hospital, Emergency, Organ, Analytics, Auth)
│   ├── engine/         # Clinical & algorithmic engines (Compatibility, HLA, Triage, Routing, Forecast, Audit)
│   ├── data/           # Seed datasets for hospitals, donors, inventory, emergencies, organs & campaigns
│   ├── context/        # Unified React state + live simulation ticker & API sync
│   ├── hooks/          # Custom domain hooks (useCompatibility, useEmergencyDispatch, useInventoryAlerts, etc.)
│   ├── components/     # Modular UI views (Dashboard, Dispatch, Inventory, Donors, Organs, Lab, Analytics)
│   └── styles/         # Clinical dark/light design system tokens, layout, components & animations
├── server/             # Express REST API with JSON persistence & validation middleware
├── tests/              # Vitest + Testing Library unit & component test suite
└── scripts/            # Automation & LOC verification utilities
```

---

## Quick Start

### Prerequisites
- Node.js `>= 20.x`
- npm `>= 10.x`

### Installation & Running

```bash
# 1. Install dependencies
npm install

# 2. Start the backend REST API (port 4000)
npm run server

# 3. Start the Vite frontend dev server (port 5173)
npm run dev
```

### Build & Test

```bash
# Type-check & production build
npm run build

# Run full unit & component test suite
npm test

# Count lines of code
npm run loc
```

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Lucide Icons, Custom SVG Data Visualizations
- **Backend**: Node.js, Express, CORS, File-backed JSON Store
- **Testing**: Vitest, React Testing Library, JSDOM

---

## License

MIT License — built for open medical coordination & emergency response innovation.
