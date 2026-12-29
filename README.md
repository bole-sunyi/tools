# Tools

Small browser tools hosted on GitHub Pages.

## 访问地址

```text
https://bole-sunyi.github.io/tools/
```

## 工具列表

| 工具 | 路径 |
| --- | --- |
| 工具首页 | `/` |
| CF 节日 Pass 奖励检查 | `/cf-pass-check/` |
| 网店免单抽奖计算器 | `/webshop-lucky-chest/` |
| 圣诞小游戏奖励计算器 | `/minigame-rewards/` |
| 历史反馈风险提示 | `/risk-alert/` |
| Ultimate Survivor 活动计算器 | `/ultimate-survivor/` |
| Mod 取模计算器 | `/mod-calculator/` |
| 游戏时间转换 | `/game-time-converter/` |
| 时间戳转换 | `/timestamp-converter/` |
| 进制转换 | `/radix-converter/` |
| 发布更新内容生成 | `/release-update-helper/` |
| 手机传文件 | `/phone-transfer/` |

## 手机传文件

电脑打开 `/phone-transfer/` 后会生成二维码。手机扫码选择文件，文件通过 WebRTC 点对点传给电脑浏览器，无需安装程序或运行本地服务。Chrome / Edge 可以选择桌面目录直接保存；其他浏览器会使用默认下载方式。

## 游戏时间转换说明

以北京时间为输入基准：

- **夏令时跨天服**：早上 9:00 跨天（慢 3 小时）、下午 18:00 跨天（快 6 小时）
- **冬令时跨天服**：早上 10:00 跨天（慢 2 小时）、下午 19:00 跨天（快 7 小时）
- **正式服时间**：
  - 夏令时（EDT）：比北京时间慢 12 小时
  - 冬令时（EST）：比北京时间慢 13 小时（例：北京 24 日 12:00 → 23 日 23:00）

CF 与 MT 项目使用相同的时间换算规则。

## 历史反馈风险提示

直接打开 `/risk-alert/`：先上传反馈 Bug 库（XLSX / XLS / CSV / JSON），再上传需求 Excel、Word、PDF、截图或文本，页面自动解析并进行模糊匹配。无需本机服务或 MCP，任何人都可独立使用 GitHub Pages 网页。

问题与重点关注依据均引用上传 Bug 库中的原文、复盘备注，并保留文件名、工作表、原始行号和单元格引用。支持常见 Bug 列名、跨工作表以及合并单元格备注，原有私有 JSON 仍可导入。

文件只在浏览器内读取，不提交 GitHub，不写入公开问题库；刷新/关闭页面后需重新选择 Bug 库。组件与 OCR 字库可能从 CDN 下载，文件内容不上传。使用方式及支持范围见 [工具说明](risk-alert/README.md)。`risk-service/` 保留旧的可选服务代码，当前网页不会自动连接。
