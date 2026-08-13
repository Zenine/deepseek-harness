# runtime-diagnostics/ — runtime invariant family

English | [中文](README.zh.md)

Runtime checking infrastructure. The group owns the registry that package-owned invariant companions register with; it contributes no product checks of its own, so loading it alone changes no product behavior.

| Package | Role | ctx key |
|---|---|---|
| [`invariants/`](invariants/README.md) | Configurable registry for package-owned runtime invariant checks | `ctx.invariants` |

Every workspace package publishes a `./invariant` companion that registers its exact npm package name, checking an event or mutable-data relationship it owns or explaining why it owns none. The child README owns the registry contract, filter semantics, and the current companion map; [`verify-package-invariants`](../../scripts/verify-package-invariants.ts) enforces publication and registration, and the [package-invariant Agent Note](../../.agents/notes/implemented/architecture/2026-07-19-package-invariant-runtime-contracts.md) owns the rationale.
