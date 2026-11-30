# Personal OS · 公开源码

线上站点在 [wrw5w.github.io](https://wrw5w.github.io/)。这里保留对应的 Next.js 源码与展览素材。

使用 Node.js 22.18 或更高版本构建 GitHub Pages。

```powershell
corepack pnpm install --frozen-lockfile
$env:PAGES_PROFILE = '1'
corepack pnpm run build:pages
```

构建输出路径记录在 `.local-preview/pages-output.json`。GitHub Pages 从 `main` 分支发布。GitHub 贡献数据取自公开统计，网络不可用时页面会显示加载失败状态。

源码许可及上游归属见 [LICENSE](LICENSE) 和 [NOTICE](NOTICE)。
