# LIFE_LINK Architecture Overview

LIFE_LINK is structured as a modular clinical coordination platform with clear separation between domain models, deterministic clinical engines, reactive state management, and RESTful persistence.

## Layer Responsibilities

1. **Domain Models (`src/types/`)**: Strict TypeScript interfaces for blood components, donor vitals, hospital cold-chain sensors, ATLS trauma triage, HLA organ offers, and hash-chained audit events.
2. **Clinical Engines (`src/engine/`)**: Pure, unit-tested TypeScript functions implementing ABO/Rh compatibility, FEFO batch selection, 6-locus HLA matching, ATLS shock-index triage, Haversine routing, pediatric dosing, hemovigilance reaction classification, PBM stewardship, and HL7 FHIR R4 serialization.
3. **REST API (`server/`)**: Express server exposing `/api/inventory`, `/api/emergencies`, `/api/donors`, `/api/organs`, and `/api/analytics` backed by a JSON persistence store.
4. **Interactive UI (`src/components/`)**: Real-time SVG geospatial network mesh, supply-demand curves, SOS triage modal, command palette (`Ctrl+K`), and dark/light clinical themes.
