# runtime-diagnostics/ — 运行时不变量系列

[English](README.md) | 中文

运行时检查基础设施。本组持有各包自有不变量配套入口所注册的注册表；它自身不贡献任何产品检查，因此单独加载它不会改变任何产品行为。

| 包 | 职责 | ctx key |
|---|---|---|
| [`invariants/`](invariants/README.md) | 用于包自有运行时不变量检查的可配置注册表 | `ctx.invariants` |

每个工作区包都发布一个 `./invariant` 配套入口，用于注册其精确 npm 包名，检查该包自有的事件或可变数据关系，或说明为何不存在此类关系。子 README 持有注册表契约、过滤语义和当前配套入口映射；[`verify-package-invariants`](../../scripts/verify-package-invariants.ts) 强制执行发布与注册要求，[包不变量 Agent Note](../../.agents/notes/implemented/architecture/2026-07-19-package-invariant-runtime-contracts.md) 持有其设计理由。
