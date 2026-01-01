# Knowlchemy Context Protocol (KCP)

> A source-agnostic protocol for contextual meaning surfacing

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![npm version](https://img.shields.io/npm/v/@knowlchemy/kcp.svg)](https://www.npmjs.com/package/@knowlchemy/kcp)

---

## What is KCP?

KCP defines **how contextual meaning artifacts ("atoms") are surfaced to readers** based on:

- Position within a source (section, page, timestamp, heading, etc.)
- Reader behavior (reading mode, dwell time, scroll velocity)
- Reader history (previously seen atoms, visits, highlights)

KCP is the *coordination layer* between content, context, and reader state. It does **not** define atom schemas, extraction methods, or UI layout.

---

## Installation

```bash
npm install @knowlchemy/kcp
```

---

## Usage

```typescript
import type {
  ContextDirective,
  ReaderState,
  ContextResolveRequest,
  ContextResolveResponse,
} from '@knowlchemy/kcp';

// Define a context directive
const directive: ContextDirective = {
  id: 'dir-001',
  source_id: 'book-abc123',
  at: { type: 'section', value: 3 },
  queue: [
    { type: 'atom', ref: 'atom-xyz789' },
  ],
  when: { reading_mode: 'studying' },
  priority: 10,
  created_by: 'user-123',
  created_at: '2025-01-01T00:00:00Z',
  library_id: 'lib-default',
};
```

---

## Specification

See [SPECIFICATION.md](./SPECIFICATION.md) for the full protocol documentation.

---

## Design Principles

- Meaning is layered, not substituted
- Attribution is first-class
- Interpretation remains human-governed
- Context adapts to reader intent
- Protocol precedes platform

---

## License

Apache 2.0 — see [LICENSE](./LICENSE)

---

© Knowlchemy
