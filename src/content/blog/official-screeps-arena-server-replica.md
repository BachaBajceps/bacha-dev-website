---
title: "Official Screeps Arena Server Replica: What Was Built and Why"
description: "A summary of the official server replica project: replay capture, compatibility tests, API checks, strict comparison reports, and why the whole system exists."
pubDate: 2026-05-23
author: "Bacha"
tags: ["screeps-arena", "compatibility", "testing", "reverse-engineering"]
image: "/images/server-sandbox-cover.jpg"
featured: true
---

The official Screeps Arena server is closed-source, but its behavior can still be studied through official matches, replays, logs, and careful comparison. That is the purpose of the official server replica workspace: it is not only a folder of tests, and it is not only a replay archive. It is a compatibility laboratory around the local `screeps-arena-server` implementation.

The goal is simple to describe and hard to achieve: run the same AI code locally, compare it against official server output, and find every place where the local engine behaves differently.

## Why Build a Replica?

For a programming game, small engine differences become large strategic differences.

A creep moving to a different tile on tick 50 can change attack range, target selection, resource collection, and finally the match result. A wrong return code from `spawnCreep`, `moveTo`, `pickup`, or `withdraw` can make a bot choose a completely different branch of logic. A replay that looks mostly correct can still hide a serious simulation bug.

That is why the replica project exists. It gives the server implementation a ground truth: the official server.

Instead of guessing from documentation, the project captures real official data and compares the local engine against it.

## What Was Built?

The project grew into several connected tools.

First, there is the compatibility checker. It can load official replay data, run local simulations, and compare normalized objects, events, positions, economy values, combat values, and final results.

Then there is the official automation package. This is used to run AI folders through the real Screeps Arena client, collect official replays, store game logs, and keep the raw artifacts needed for future comparisons.

There is also a large API test suite. It checks public sandbox behavior, constants, prototypes, error codes, host-side import rules, object serialization, and Season 3-specific API details.

Finally, there are generated AI test cases. These are not meant to be strong bots. They are diagnostic bots designed to trigger edge cases: invalid targets, missing body parts, tired creeps, full stores, wrong ownership, impossible transfers, blocked movement, tower cooldowns, spawn errors, and many other cases.

## Replay Comparison Became the Center

The most important part of the project is strict replay comparison.

The checker does not only ask, "Did the bot win?" It asks much smaller questions:

- Did the same objects exist on the same ticks?
- Did creeps stand on the same positions?
- Did actions return the same error codes?
- Did energy values match?
- Did combat damage match?
- Did resources decay at the same time?
- Did construction, spawning, and movement happen in the same phase?
- Did the final result match the official match?

This strictness is uncomfortable but necessary. A relaxed comparator can make the project look better than it is. A strict comparator shows where the local engine is still wrong.

Some differences can be normalized safely, such as generated object IDs or player-side mapping. But gameplay differences should stay visible. If a creep moves differently, if energy changes differently, or if an intent returns the wrong value, the report should show it.

## Season 3 Became the Main Target

The project increasingly focused on Season 3 arenas: Spawn Strike, Power Split, and Escort Run.

That required new official fixtures, new API surface checks, and many error-case bots. Season 3 also pushed the replica toward more accurate sandbox behavior, because the public API is part of the game. A local engine can simulate movement correctly and still be wrong if `getObjectById`, `Store`, `CostMatrix`, prototypes, module imports, or object JSON output behave differently from the official sandbox.

This is why the replica includes both replay-level comparison and API-level contract tests.

## The `--step-ahead` Idea

One useful feature added later was `--step-ahead`.

Instead of only comparing tick `N` to tick `N`, the checker can seed a local shadow state at one official tick and compare the local result against a later official tick. This helps isolate divergence. If the local engine starts from official state at tick 100 and already differs by tick 101, the bug is probably in one tick of simulation. If it only diverges after many ticks, the bug may be cumulative.

This is important because long matches can hide the original cause of a mismatch.

## Why This Matters

The replica project turns reverse engineering into an engineering loop.

The workflow becomes:

1. Capture official behavior.
2. Run the local engine.
3. Compare strictly.
4. Find the first meaningful divergence.
5. Fix the server.
6. Re-run the same fixtures.

That loop is much better than relying on manual inspection or intuition. It allows the local server to improve one mechanic at a time while keeping old behavior under test.

The result is a practical foundation for building a Screeps Arena server that behaves close enough to the official one to be useful for bot development, tournament testing, and deeper research into game mechanics.

The project is not finished, and that is the point. The replica is a measuring system. Every new official replay, every new API test, and every new strict report makes the local server harder to fool and easier to improve.
