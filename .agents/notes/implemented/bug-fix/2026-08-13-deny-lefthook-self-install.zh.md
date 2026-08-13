# Agent Note: 拒绝 lefthook 自带的安装脚本

Status: implemented

[English](2026-08-13-deny-lefthook-self-install.md) | 中文

## 问题

`scripts/install-lefthook.mjs` 是本仓库的钩子安装器，它拒绝改动自己并不拥有的 `core.hooksPath`：继承自 system、global 或 local 作用域的值会中止安装，除非用 `DSH_LEFTHOOK_ALLOW_HOOKS_PATH_OVERRIDE=1` 明确指名。这道守卫此前并未保护任何东西，因为 `lefthook` 包自带 `postinstall`，会在 `INIT_CWD` 中执行 `lefthook install -f`，而 `pnpm-workspace.yaml` 曾将其列入允许清单。pnpm 会先运行依赖的安装脚本，再运行工作区根的，因此每一次 `pnpm install` 都会在守卫来得及拒绝之前改写解析出的钩子目录。

于是，凡是在机器上全局设置了 `core.hooksPath` 的贡献者，其自有钩子都会被本仓库的依赖夺走。`lefthook install -f` 会把原占用者改名为 `<hook>.old`，并就地写入自己的 shim，影响所有共用该目录的仓库。从守卫的视角看这次覆盖是静默的：守卫照常报告拒绝并以非零码退出，于是安装失败**且**钩子已被替换。

`lefthook` 的脚本无法通过环境变量关闭：它只在 `CI` 为真值时提前返回，因此没有任何本地设置能抑制它。

## 决策

`allowBuilds` 拒绝 `lefthook`。其二进制仍然可用，因为该包在 `get-exe.js` 中于调用时解析平台可执行文件，而非在安装期间解析，所以 `scripts/install-lefthook.mjs` 仍能找到 `node_modules/.bin/lefthook`，并把同样的三个钩子安装到它自己拥有的 worktree 本地目录中。

本仓库只保留一个钩子安装器，且是带守卫的那个。

## 测试

`scripts/install-lefthook.spec.ts` 覆盖守卫本身。拒绝行为本身由"存在全局 `core.hooksPath` 时执行安装"覆盖：工作区钩子目录被重建，而全局目录保持不变。

## 考虑过的替代方案

**让守卫先执行。** 否决：脚本顺序由 pnpm 决定，不由我们决定。依赖的 `postinstall` 先于工作区根的执行，因此本仓库内任何位置的守卫都无法抢先。

**用环境变量抑制 lefthook 的脚本。** 否决：`postinstall.js` 只认 `CI`，而贡献者不应在本地设置它，且这样做会抑制其他无关行为。

**推动上游修复 lefthook。** 与本次改动并不互斥，也值得去做，但依赖发新版无法保护今天的贡献者；何况拒绝一个我们并不需要的安装脚本，无论上游如何决定都是正确的。

## 后果

守卫现在名副其实：本仓库中任何 `pnpm install` 都无法修改贡献者自己拥有的钩子目录。代价是有一个依赖，其文档化的自安装行为在这里被刻意置为无效——升级 `lefthook` 时需要记住这一点：若未来某个版本把二进制解析挪进安装脚本，这条配置就需要重新评估。
