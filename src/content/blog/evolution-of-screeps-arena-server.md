---
title: "The Evolution of screeps-arena-server"
description: "How screeps-arena-server grew from a local TypeScript match runner into a replay-compatible Arena engine with Season 3 modes, sandbox APIs, strict intent validation, and pathfinding fixes."
pubDate: 2026-05-23
author: "Bacha"
tags: ["screeps-arena", "server", "typescript", "simulation"]
image: "/images/pathfinding-cover.jpg"
featured: true
---

`screeps-arena-server` started as a local TypeScript implementation of a Screeps Arena match runner. The first version already had the basic shape of a real server: game modes, tick processing, bot sandboxes, pathfinding, replay output, snapshots, and deterministic random generation.

But the project did not stay as a simple runner. Over time it became a compatibility-focused simulation engine. Each major change moved it closer to the official Screeps Arena server.

## The First Version

The initial server implementation included the core pieces needed to run AI versus AI matches locally.

It had:

- TypeScript and Node.js runtime code
- an in-memory match runner
- isolated bot execution through `isolated-vm`
- game constants
- six early arena modes
- A* pathfinding
- tick processing
- official-style JSONL replay output
- snapshot serialization and deserialization
- deterministic seeded random numbers
- a CLI for running matches

That first version was already useful, but it was still only a starting point. A local server can run matches without being accurate. The real work started when the engine was compared against official behavior.

## Mechanics Started Becoming More Official

The next stage focused on game mechanics.

Ramparts had to shield objects on the same tile. Body parts had to decay correctly. CTF needed BodyPart pickups. Construct and Control needed area effects, fatigue, construction boosts, and mode-specific runtime behavior. Power Split needed more accurate flag capture rules.

These changes were important because official compatibility is not only about large systems. It is also about small rules that happen every tick.

A wrong rampart damage target changes combat. A wrong BodyPart pickup changes creep bodies. A wrong flag capture rule changes scoring. A wrong fatigue rule changes every movement after it.

## Replay Compatibility Changed the Direction

The project became much more serious when replay compatibility tools were added.

The server gained code for parsing official replay JSONL, converting official tick objects into local engine state, running passive ticks, running AI ticks, and exporting normalized objects for comparison.

This changed the role of the engine. It was no longer just a standalone simulator. It became a system that could be driven by official data and measured against official output.

That forced many details to become stricter:

- object import and export format
- terrain normalization
- decay values
- volatile objects
- stores and energy fields
- spawning data
- dropped resources
- construction state
- player IDs
- mode names
- replay metadata

The server also began supporting bot-local relative imports inside the sandbox, because real AI code often depends on local modules.

## Season-Based Mode Organization

As the codebase grew, game modes were reorganized into a season-specific structure.

Instead of treating all modes as a flat list, the server introduced richer mode definitions, metadata, aliases, arena IDs, and a mode catalog. Season 2 modes were separated from Season 3 work, and Season 3 modes were later registered: Spawn Strike, Power Split, and Escort Run.

This was a major architectural step. Screeps Arena is not one game mode. It is a collection of arenas with different rules, maps, APIs, objects, and win conditions. The server needed a structure that could represent that cleanly.

## The Simulation Kernel Became Stricter

A big part of the evolution was the introduction of a stricter intent pipeline.

Bot API calls are not applied directly. They become commands. Those commands are validated, checked against ownership, target type, range, resources, body parts, cooldowns, and mode rules, then applied in deterministic tick phases.

This made the server more robust and easier to compare against official behavior.

Intent handlers were tightened for:

- `attack`
- `rangedAttack`
- `heal`
- `move`
- `moveTo`
- `pull`
- `harvest`
- `build`
- `repair`
- `spawnCreep`
- `createConstructionSite`
- `transfer`
- `withdraw`
- `pickup`
- tower actions

This is where many official API error codes became important. Returning `ERR_INVALID_TARGET` instead of `ERR_NOT_IN_RANGE`, or `ERR_TIRED` instead of `ERR_BUSY`, can change bot logic. The local server had to match not only world state, but also the exact feedback bots receive from the API.

## Public API Compatibility

The sandbox API became one of the most important parts of the project.

The server introduced a public API registry to centralize constants, prototypes, module exports, sandbox methods, and buildable structure definitions. This helped keep the exposed API deliberate instead of accidental.

Over time, the sandbox gained more accurate behavior for:

- prototypes
- `Store`
- `getObjectById`
- `getObjectsByPrototype`
- terrain access
- object wrappers
- `toJSON`
- spawning proxies
- numeric and official-style IDs
- module import rules
- Season 3 prototype modules
- CostMatrix serialization

This work matters because bots do not interact with the engine directly. They interact with the sandbox. If the sandbox is wrong, the simulation can be internally correct and still behave wrong from the bot's point of view.

## Pathfinding Became a Research Topic

Pathfinding was one of the hardest areas.

The server started with a custom TypeScript A* implementation, but official compatibility required much more than finding any valid path. It required matching the official path choice when multiple paths have similar cost.

Several improvements were added over time:

- default cost matrices
- structure and rampart obstacle rules
- packed CostMatrix serialization
- better goal normalization
- tie-break rules
- preference for certain range goals
- terrain override from files or replay headers
- optional creep inclusion in path cost
- respecting `ignoreCreeps`
- special handling for plain `{x, y}` targets

The latest pathfinding direction made creep obstacles configurable. Creeps can be included in path cost unless `ignoreCreeps` says otherwise, and spawning creeps are handled differently. This gives local movement behavior a better chance of matching official replays in crowded positions.

## Replay Output and Metadata

The replay writer also evolved.

It started by producing official-style JSONL, then became more accurate about metadata, terrain, nested result format, player-side result mapping, and object serialization. Private replays were adjusted to align more closely with official replay structure.

This is important because replay output is not only for viewing matches. It is also the format used by the compatibility checker. If local replay output is shaped differently from official output, comparison becomes noisy or misleading.

## Where the Server Stands Now

By May 2026, `screeps-arena-server` has moved far beyond a basic local match runner.

It now has:

- a structured mode catalog
- Season 2 and Season 3 mode support
- official replay parsing
- engine state creation from official ticks
- normalized object export
- strict intent validation
- sandbox public API matching work
- replay-compatible serialization
- terrain override support
- improved A* pathfinding
- optional creep-aware path costs
- replay metadata alignment
- tooling hooks for compatibility testing and profiling

The project is still not a perfect clone of the official server. That is expected. The official server is not fully documented, and many behaviors only become visible through replay comparison.

But the direction is clear: every commit moved the server away from "a simulator that runs" and toward "a simulator that can be measured against official behavior."

That is the real evolution of `screeps-arena-server`: from local execution to compatibility engineering.
