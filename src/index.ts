/**
 * Knowlchemy Context Protocol (KCP) v0.1
 * A source-agnostic protocol for contextual meaning surfacing
 *
 * @license Apache-2.0
 * @see SPECIFICATION.md for full protocol documentation
 */

// =============================================================================
// READING MODES
// =============================================================================

export type ReadingMode = 'skimming' | 'reading' | 'studying';

export const READING_MODE_CONFIG = {
  skimming: {
    label: 'Skimming',
    description: 'Fast overview mode',
    contextLimit: 3,
    scrollVelocityThreshold: 500,
    dwellTimeThreshold: 2000,
  },
  reading: {
    label: 'Reading',
    description: 'Steady reading pace',
    contextLimit: 7,
    scrollVelocityThreshold: 100,
    dwellTimeThreshold: 5000,
  },
  studying: {
    label: 'Studying',
    description: 'Deep focus mode',
    contextLimit: 12,
    scrollVelocityThreshold: 0,
    dwellTimeThreshold: 10000,
  },
} as const;

// =============================================================================
// POSITION SPECIFIERS
// =============================================================================

export type PositionType =
  | 'section'
  | 'paragraph'
  | 'timestamp'
  | 'page'
  | 'heading'
  | 'verse'
  | 'marker'
  | 'range';

export interface PositionSpecifier {
  type: PositionType;
  value: number | string;
  range_end?: number | string;
  offset?: number;
}

// =============================================================================
// QUEUE ITEMS
// =============================================================================

export type QueueItemType =
  | 'atom'
  | 'widget'
  | 'video_clip'
  | 'audio_clip'
  | 'image'
  | 'note'
  | 'source_link';

export interface QueueItem {
  type: QueueItemType;
  ref: string;
  config?: Record<string, unknown>;
}

// =============================================================================
// CONDITIONS
// =============================================================================

export type AtomicCondition = {
  reading_mode?: ReadingMode | ReadingMode[];
  time_on_source?: string;
  time_on_section?: string;
  sections_read?: string;
  has_seen?: string[];
  not_seen?: string[];
  visit?: 'first' | 'returning';
  source_type?: string[];
  library_id?: string[];
};

export type Conditions =
  | { all: Conditions[] }
  | { any: Conditions[] }
  | { not: Conditions }
  | AtomicCondition;

// =============================================================================
// CONTEXT DIRECTIVES
// =============================================================================

export interface ContextDirective {
  id: string;
  source_id: string;
  at: PositionSpecifier;
  queue: QueueItem[];
  when?: Conditions;
  priority: number;
  label?: string;
  created_by: string;
  created_at: string;
  library_id: string;
}

// =============================================================================
// READER STATE
// =============================================================================

export interface ReaderState {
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

// =============================================================================
// WIDGETS
// =============================================================================

export interface WidgetCapabilities {
  audio: boolean;
  fullscreen: boolean;
  export: boolean;
  print: boolean;
  interactive: boolean;
}

export interface WidgetDefinition {
  type: string;
  name: string;
  description: string;
  category: string;
  author: string;
  version: string;
  defaultConfig: Record<string, unknown>;
  configSchema?: object;
  minWidth: number;
  minHeight: number;
  aspectRatio?: number;
  capabilities: WidgetCapabilities;
}

// =============================================================================
// CONTEXT RESOLUTION
// =============================================================================

export interface ContextResolveRequest {
  source_id: string;
  section_index: number;
  page?: number;
  timestamp?: number;
  reader_state?: Partial<ReaderState>;
}

export interface ResolvedQueueItem extends QueueItem {
  atom?: {
    id: string;
    type: string;
    content: string;
    source_title?: string;
    confidence?: 'high' | 'medium' | 'low';
  };
  relevance_score?: number;
  directive_id?: string;
  source_type: 'author' | 'semantic' | 'user_past' | 'library';
}

export interface ContextResolveResponse {
  queue: ResolvedQueueItem[];
  reading_mode: ReadingMode;
  directive_ids: string[];
}
