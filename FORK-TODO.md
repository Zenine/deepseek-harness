# Fork 工作记录

本文件只存在于本 fork 的 `integration` 分支，**不进入任何主题分支，也不提交给上游**。主题分支保持干净，随时可以直接出补丁交付。

上游：`deepseek-ai/deepseek-harness`。该仓库已关闭 Issues 与 Pull Requests，唯一对外渠道是 GitHub Discussions。

## 分支约定

| 分支 | 用途 |
|---|---|
| `master` | 纯上游镜像，永不提交。同步：`git fetch origin && git push fork origin/master:master` |
| `docs/package-group-table` | 分组表补 `mcp/` 与 `runtime-diagnostics/`，新建 `runtime-diagnostics` 组 README |
| `chore/verify-package-groups` | 新增 `verify-package-groups` 门禁（基于上一条） |
| `fix/lefthook-postinstall-clobber` | `allowBuilds` 拒绝 lefthook 自带安装脚本 |
| `docs/agents-layout-pointer` | 删除 `AGENTS.md` 中失准的包分组枚举 |
| `integration` | 合并全部主题分支；本地实际使用的分支，上游推进后 rebase |

已开启 `rerere`（仓库级），反复 rebase 时不必重复解同样的冲突。

## 已完成

四个主题分支均已推送，各自通过相关 `doc-sync` 门禁；需要 Agent Note 的两项已按仓库双语规范补齐。

已向上游 Discussions 提交三条验证性评论（均为补充既有报告，未新开帖）：

- [#139](https://github.com/deepseek-ai/deepseek-harness/discussions/139) — `pnpm install` 覆盖用户全局 git hooks。定位根因：`lefthook` 包自带 postinstall 在仓库守卫之前执行，`allowBuilds` 允许了它。指出原提案（把拒绝降级为非致命）会掩盖损害。
- [#149](https://github.com/deepseek-ai/deepseek-harness/discussions/149) — `workspace-write` 递归删除。修正后端差异：bwrap 的 bind mount 使 workspace 根成为挂载点，删除返回 `EBUSY`；Landlock 与 Seatbelt 无此保护。指出修复建议无法落在 `ctx.fs`，因为该 Service Definition 没有删除操作。
- [#159](https://github.com/deepseek-ai/deepseek-harness/discussions/159) — `fs-sandbox` post-check 竞态。补充：竞态窗口是四次路径名解析而非一次，因 staging 目录建在目标目录内部；并指出该 TOCTOU 在 `dsh-fs-sandbox` 模块 JSDoc 中已被显式接受，而该 PoC 推翻了接受它所依据的威胁模型前提。

## 待办

**盯回复。** 三条 Discussion 均已自动订阅。`#159` 若被采纳，修复方向会从加固 fs fence 转为限制默认组合中 bash 与 fs 的并发能力，属架构级决定，可能有后续讨论。

**按需交付补丁。** `#139` 原作者表示愿意提供补丁；若维护者索要，可从 `fix/lefthook-postinstall-clobber` 直接出 `git format-patch`。

**文档三项暂不投递。** 分组表、门禁、`AGENTS.md` 布局块三条改动价值低于仓库当前 Discussions 的水位（沙箱逃逸、数据删除、协议正确性），发布期投递会稀释信噪比。分支保留，待上游开放 PR 或有人问及相关问题时再取用。

其中唯一有独立价值的观察：`AGENTS.md` 恰好卡在 `verify-doc-budgets` 的 1900 词上限，而文档规范在文件超出目标值时冻结上限，因此该文件在机制上无法被更新——18 个包分组的漂移由此无人能修。这是自伤型设计，维护者未必察觉，可在合适时机单独提出。

## 使用注意：install 会覆盖全局 git hooks

修复只存在于 `fix/lefthook-postinstall-clobber` 与 `integration`。在 `master` 或任何未含该修复的分支上执行 `pnpm install`，`lefthook` 包自带的 postinstall 仍会执行 `lefthook install -f`，把 `core.hooksPath` 指向的目录改写掉——若该值来自全局配置（husky、公司统一钩子、多 agent 宿主机等常见配置），被覆盖的是使用者自己的全局钩子，原文件被改名为 `<hook>.old`，且影响共用该目录的所有仓库。

日常在本 fork 工作请留在 `integration` 分支。确需在其他分支执行 install 时，用 `CI=true pnpm install`——`lefthook` 的 postinstall 在 `CI` 为真值时提前返回，不会写入任何钩子目录。

注意 `DSH_LEFTHOOK_ALLOW_HOOKS_PATH_OVERRIDE=1`（仓库报错信息推荐的做法）**不能**避免这次覆盖：它只放行仓库自己的守卫脚本，而依赖的 postinstall 早于守卫执行，照跑不误。

## 下一步方向

静态阅读能发现的问题已接近见底（文档漂移、构建脚本、依赖配置）。当前 Discussions 中有分量的报告均来自真实使用（沙箱边界、流式协议、平台特定崩溃）。若要持续产出，需要实际运行 dsh；或继续核实他人提交的安全报告——后者命中率更高，本轮三条评论即为此类。
