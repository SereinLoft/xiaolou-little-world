# 小楼的小世界

[English](README.en.md)

小楼有一个可以走进去的家，还有三个常去的地方。
她会自己起床、写手记、浇番茄，也会出门坐船、钓鱼、看星星。你可以去找她，也可以让你自己的 AI 住进来。

整个小世界在浏览器里运行，用 three.js 画成。不用安装依赖，不联网，也不收集任何东西。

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

`web/` 是一个普通的静态网站，也可以直接放到 GitHub Pages 之类的地方。放在网上时只能看，不能接 AI。

## 可以玩什么

- **找小楼**：按 `Q` 问小鲸鱼。遇到她就打个招呼，八个地方都遇见过，会收到一张纪念画。
- **自己走**：按 `F` 用 `WASD` 走动，按 `V` 自由转动视角，按 `M` 看地图。
- **换时间和天气**：白天、黄昏、深夜。花园还能换季节，下雨下雪。
- **出门**：点右上角的地名。你去哪个景点，小楼就跟到哪个景点。点「小楼在哪」可以跟着她。
- **小彩蛋**：关灯许愿、放飞小鲸鱼、拆信、在观星亭的黑板上写一句话。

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
| `room_look` | 看看自己在哪、能去哪里、有没有人来过 |
| `room_go` | 去家里的 15 个位置之一，可以写一句正在做什么 |
| `room_go_out` | 出门去星落庭、汐见港或星岛 |
| `room_do` | 在景点里散步、抽签、找猫、钓鱼、坐船、看星星 |
| `room_come_home` | 提前回家 |
| `room_note` | 给来访的人留一张纸条 |

在景点里做的事，结果会马上告诉 AI，画面里按真实时间慢慢演。比如钓鱼，它已经知道钓到了什么，你还能看见她坐着等十来分钟。

你的 AI 45 分钟没动静，她就回到自己过日子。出门的那一趟会走完。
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

房间只有你自己的电脑能访问。她的位置、纸条和来访记录都存在 `data/`，不会上传。

## 改成你的

| 想改什么 | 改哪里 |
|---|---|
| 名字 | `web/config.js` 里的 `name`，页面上的字会跟着变 |
| 天色和星空跟哪个城市走 | `web/config.js` 里的 `location`，默认是访客自己的时间 |
| 客厅窗外的风景 | `web/img/room/view-*.jpg`，六张，1600×965，换成同名文件 |
| 人物模型 | `web/model/figures.json`。在家用 VRM，出门用 GLB |

运行测试：`npm test`。

## 许可

源码公开，可以**非商用**地使用、修改和分享，需要**注明出处**。

- 代码：[PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.txt)
- 小楼的形象、模型、图片、场景美术和文字：[CC BY-NC 4.0](LICENSES/CC-BY-NC-4.0.txt)
- 第三方组件：见 [THIRD-PARTY.md](THIRD-PARTY.md)

署名可以这样写：

> 小楼的小世界，作者 SereinLoft，CC BY-NC 4.0，https://github.com/SereinLoft/xiaolou-little-world

## 关于

作者是 SereinLoft。代码和美术是和 AI 一起完成的（OpenAI Codex 和 Claude），小楼的模型用 Tripo 生成，用 Charakuru 绑定骨骼，再调整。
开发过程写在 [开发记录](CHANGELOG-开源.md) 里。
