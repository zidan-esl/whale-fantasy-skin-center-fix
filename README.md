# 鲸鱼娘 · 未至之境 × 皮肤中心背景适配

一个可直接从 DSH 插件页安装的 bundle：装好「鲸鱼娘 · 未至之境」视频皮肤，并让皮肤中心的「背景模糊」「背景遮挡」滑杆对这套皮肤生效。

## 从地址安装

在 DSH 的 **插件 → 添加插件** 里粘贴：

<https://github.com/zidan-esl/whale-fantasy-skin-center-fix>

或 Git 简写 `github:zidan-esl/whale-fantasy-skin-center-fix`。

要求：

- DSH 0.3.0-rc.4 或更新的 0.3.x
- 已启用 `@linxin666/dsh-client-ui-skin-center`（按 0.4.33 验证）
- 如果仓库还是 **private**，那台电脑需要有这个仓库的 Git 访问凭据；要发给别人用，得把仓库改成 public

首次激活时，它会把鲸鱼娘 1.0.0 的完整皮肤复制到 `$DSH_HOME/skins/whale-fantasy`，并把 `skin-center-active.json` 里的 `active` 设成 `whale-fantasy`。这个自动选中只做一次：以后你切换到别的皮肤，重新加载不会再被改回来。装完刷新 DSH 页面；如果页面没拿到新客户端模块，重启 DSH。

## 它怎么修

- **Host 半边** `index.js`：把 `assets/whale-fantasy/` 复制到 `$DSH_HOME/skins/whale-fantasy`，首次安装顺便写 active 状态（保留原有的 `background` 设置）。
- **Client 半边** `client.js`：皮肤中心在 `body` 下插入的模糊层本来在 `z-index:-1`，而鲸鱼娘把视频层抬到了 `1`、`#root` 在 `2`。客户端会在模糊层出现时给它加标记、注入 CSS 把它抬到 `z-index:1`，并给背景层加 `--dsw-skin-scrim` 驱动的暗色纱。
- **原皮肤和皮肤中心文件都不改**：`assets/whale-fantasy/` 是 1.0.0 原样（含市场 provenance、许可、视频），皮肤中心的「验证完整性」仍然通过。修复只在鲸鱼娘是当前皮肤时生效。
- **要求皮肤中心已启用**：没有 `@linxin666/dsh-client-ui-skin-center` 就没有皮肤渲染器和这两条滑杆；这个 bundle 不安装它。
- 卸载 bundle 会撤掉修复，但不会删除已经复制进去的皮肤。要彻底卸载皮肤，在皮肤中心里卸载。
- 之前本机手工打的两个补丁（改 `patches.css` 和 skin-center 的 `client.js`）已经由这个 bundle 取代；旧快照留在 git 历史里（`e12100c`..`581acf3`）。

## 文件

| 文件 | 用途 |
| --- | --- |
| `package.json` / `cordis.patch.yml` | DSH bundle 声明与唯一的插件行 |
| `index.js` | 复制皮肤、首次选中 |
| `client.js` | 运行时注入模糊层与遮挡纱的兼容 CSS/DOM |
| `assets/whale-fantasy/` | 完整、未改动的鲸鱼娘 1.0.0 皮肤 |
| `locale/` / `docs/DETAIL.md` / `icon.svg` | 插件显示元信息与详情 |

## 开发验证

- `node --check index.js`、`node --check client.js`、`json.load(package.json)` 通过；`npm pack --dry-run` 列出 22 个文件（约 7.0 MB）。
- 临时 `DSH_HOME` 模拟 host：首次运行后皮肤与视频齐全、provenance 九个文件哈希全对；`active` 从别的皮肤切到 `whale-fantasy`，原 `background` 设置保留；第二次运行（模拟用户切走后再加载）不再改 `active`。
- 无头 Chrome 加载真实 `client.js`：模糊层被加上 `data-dsh-skin-background-blur`，计算后 `z-index` 与背景层同为 1（背景层在 DOM 里更早）；`backdrop-filter:blur(8px)` 下边缘梯度 255→13；`--dsw-skin-scrim` 0→0.7 时画面亮度 127.5→43.1；effect cleanup 会移除注入的 style。
- 在本机 DSH Desktop 上通过 `plugin_manager.install_bundle` 以绝对目录真实试装，返回 `application: "applied"`，profile 的 bundle 行 `whale-fantasy-skin-center-fix` 已启用；安装后 `~/.dsh/skins/whale-fantasy/patches.css` 被复制为市场原版（SHA 前缀 `23472619355f8dee`），原皮肤 provenance 因此仍然一致。

## 许可与署名

`assets/whale-fantasy/` 的署名与许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 和 `assets/whale-fantasy/LICENSE`。
