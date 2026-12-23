# 我在钓鱼

竖屏低多边形钓鱼小游戏。直接在浏览器中打开 [index.html](index.html) 即可试玩，画面和声音都在本地生成。

轻点水面抛竿。浮漂会轻沉两次再回弹，等红色漂尖完全没入水中，点一下水面提竿。随后滑块进绿区时点击屏幕两次（点哪儿都行）。钓场菜单里新增了免费的「大鱼试钓场」，里面只会刷出大型体态的鱼，方便测试遛大鱼的难度。

遛鱼时顺着竿尖的小箭头横拖，竿尖亮绿表示控稳。鱼摆尾蓄力时停转，猛冲时逆时针放线并压稳鱼竿。大鱼回游时换边压竿，顺时针收线，抓准时机可以多收回一段线。左下方显示放线长度（已放出的线，收线变小）与进度条，可用线余量不足 3 米时会变红。竿身五道金纹全部转青后持续收线即可上岸，也可在 1.6 米内点水面收鱼。一次遛鱼小鱼约 17–28 秒、中型约 26–34 秒、大鱼约 37–50 秒（平均 45 秒左右）。

背包里的图鉴可以预览 8 种鱼的 24 种体态。鱼篮、纪录与金币保存在当前浏览器。

## 开发

源码在 `src/`。在仓库根目录执行 `node src/build.cjs` 生成单文件游戏，无需安装第三方包。源码按依赖顺序拼成一个脚本：基础工具与数据 → 资源（鱼种/湖景/鱼体/音效）→ `State` 状态 → `art` 表现 → `rules`/`fight` 规则 → `ui`/`views`/`menus`/`actions` 界面 → `grid`/`storage` 网格与背包 → `input` 输入 → `game` 组装 → `main` 启动。

测试：`node test/fight.test.cjs`、`node test/rules.test.cjs`、`node test/grid.test.cjs` 无需浏览器，直接单测战斗引擎、流程规则与背包摆放算法；`node test/gauge.test.cjs`、`node test/resume.test.cjs` 与 `node test/qte.test.cjs` 分别验证放线 HUD、切后台回来后的背景重建与点击式提竿 QTE；`node test/bigfish.test.cjs` 验证大鱼试钓场的入口与渲染；`node test/check.cjs --scenario play|miss|sites|menus|boot`（需要本机 Chrome 或 Edge）以 `main` 分支构建（或 `--base` 指定构建）为基线做逐帧差分回归。

[操作与系统说明](docs/说明.md) · [模块分层](docs/架构.md) · [鱼种与体重分档](docs/鱼种参考.md)
