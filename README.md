# Mini Games Collection (儿童网页小游戏合集)

本仓库包含三个纯原生 HTML5 / CSS / JavaScript 开发的网页小游戏，无任何第三方依赖或外部请求，原有两款可直接打开；动物岛游戏使用原生 ES 模块，请通过 HTTP 静态服务打开（例如 `python3 -m http.server`）。

## 目录结构

| 目录 | 游戏名称 | 简介 | 启动方式 |
| :--- | :--- | :--- | :--- |
| [`./fish-game/`](./fish-game/) | **《大鱼吃小鱼》（李慕思设计的游戏）** | 控制黄色黄貂鱼（带蓝灰色印鱼伙伴）在海底吃小鱼、鲷鱼、螃蟹与沙丁鱼群不断长大，躲避大鱼与鲨鱼，吃满 110 条通关。 | 打开 `fish-game/index.html` |
| [`./jurassic-ankylosaurus/`](./jurassic-ankylosaurus/) | **《侏罗纪公园：绿甲龙群龙大战》** | 控制绿色甲龙吃无毒远古蕨草与黄金果、避开毒蘑菇，利用绿色草丛保护色隐身，挥动 360° 旋风尾锤反击霸王龙、棘龙、迅猛龙、双冠毒龙与翼龙，并有友军三角龙助战。 | 打开 `jurassic-ankylosaurus/index.html` |
| [`./animal-island/`](./animal-island/) | **《动物岛小侦探 · 四季智力探险》** | 20 关四章：恐龙接桥、鱼群找规律、小鸟住窝、松鼠分松果。每五关换真实玩法，修复四片童话家园。 | HTTP 打开 `animal-island/` |

测试：`node --test fish-game/game.test.js tests/*.test.*`。无构建步骤，无依赖。

动物岛第二版：`island.js` 为当前入口，`chapters/` 为独立关卡数据与验证器，`curriculum.js` 管理状态/迁移/提示，`views.js` 与 `art.js` 负责手绘场景。旧 `app.js` / `engine.js` / `levels.js` 保留供兼容回归，旧 app 不再被页面加载。真实浏览器验收脚本：`tests/animal-island-v2-browser.cjs`（需现有 Playwright Core / 正常 Chromium 沙箱，见第二版 QA 文档）。
