# 风灯遗迹

Windows x64 俯视角动作 RPG。客户端用 Lin 编写，Raylib 负责窗口、图形、键鼠和音频。开发服和客户端是两个进程。开发服把逻辑网关、场景网关、两个场景主机和内存存储放在一起，只对本机开放。

## 试玩

解压整个 `Stoneward-win64.zip`，双击 `Play.cmd`。第一位玩家是行舟。另开 `Player2.cmd` 可以让晚星进入同一个世界。开发服在最后一名玩家离开 45 秒后自动关闭，关服会清空内存数据。手动运行 `StonewardServer.exe` 可以一直保留本次进程里的数据。

| 体验 | 操作 |
| --- | --- |
| 找到四区交界处 | 按 M 查看地图，点「前往中央遗迹」。按 F3 可观察房间号与累计交接次数 |
| 探索四境 | 点击小地图下的「出发」去最近的营地。按 M 点选地标自动行走，空地左键标记，右键前往。行图打开时停步，合上后继续。WASD 或方向键接管，Esc 取消，滚轮缩放 |
| 认路 | 松树、枫叶、灯蛾、雪花分别代表青岚、金枫、萤光和霜白。行图、小地图和路边旗帜都有相同的旗徽。金色箭头标出拐点，剩余距离按实际路线计算 |
| 守灯人 | 行图选择「探索最近营地」，进营地按 F 问路。点亮第一盏风灯解锁野外随行灯蛾，四盏全亮后会变成金翅灯蛾 |
| 休整与复活 | 靠近营地或风灯可回血，主动攻击会打断休整。野外倒下按 Enter 在本区最近的已发现据点复活，未发现据点时回到中央石门附近 |
| 打怪与成长 | 左键点怪追击，长按左键或 K 普攻。Q 重击，E 旋风斩，R 治疗并套盾，空格朝移动方向闪避 |
| 挑战精英 | 按 J 点「前往精英巡逻点」。红圈开始蓄力后，沿箭头闪避或靠近目标按 Q 打断。击败后显示实际入账的材料、经验、金币和委托进度 |
| 领取委托 | 累计击败野外精灵或遗迹守卫五次，按 J 领取铁剑。B 查看行囊，经验药水每瓶加 25 经验。战力在下次进入战斗场景时换算为属性 |
| 组队合作 | P 邀请附近角色，对方按 Y 接受。队长靠近石门按 F 进入副本。鼠标指向近处队友按 R 可给对方加盾 |
| 跨区同行 | 组队后按 P 点「跟随队友」。切换窗口时仅主动选择的跟随继续，按方向键或 Esc 即可停止。M 显示大世界中的队友位置 |
| 挑战守卫 | 落锤前沿箭头离开红圈，半血后留意第二锤。空格可冲刺，仍会受伤。F 再战，Enter 返回世界 |
| 其他 | Enter 世界聊天，P 提供固定短句，L 信箱，Tab 战力榜，V 静音，F1 指引，F2 收起界面，F11 全屏 |

树干和房屋会挡住脚步、冲刺和攻击。树冠遮住角色时会淡出，灌木、路灯、矮柱和浅水可以穿过。点在树干或屋内时，目标会移到附近的空地。追击、跟随和地图导航都能绕行。前往远处风灯时会经过顺路的营地。

UI 打开时服务器仍在推进。20 处营地和 4 座风灯由开发服按角色编号记录。跨区、进出副本、重连会保留进度，关服清空。客户端和开发服需使用同一份地形及预警格式，握手版本为 `ruins-4`，升级前请先退出旧版开发服。中文显示使用 Windows 等线粗体或黑体，字库由构建脚本按源码提取，自由聊天中的生僻字或字库外字符可能显示为问号。角色编号 1 至 9 供本机测试，不要让两个窗口占用相同编号。

### 四境精英

| 区域 | 预警与蓄力时间 | 应对方式 | 材料 |
| --- | --- | --- | --- |
| 青岚林地 | 芽灵的荆棘震荡，1.18 秒 | 离开芽灵周围 76 米 | 青岚叶晶 |
| 金枫丘陵 | 焰灵的飞火，0.81 秒 | 立即离开锁定的落点，半径 47 米 | 金枫火晶 |
| 萤光泽地 | 夜蝠的夜潮，1.36 秒 | 进入距夜蝠不足 32 米的中心，或退到 102 米外 | 萤光紫晶 |
| 霜白雪原 | 霜灵的冰瀑，1.60 秒 | 离开锁定的落点，半径 89 米 | 霜白冰晶 |

落点在蓄力开始时确定。空格用于快速位移，仍在红圈内会受伤。击杀者和同区 180 米内的存活队友各得 2 枚当地材料、95 经验、55 金币。治疗队友也能获得这份奖励。普通怪奖励归击杀者。精英在被击败 22 秒后重生。

## 编译与打包

在同一父目录放置 `line-mmo`、`line`、`raylib` 三个仓库。需要 Lin 0.19.4、Windows 自带的 PowerShell 和 tar，以及 PATH 上的 MinGW-w64 x64 GCC。游戏调用相邻仓库的 [Raylib 构建脚本](../../raylib/scripts/build_shared.ps1)。首次构建下载并校验 Raylib 5.5 源码，运行库缓存在 `raylib/.lin/native/win64`。打包时会将 DLL 和两份许可证复制到 `dist`。运行试玩包无需安装构建工具。

```powershell
# 在 line-mmo 根目录运行
.\build-game.ps1 -Zip
.\dist\Play.cmd
.\dist\Player2.cmd
```

开发时可分别在终端启动 `.\dist\StonewardServer.exe --port=17410` 和 `.\dist\Stoneward.exe --port=17410 --slot=1`。客户端支持 `--width=1280 --height=720`。双开时可用 `.\dist\Stoneward.exe --slot=2 --mute` 让第二个窗口静音，按 V 可恢复。源码改动后先退出对应程序，单独重编客户端可用 `.\build-game.ps1 -ClientOnly`。

### 无窗口测试

```powershell
$env:STONEWARD_TEST_DLL = (Resolve-Path .\dist\raylib.dll).Path
lin test -v ./client/src/engine
lin test -v ./client/src/view
lin test -v ./shared
lin test -v ./src/world
lin test -v ./src/logic
lin test -v -f TestMmoM1MemoryBackend ./src/server
lin test -v -f TestPlay ./client/src/net --race --no-cache
lin test -v ./client/src/game --race --no-cache
lin test -v ./client/src/ui --race --no-cache
```

### M4 联机验收

在仓库根目录使用 PowerShell 运行。无需手动启动开发服或打开图形窗口。默认测试会断开队员的逻辑连接和队长的场景连接，分别检查队伍、场景、移动和攻击。下面的完整验收还会让角色静置一分钟、打完断线后的副本，并用同一角色连续再战，约需六分钟。

```powershell
lin test -v -f TestPlay ./client/src/net --race --no-cache
lin test -v -f TestSessionLoot ./client/src/game --race --no-cache
$env:STONEWARD_ACCEPTANCE = '1'
try {
    lin test -v -f TestM4 ./client/src/game --race --no-cache
} finally {
    Remove-Item Env:STONEWARD_ACCEPTANCE
}
```

- **跨区**。静止玩家和移动玩家连接同一台开发服。穿过相邻区和对角区，检查快照里每个角色只有一份，场景 TCP 保持连接，护盾和闪避冷却延续。另行注入过期场景消息，确认当前场景不受影响。
- **断线**。转发器直接切断一条 TCP 连接。队长掉线后，队员接任并可以独自通关。重连的角色回到大世界。奖励仍按开战时的成员名单发放，过期房间的入账消息只刷新背包和角色数据。
- **延迟与再战**。测试转发器为上下行各增加 50 毫秒，帧按到达时间排队，保留顺序。日志中的回声时间还包含本机调度和游戏帧等待。先原地等待团灭，再连续通关十次。对照预警圆心和半径、闪避次数、伤害飘字总和、经验、金币、背包和委托进度。此项验证固定延迟，未模拟丢包和网络抖动。

### M5 地形和路径验收

客户端和开发服编译时都嵌入 [terrain.bin](../shared/src/terrain.bin)。在 6000 × 6000 的世界里，每个 4 × 4 的格子用两位分别记录实体和转弯余量。手动移动、冲刺、服务器判定和本地预测共用脚底碰撞。自动寻路先检查直线，再用八方向 A* 寻找拐点。跨主机时继续沿同一条路线走。

修改 [world.csv](assets/world.csv) 后用 Node 生成碰撞数据，再重新打包两端。绘制整个世界的 `paint.cjs` 会自动执行生成步骤。已有仓库直接运行 `--check` 就能核对地形，无需安装绘图库。

```powershell
node client/tools/terrain.cjs --check
# 仅在编辑过场景后执行下一条
node client/tools/terrain.cjs
lin test -v ./shared --no-cache
lin test -v -f TestPlaySpawnsAndPursuit ./src/world --race --no-cache
lin test -v ./client/src/ui --race --no-cache
```

- 共享包在 20 个营地、4 座风灯和中央遗迹之间逐段检查 600 条有向路线，并用不同帧间隔控制角色实际走到终点。
- 世界测试检查四区怪物出生点和绕屋追击。客户端测试对照撞墙冲刺的预测与服务器位置，再将目标点在屋后，检查角色确实从侧面经过。三客户端测试覆盖跨主机跟随、非队员视野、离队清理和后台停步。
- `--journey` 和 `--circuit` 会在松针驿绕屋并打开行图。截图 `detour.png` 展示拐点，`route.png` 展示去风灯的剩余路线。附加 `--width=1680 --height=720` 可以检查宽屏布局。

### M5 野外战斗验收

```powershell
lin test -v -f TestElite ./shared --no-cache
lin test -v -f TestElite ./src/world --race --no-cache
lin test -v -f TestElite ./client/src/view --no-cache
lin test -v -f TestEliteCooperation ./client/src/ui --race --no-cache
```

检查覆盖圆环两侧、墙体、营地、正在交接的玩家、重复结算和闪避方向。三客户端测试让两名队员进入同一个预警圈，其中一人冲刺离开，另一人留在原地承受伤害。第二次蓄力时用重击打断。击败精英后核对两名队员和附近非队员的材料、金币和委托进度，再跨区折返，检查怪物没有提前刷新。

### 实机巡游

以下实机测试需要启动开发服和可用的图形设备。隐藏窗口仍会渲染真实画面，使用空闲的角色编号即可。截图保存在可执行文件旁。

| 命令 | 检查内容 |
| --- | --- |
| `.\dist\Stoneward.exe --tour --slot=3` | 连续穿越四区、进入副本、击败守卫、结算 |
| `.\dist\Stoneward.exe --journey --slot=3` | 增加自动行走到松针驿、问路、绕屋、预览路线、点灯和回程 |
| `.\dist\Stoneward.exe --circuit --slot=3` | 跑完四座风灯再回中央遗迹，检查四灯记录和守卫奖励 |
| `.\dist\Stoneward.exe --hunt=3 --slot=3` | 从出生地进入萤光泽地营地，通过委托页寻路，闪避、打断、击败夜蝠并核收紫晶。区域编号 1 到 4 按上表顺序选择，使用新开开发服和空闲角色 |
| `.\dist\Stoneward.exe --smoke` | 只做入场截图 |
| `.\dist\Stoneward.exe --benchmark` | 预热后采样约 4.5 秒。与巡游参数共用时连续采样，截图会占用帧时间 |

### 架构

- `shared/src` 共享世界常量、24 处地标坐标、地形碰撞、寻路、输入意图、方向运动、冲刺和快照。逻辑协议继续使用根包的 `line_mmo.protocol`。
- `devserver/src` 启动试玩配置。普通内存服和压测沿用原有坐标及战斗配置。开发入口只签发本机测试登录票。
- `src/net` 在后台收发逻辑、场景两条 TCP 连接。跨区使用既有场景连接，先发送源房间最后的输入确认再交接。独立副本切换时丢弃上一场景的迟到帧。
- `src/game` 在主线程更新本地预测和远端插值。服务端每约 20 毫秒模拟一次，约 80 毫秒下发附近实体。交接延续位移、生命、护盾和冷却。队伍成员能跨区看到彼此的位置，离队后恢复普通可见范围。结算按服务端总计，入账等待逻辑服确认。
- `src/engine`、`src/view` 和 `src/ui` 管理资源、相机、深度、战斗特效和中文界面。整个世界为 6000 × 6000，四块纹理按同一世界坐标对齐。两台场景主机各承载两个分区，客户端持续显示相邻区域的实体。
- `assets` 已含运行时美术和声音。可选离线工具 `tools/paint.cjs` 绘制场景，`tools/cartography.cjs` 生成行图，`tools/rangers.cjs` 生成八向角色、守灯人、旗徽和灯蛾。绘制工具使用 Node、@napi-rs/canvas 0.1.100 和 sharp 0.34.5，`tools/score.cjs` 只依赖 Node。录制演示可先在 dist 下创建空的 capture 目录，再运行 `Stoneward.exe --record --journey` 或 `Stoneward.exe --record --hunt=3`，1280 × 720 建议预留 10 GB 临时空间。录完运行 `node client/tools/encode.cjs` 调用 FFmpeg 合成视频。若使用独立目录，可用 `node client/tools/encode.cjs <FFmpeg可执行文件> <试玩包解压目录>`。

### Windows 双窗口焦点

Windows 版 Raylib 将原生 GLFW 编进了 `raylib.dll`。游戏不依赖独立的 `lin-community/glfw` 包。修饰键释放时的窗口归属检查和[非图形回归测试](../../raylib/scripts/tests/win32_poll.c) 由 `lin-community/raylib` 维护。客户端优先使用与引擎原生导入相同的 `raylib.dll`，避免全局 `LIN_RAYLIB_LIB` 指向另一份运行库。保留压缩包内的 DLL，系统中单独安装的 Raylib 可能没有此修复。

在官方 5.5 MSVC x64 DLL 的一次本机转储中，异常代码为 `0xc0000005`，模块偏移 `0xAF941`。事件轮询获取的对象与该进程 GLFW 窗口链表的头对象不同，访问出错处对应左 Shift 状态。每个客户端只开一扇游戏窗口。该偏移只适用于当时使用的官方 DLL。

在具备图形设备的 Windows 会话中，从仓库根目录运行[双开测试](tools/test-focus.ps1)。脚本解压两份最新试玩包，使用临时回环端口启动独立内存服。[测试程序](tools/focus_win32.c) 在独立桌面中让两个客户端共享输入队列，交替切换焦点。每次都读取双方的活动窗口和键盘焦点，确认后台客户端确实看到了另一个进程的窗口，并检查双方响应。测试不会切换用户当前的桌面。

```powershell
.\build-game.ps1 -Zip
.\client\tools\test-focus.ps1
.\client\tools\test-focus.ps1 -Party
.\client\tools\test-focus.ps1 -StressSeconds 132
```

默认模式切换 40 次，然后检查两位玩家各自完成四次跨区交接、通关和奖励入账。指定 `-StressSeconds` 时，两个普通客户端静音运行到指定时长，持续切换焦点，最后检查它们能否正常退出。日志和巡游截图保存在 `.lin/focus-check`。使用 `-Party` 会在独立内存服里让两个客户端组队，队员等队长离开附近视野后才开始跟随，在赤叶驿会合，再一起回去挑战守卫。脚本校验房间号、双方结算奖励和总伤害。三种模式共用目录，请依次执行。

双人协作可另行验证。移动时切走，确认后台角色停步，再试打开面板后切回。用 P 邀请、Y 接受，由队长在石门按 F。双方按 F3 确认进入同一副本，通关后对照两份结算的伤害总和与首领最大生命值，最后分别按 Enter 返回大世界。
