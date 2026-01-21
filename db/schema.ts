import {
  bigserial,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  primaryKey,
} from "drizzle-orm/pg-core";

import { sql } from "drizzle-orm";

// Enums
export const episodeStatusEnum = pgEnum("episode_status", [
  "created",
  "running",
  "paused",
  "completed",
  "failed",
  "replaying",
]);

export const approvalStatusEnum = pgEnum("approval_status", [
  "pending",
  "approved",
  "denied",
  "overridden",
  "expired",
]);

// Worlds
export const worlds = pgTable(
  "worlds",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    name: text("name").notNull(),
    config: jsonb("config").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("worlds_name_ux").on(t.name)],
);

// Episodes
export const episodes = pgTable(
  "episodes",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    worldId: uuid("world_id")
      .references(() => worlds.id, { onDelete: "restrict" })
      .notNull(),
    scenarioName: text("scenario_name").notNull(),
    seed: text("seed"),
    status: episodeStatusEnum("status").notNull().default("created"),
    currentTick: integer("current_tick").notNull().default(0),
    maxTicks: integer("max_ticks").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("episodes_world_id_idx").on(t.worldId),
    index("episodes_status_idx").on(t.status),
    index("episodes_created_at_idx").on(t.createdAt),
  ],
);

// Agents (scoped to an episode)
export const agents = pgTable(
  "agents",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    episodeId: uuid("episode_id")
      .references(() => episodes.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    role: text("role"),
    traits: jsonb("traits")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    goals: jsonb("goals")
      .$type<{ short?: string[]; long?: string[] }>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("agents_episode_id_idx").on(t.episodeId),
    uniqueIndex("agents_episode_name_ux").on(t.episodeId, t.name),
  ],
);

// Authoritative event log
export const events = pgTable(
  "events",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    episodeId: uuid("episode_id")
      .references(() => episodes.id, { onDelete: "cascade" })
      .notNull(),

    // Monotonic sequence within an episode.
    // Use mode:'number' to avoid JSON BigInt serialization issues in web apps.
    sequenceId: bigserial("sequence_id", { mode: "number" }).notNull(),
    tick: integer("tick").notNull(),
    type: text("type").notNull(),

    agentId: uuid("agent_id").references(() => agents.id, { onDelete: "set null" }),
    operatorId: uuid("operator_id"),

    correlationId: uuid("correlation_id").notNull(),
    causationId: uuid("causation_id"),

    payload: jsonb("payload").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("events_episode_sequence_ux").on(t.episodeId, t.sequenceId),
    index("events_episode_tick_idx").on(t.episodeId, t.tick),
    index("events_episode_agent_idx").on(t.episodeId, t.agentId),
    index("events_episode_type_idx").on(t.episodeId, t.type),
    index("events_episode_correlation_idx").on(t.episodeId, t.correlationId),
    index("events_episode_operator_idx").on(t.episodeId, t.operatorId),
  ],
);

// Optional snapshots
export const snapshots = pgTable(
  "snapshots",
  {
    episodeId: uuid("episode_id")
      .references(() => episodes.id, { onDelete: "cascade" })
      .notNull(),
    tick: integer("tick").notNull(),
    state: jsonb("state").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.episodeId, t.tick], name: "snapshots_pk" }),
    index("snapshots_episode_tick_idx").on(t.episodeId, t.tick),
  ],
);

// Memory
export const memories = pgTable(
  "memories",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    episodeId: uuid("episode_id")
      .references(() => episodes.id, { onDelete: "cascade" })
      .notNull(),
    agentId: uuid("agent_id")
      .references(() => agents.id, { onDelete: "cascade" })
      .notNull(),
    tick: integer("tick").notNull(),
    content: text("content").notNull(),
    importance: real("importance").notNull().default(0),

    // Use jsonb for MVP to avoid array type friction across migrations.
    // Expect an array of uuid strings.
    sourceEventIds: jsonb("source_event_ids")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),

    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("memories_episode_agent_tick_idx").on(t.episodeId, t.agentId, t.tick),
    index("memories_episode_tick_idx").on(t.episodeId, t.tick),
  ],
);

export const memoryRetrievals = pgTable(
  "memory_retrievals",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    episodeId: uuid("episode_id")
      .references(() => episodes.id, { onDelete: "cascade" })
      .notNull(),
    agentId: uuid("agent_id")
      .references(() => agents.id, { onDelete: "cascade" })
      .notNull(),
    tick: integer("tick").notNull(),
    query: text("query").notNull(),
    results: jsonb("results").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("memory_retrievals_episode_agent_tick_idx").on(t.episodeId, t.agentId, t.tick),
  ],
);

// Approval Queue
export const approvalQueueItems = pgTable(
  "approval_queue_items",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    episodeId: uuid("episode_id")
      .references(() => episodes.id, { onDelete: "cascade" })
      .notNull(),
    tick: integer("tick").notNull(),
    agentId: uuid("agent_id")
      .references(() => agents.id, { onDelete: "cascade" })
      .notNull(),
    actionEventId: uuid("action_event_id")
      .references(() => events.id, { onDelete: "cascade" })
      .notNull(),
    status: approvalStatusEnum("status").notNull().default("pending"),

    decisionReason: text("decision_reason"),
    decidedByOperatorId: uuid("decided_by_operator_id"),
    overrideAction: jsonb("override_action"),

    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
  },
  (t) => [
    index("approval_queue_episode_status_idx").on(t.episodeId, t.status),
    index("approval_queue_episode_agent_tick_idx").on(t.episodeId, t.agentId, t.tick),
    index("approval_queue_action_event_id_idx").on(t.actionEventId),
  ],
);
