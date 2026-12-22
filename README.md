# whale-fantasy × 皮肤中心：背景模糊 / 背景遮挡修复

2026-12-22 在本地 DSH Desktop 上做的适配修复。原安装目录不是 Git 仓库，所以用这个独立仓库保存修前快照、修后文件和说明。

## 版本与来源

- 皮肤：`whale-fantasy` 1.0.0「鲸鱼娘 · 未至之境」（dsh-market 安装）
- 皮肤中心：`@linxin666/dsh-client-ui-skin-center` 0.4.33
- DSH：0.3.0-rc.4

`files/` 中保存的是修后版本，目录映射如下：

| 仓库内 | 当前安装位置 |
| --- | --- |
| `files/whale-fantasy/patches.css` | `~/.dsh/skins/whale-fantasy/patches.css` |
| `files/dsh-client-ui-skin-center/lib/client.js` | `~/.dsh/profiles/desktop/node_modules/@linxin666/dsh-client-ui-skin-center/lib/client.js` |

提交 `e12100c` 是修改前的原样快照，`HEAD` 是修复提交；`fix.patch` 是两次快照之间的统一补丁。

## 根因

1. **背景模糊空转**：皮肤中心的全屏 `backdrop-filter` 模糊层在 `body` 下、`z-index:-1`；
   鲸鱼娘的 `ff-lift` 动画把背景视频层从 `-2` 抬到 `1`，又把 `#root` 抬到 `2`。
   视频层在模糊层上面，而 `backdrop-filter` 只能模糊它后面的内容，所以看不到效果。
2. **背景遮挡滑杆无人消费**：皮肤中心把 0–100 的滑杆写成 `body` 上的
   `--dsw-skin-scrim: 0..1`；蓝色幻想等皮肤在 CSS 里用 `var(--dsw-skin-scrim)` 换算，
   鲸鱼娘的 `skin.css` / `patches.css` 完全没有引用这个变量（0 处）。

## 改动

- `client.js`：给 `ensureBlurElement` 创建的全屏模糊层加
  `data-dsh-skin-background-blur` 属性，供皮肤 CSS 精确命中。
- `patches.css`：新增「0c · 皮肤中心背景控制适配」段：
  - `body > [data-dsh-skin-background-blur] { z-index: 1 !important; }`
    让模糊层和视频层同为 1，并靠该层在 DOM 中排在背景层之后而位于其上方；
    `#root` 仍在 2，界面内容不会被模糊。
  - 在背景层尾部加 `::after` 暗色纱，`opacity: var(--dsw-skin-scrim, 0)`；
    遮挡值 0 完全无感，越大视频越淡（100 时为 `#05070D` 纯色）。

## 验证

- `node --input-type=module --check < client.js` 通过。
- `GET /api/skin-center/v2/skins/whale-fantasy/patches` 返回 200，变换后的 CSS
  仍包含两条新规则（89,212 字节）。
- 无头 Chrome 复刻同样的层级与 700ms 层级动画：
  - 修前：背景层 `z-index:1`，模糊层 `z-index:-1`；
  - 修后：两者同为 1，背景层在 DOM 中位于模糊层之前；`backdrop-filter: blur(8px)`
    下条纹边缘最大梯度 255 → 13；
  - 遮挡值 0 → 0.7 时，画面平均亮度 127.5 → 43.1。
- 真实页面刷新后，用户确认「立竿见影」。

## 再次应用 / 回退

从仓库根目录：

```sh
cp files/whale-fantasy/patches.css ~/.dsh/skins/whale-fantasy/patches.css
cp files/dsh-client-ui-skin-center/lib/client.js ~/.dsh/profiles/desktop/node_modules/@linxin666/dsh-client-ui-skin-center/lib/client.js
```

然后刷新 DSH 页面；若 client.js 没被热替换，重启 DSH。

修改前的原文件备份仍在原目录（`patches.css.bak-20261222-skin-center-bg`、
`client.js.bak-20261222-skin-center-bg`）。也可以用本仓库首个提交里的原样快照恢复。

## 注意

- 鲸鱼娘文件已不再匹配 `dsh-market.provenance.json` 中的哈希；皮肤中心的
  「验证完整性」会报异常，**不要点自动修复**，否则会从市场重新下载并冲掉补丁。
- 皮肤或皮肤中心更新/重装会覆盖这两处修改；到时候从本仓库再 `cp` 一次即可。
- 这是本地补丁，未提交给上游仓库。

## 许可与署名

第三方文件与许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 及 `LICENSES/`。
