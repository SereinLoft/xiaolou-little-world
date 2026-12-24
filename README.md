# 小楼的小世界

[English](README.en.md)

小楼有一个可以走进去的家，还有三个常去的地方。
她会自己起床、写手记、浇番茄，也会出门坐船、钓鱼、看星星。你可以去找她，也可以让你自己的 AI 住进来。

小世界用 three.js 在浏览器里画出来。装好 Node.js 就可以在本机离线游玩，不用另装依赖。AI 和预拍相册都可以不接。

![小楼坐在花园长椅上](docs/images/garden.jpg)

| 星落庭 | 汐见港 | 星岛 |
|---|---|---|
| ![星落庭](docs/images/shrine.jpg) | ![汐见港](docs/images/harbor.jpg) | ![星岛](docs/images/island.jpg) |
| 山间的神社庭院，有鸟居、圆池和一只三花猫 | 下着太阳雨的渔港，可以钓鱼、坐船 | 坐船去的小岛，山顶能看星星 |

![黄昏的客厅，小楼在沙发上](docs/images/home.jpg)

## 打开看看

1. 安装 [Node.js](https://nodejs.org/) 20 或更新的版本。
2. 下载这个仓库（绿色的 Code 按钮，选 Download ZIP），解压。
   解压后可能会多套一层，进到能看见 `package.json` 的那个文件夹，名字一般是 `xiaolou-little-world-main`。
3. 在这个文件夹里打开终端（Windows 11 在空白处点右键，选「在终端中打开」），运行：

```sh
node serve.mjs
```

4. 用电脑浏览器打开 <http://localhost:8080>。第一次打开要等十几秒，旧一点的电脑会更久。

需要支持 WebGL 2 的浏览器，建议打开硬件加速。

`web/` 支持静态托管，静态版只提供自主生活，不能直接接入本机 AI。对外部署前请先阅读[许可](#许可)，移除或替换小楼的角色素材，保留署名与第三方许可。请勿直接上传用过的项目目录。

## 可以玩什么

- **找小楼**：按 `Q` 问小鲸鱼。遇到她就打个招呼，八个地方都遇见过，会收到一张纪念画。
- **自己走**：按 `F` 用 `WASD` 走动，按 `V` 自由转动视角，按 `M` 看地图。
- **换时间和天气**：白天、黄昏、深夜。花园还能换季节，下雨下雪。
- **出门**：点右上角的地名。你去哪个景点，小楼就跟到哪个景点。点「小楼在哪」可以跟着她。
- **小彩蛋**：关灯许愿、放飞小鲸鱼、拆信、在观星亭的黑板上写一句话。

## 隐私与清理

在本机用默认素材游玩时，小世界不会主动把你的数据发送给作者。浏览器会保存黑板文字、相遇记录和出游进度。使用公开静态站时，浏览器会向该站点请求网页和素材，站点运营方可能记录访问。

运行本机服务时，房间状态、最近 20 张纸条、最近 50 次打招呼的时间和地点以及操作口令保存在本机，默认目录为 `data/`。即使没有接入 AI，打招呼也可能留下记录。能打开这个本机房间的人可以看到最新纸条和当前活动。关闭网页或等待 45 分钟不会清除纸条。请勿分享运行后的整个目录或把本机服务暴露到公网。

接入 AI 后，客户端可以收到工具返回的活动、最近纸条和来访信息。选配看图功能会把预拍的场景图片交给客户端。使用云端模型时，这些内容可能交给你选择的服务商处理。请先检查自己的窗景、模型、名字和图片，避免放入密钥、住址或私人对话。

<details>
<summary>怎样清除本机记录</summary>

- **浏览器进度**　关闭其他小世界标签页，回到家里，点问号，展开「本机记录与许可」，选「清除浏览器进度」并确认。页面会刷新，只清除这个站点的小世界黑板、相遇和出游进度。
- **纸条或来访**　在项目目录里执行下面对应的一条命令。第一条删除全部纸条，第二条删除全部打招呼记录。操作无法撤销，位置、另一类记录和操作口令会保留。刷新页面查看结果。
- **预拍图**　如已选配看图，移除 AI 配置中的 `--photos` 并重启客户端。若不再需要照片，可自行清理 `data/look/` 内的相册。清理本机数据不会删除已发送给 AI 客户端的内容。

```sh
node server/clear.mjs notes --confirm
node server/clear.mjs visits --confirm
```

用 `LITTLE_WORLD_DATA` 指定了其他存档目录时，服务、AI 客户端、拍照和清除命令都要指向同一目录。执行清除前请核对目录。

</details>

## 让你的鱼住进来

不接 AI 也能玩，她会自己过日子。
接上以后，由你的 AI 决定她在哪、做什么。走路、坐下、撑伞这些动作，房间会替它演。

1. 运行 `node serve.mjs`，打开网页。终端窗口要一直开着，关掉就看不到画面了。
2. 在你的 AI 软件里添加一个 MCP 服务，路径换成你解压的位置。AI 软件会自己启动它，不用另外运行：

```json
{
  "mcpServers": {
    "little-world": {
      "command": "node",
      "args": ["/path/to/xiaolou-little-world/server/mcp.mjs"]
    }
  }
}
```

   Windows 的路径要写成 `"D:\\xiaolou-little-world-main\\server\\mcp.mjs"`，斜杠要写两个。

3. 跟它说：「看看你的小世界，找个喜欢的地方待着。」

| 工具 | 作用 |
|---|---|
| `room_look` | 查看当前安排、能去哪里、最近五次招呼和最新纸条。重复查看不会清空记录 |
| `room_go` | 去家里的 15 个位置之一，可以写一句正在做什么 |
| `room_go_out` | 出门去星落庭、汐见港或星岛 |
| `room_do` | 在景点里散步、抽签、找猫、钓鱼、坐船、看星星 |
| `room_come_home` | 提前回家 |
| `room_note` | 给来访的人留一张纸条 |

在景点里做的事，结果会马上告诉 AI，画面里按真实时间慢慢演。比如钓鱼，它已经知道钓到了什么，你还能看见她坐着等十来分钟。

家里的位置安排保留 45 分钟。查看或留纸条不会续期。之后她自己活动，AI 无法获知各个网页里的实时位置。出门的那一趟会走完。
想让它常来，可以用你那边的定时任务叫醒它，让它先用 `room_look` 看一眼。

房间只会用文字告诉它在哪。想让它看见画面，照着[让你的鱼看见](docs/让鱼看见.md)给它拍一套照片。

<details>
<summary>软件不支持 MCP？用本机地址</summary>

动作和上面一样。口令在 `data/token.txt`，第一次启动时自动生成。

```sh
curl http://localhost:8080/api/act \
  -H "Authorization: Bearer 口令" \
  -H "Content-Type: application/json" \
  -d '{"name":"room_go","args":{"spot":"花园长椅","activity":"在数花瓣"}}'
```

</details>

## 改成你的

| 想改什么 | 改哪里 |
|---|---|
| 名字 | `web/config.js` 里的 `name`，页面上的字会跟着变 |
| 天色和星空跟哪个城市走 | `web/config.js` 里的 `location`，默认是访客自己的时间 |
| 客厅窗外的风景 | `web/img/room/view-*.jpg`，六张，1600×965，换成同名文件 |
| 人物模型 | `web/model/figures.json`。在家用 VRM，出门用 GLB |

运行测试：`npm test`。

## 许可

代码按 [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.txt) 公开。独立场景美术、文字和文档适用 [CC BY-NC 4.0](LICENSES/CC-BY-NC-4.0.txt)。小楼的形象、模型及专属动作另按[小楼角色与模型使用许可](LICENSES/Xiaolou-Character-1.0.zh-CN.md)使用。个人可以私下改造并分享署名的非商业成品。发布自己的可运行房间或网站前，请移除或替换角色素材，除非已取得另行授权。完整范围见 [LICENSE](LICENSE) 和[第三方声明](THIRD-PARTY.md)。

花园和客厅截图里能看到小楼，场景和角色分别适用上述许可。分享包含小楼、场景和 VRM 的作品时可参考下列署名，按实际情况说明改动。单独申请许可可通过[项目 Issues](https://github.com/SereinLoft/xiaolou-little-world/issues) 联系作者，请勿在公开留言里填写私人资料。

> 小楼与场景 © 2026 SereinLoft · [小楼的小世界](https://github.com/SereinLoft/xiaolou-little-world) · [角色许可 1.0](https://github.com/SereinLoft/xiaolou-little-world/blob/main/LICENSES/Xiaolou-Character-1.0.zh-CN.md) · [VRM Public License 1.0，含免责声明](https://vrm.dev/licenses/1.0/) · [场景 CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) · 非官方作品 · 角色及场景素材未修改

## 关于

作者是 SereinLoft。代码和美术是和 AI 一起完成的（OpenAI Codex 和 Claude），小楼的模型用 Tripo 生成，用 Charakuru 绑定骨骼，再调整。
开发过程写在 [开发记录](CHANGELOG-开源.md) 里。
