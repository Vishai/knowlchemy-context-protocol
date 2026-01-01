# Knowlchemy Context Protocol (KCP)
## v0.1 — Draft Specification

> A source-agnostic protocol for contextual meaning surfacing

---

## Status & Stability

**Version:** v0.1 (Draft)  
**Stability:** Experimental  

This specification is published to establish authorship, intent, and architectural direction.
Backward compatibility is **not guaranteed** prior to v1.0.

---

## Purpose

The Knowlchemy Context Protocol (KCP) defines **how contextual meaning artifacts ("atoms") and related elements are surfaced to readers** based on:

- Position within a source (section, page, timestamp, heading, etc.)
- Reader behavior (reading mode, dwell time, scroll velocity)
- Reader history (previously seen atoms, visits, highlights)

KCP intentionally **does not define atom schemas, extraction methods, or UI layout**.
It defines the *coordination layer* between content, context, and reader state.

---

## Non‑Goals

KCP explicitly does **not**:

- Define how atoms are generated or extracted
- Mandate the use of AI or automation
- Replace or reconstruct source material
- Specify monetization or licensing models
- Prescribe visual layout or UX patterns

Implementations MAY extend KCP with domain-specific condition types, queue item types, or reader signals, provided core semantics are preserved.

---

## Privacy

KCP does not require collection or retention of personally identifiable reader data.

---

## Core Concepts

### Atom
A discrete, attributed unit of meaning derived from or associated with a source.

### Context Directive
An authored rule that determines **what** context may appear, **where** it applies, and **under what conditions** it should surface.

### Reader State
A snapshot of reader interaction and history used to resolve contextual relevance.

### Widget
An interactive context element with defined capabilities, configuration, and layout constraints.

---

## Reading Modes

Reading modes are *informative classifications* derived from reader behavior.
Implementations MAY use alternative heuristics.

| Mode | Description | Context Limit | Scroll Velocity | Dwell Time |
|------|-------------|---------------|-----------------|------------|
| Skimming | Fast overview | 3 items | > 500 px/s | < 2s |
| Reading | Steady pace | 7 items | 100–500 px/s | 2–5s |
| Studying | Deep focus | 12 items | < 100 px/s | > 10s |

---

## Position Specifiers

Position specifiers describe **where** a directive applies within a source.

### Position Types

| Type | Description | Example |
|------|-------------|---------|
| `section` | Section index | `3` |
| `paragraph` | Alias for section | `3` |
| `timestamp` | Seconds into media | `142` |
| `page` | Page number | `27` |
| `heading` | Heading text | `"Introduction"` |
| `verse` | Verse reference | `"3:16"` |
| `marker` | Custom marker ID | `"marker-abc123"` |
| `range` | Inclusive range | `[10, 25]` |

```ts
interface PositionSpecifier {
  type: PositionType;
  value: number | string;
  range_end?: number | string;
  offset?: number;
}
```

---

## Queue Items

Queue items represent **contextual elements** surfaced to the reader.

### Types

| Type | Description |
|------|-------------|
| `atom` | A knowledge atom |
| `widget` | An interactive widget |
| `video_clip` | A video segment |
| `audio_clip` | An audio segment |
| `image` | An image |
| `note` | User's own note |
| `source_link` | Link to another source |

```ts
interface QueueItem {
  type: QueueItemType;
  ref: string; // Stable identifier resolvable by host system
  config?: Record<string, unknown>;
}
```

> Inline content payloads are out of scope for KCP.

---

## Conditions

Conditions define **when** a directive may apply.

### Grammar

```ts
type Conditions =
  | { all: Conditions[] }
  | { any: Conditions[] }
  | { not: Conditions }
  | AtomicCondition;
```

### Atomic Conditions

| Category | Conditions |
|----------|------------|
| **Behavior** | `reading_mode`, `time_on_source`, `time_on_section`, `sections_read` |
| **History** | `has_seen`, `not_seen`, `visit` |
| **Scope** | `source_type`, `library_id` |

---

## Context Directives

Context directives are the **primary authoring primitive** of KCP.

```ts
interface ContextDirective {
  id: string;
  source_id: string;
  at: PositionSpecifier;
  queue: QueueItem[];
  when?: Conditions;
  priority: number;
  label?: string;
  created_by: string;
  created_at: string; // ISO 8601
  library_id: string;
}
```

---

## Reader State

Reader state informs contextual resolution.

### State Properties

| Category | Properties |
|----------|------------|
| **Position** | `source_id`, `current_section`, `current_page`, `current_timestamp` |
| **Exposure** | `seen_atoms`, `seen_widgets`, `seen_sources` |
| **Timing** | `session_start_time`, `section_start_time`, `total_reading_time` |
| **Dwell** | `section_dwell_times` (ms per section) |
| **Visits** | `visit_number`, `first_visit`, `last_visit` |
| **Interaction** | `highlights`, `notes` |
| **Behavior** | `scroll_velocity`, `reading_mode` |

```ts
interface ReaderState {
  source_id: string;
  current_section?: number;
  current_page?: number;
  current_timestamp?: number;

  seen_atoms: string[];
  seen_widgets: string[];

  session_start_time: string;
  section_start_time?: string;
  total_reading_time: number;

  scroll_velocity?: number;
  reading_mode?: ReadingMode;

  visit_number: number;
}
```

---

## Widgets

Widgets are interactive context elements with defined capabilities and constraints.

### Capabilities

| Capability | Description |
|------------|-------------|
| `audio` | Can play audio |
| `fullscreen` | Can go fullscreen |
| `export` | Can export data/images |
| `print` | Has print-friendly view |
| `interactive` | Responds to user input |

### Definition

```ts
interface WidgetDefinition {
  type: string;           // Unique widget type ID
  name: string;           // Display name
  description: string;
  category: string;       // e.g., "music", "math", "diagram"
  author: string;
  version: string;
  defaultConfig: Record<string, unknown>;
  configSchema?: object;  // JSON Schema for validation
  minWidth: number;
  minHeight: number;
  aspectRatio?: number;
  capabilities: WidgetCapabilities;
}
```

---

## Context Resolution

### Request

```ts
interface ContextResolveRequest {
  source_id: string;
  section_index: number;
  page?: number;
  timestamp?: number;
  reader_state?: Partial<ReaderState>;
}
```

### Response

```ts
interface ContextResolveResponse {
  queue: ResolvedQueueItem[];
  reading_mode: ReadingMode;
  directive_ids: string[];
}
```

### Resolved Queue Item

Resolved items include provenance metadata for attribution and auditability.

| Property | Description |
|----------|-------------|
| `atom` | Full atom data (id, type, content, confidence) |
| `relevance_score` | For semantic matches |
| `directive_id` | Which directive placed this |
| `source_type` | `'author'`, `'semantic'`, `'user_past'`, or `'library'` |

---

## Deprecations

> ⚠️ **Legacy field mappings** — update to new names prior to v1.0

| Deprecated | Use Instead |
|------------|-------------|
| `video_id` | `source_id` |
| `time_on_video` | `time_on_source` |
| `time_on_paragraph` | `time_on_section` |
| `paragraphs_read` | `sections_read` |

---

## Design Principles

- Meaning is layered, not substituted
- Attribution is first‑class
- Interpretation remains human‑governed
- Context adapts to reader intent
- Protocol precedes platform

---

## Type Reference

KCP imports and re-exports from core:

- `AtomType`
- `Anchor`
- `Visibility`

---

© Knowlchemy — Draft Specification
