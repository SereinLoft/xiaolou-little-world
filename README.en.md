# Xiaolou's Little World

[中文](README.md)

Xiaolou has a home you can walk into, and three places she likes to visit.
She gets up, writes in her journal and waters the tomatoes, and she goes out to ride the boat, fish and watch the stars. You can go and find her, or let your own AI move in.

Little World runs in your browser with three.js. With Node.js installed, you can play offline on your computer without extra dependencies. AI integration and the photo album are optional.

![Xiaolou on the garden bench](docs/images/garden.jpg)

| Starfall Garden (星落庭) | Shiomi Harbour (汐见港) | Hoshijima, Star Island (星岛) |
|---|---|---|
| ![Shrine garden](docs/images/shrine.jpg) | ![Harbour](docs/images/harbor.jpg) | ![Island](docs/images/island.jpg) |
| A shrine garden in the hills, with torii gates, a round pond and a calico cat | A fishing harbour in a sunshower, for fishing and boat rides | An island reached by ferry, with a hilltop for stargazing |

![The living room at dusk, with Xiaolou on the sofa](docs/images/home.jpg)

The pages are in Chinese for now.

## Run it

1. Install [Node.js](https://nodejs.org/) 20 or newer.
2. Download this repository (the green Code button, then Download ZIP) and unzip it.
   There may be one folder inside another. Go to the one that contains `package.json`, usually called `xiaolou-little-world-main`.
3. Open a terminal there (on Windows 11, right-click an empty spot and choose "Open in Terminal") and run:

```sh
node serve.mjs
```

4. Open <http://localhost:8080> in a desktop browser. The first load takes ten seconds or more, longer on an older computer.

You need a browser with WebGL 2. Hardware acceleration is recommended.

`web/` supports static hosting in autonomous mode without a connection to the local AI server. Before publishing your own site, review the [license](#license), remove or replace Xiaolou’s Character Assets and keep credits and third-party notices. Never upload your working directory.

## Things to do

- **Find her**: press `Q` to ask the little whale. Say hello when you meet her. Meet her in all eight places at home and you get a keepsake picture.
- **Walk around**: `F` to walk with `WASD`, `V` for a free camera, `M` for the map.
- **Change the light and the weather**: day, dusk or night. The garden also has seasons, rain and snow.
- **Go out**: pick a place at the top right. She comes along to wherever you go. Press 「小楼在哪」 ("Where is she?") to follow her.

## Privacy and local records

When you play locally with the default assets, Little World does not send your data to the author. Your browser saves chalkboard text, encounters and outing progress. On a public static site, your browser requests pages and assets from that host, which may log visits.

The local server stores room state, the latest 20 notes, the times and places of the latest 50 greetings, and an action token on your computer, in `data/` by default. Greetings may be recorded even without an AI. Anyone who can open this local room can see the latest note and current activity. Closing the page or waiting 45 minutes will not erase notes. Keep the working directory private and keep the local server off the public internet.

If you connect an AI, its client can receive activity details, the latest note and greeting information through tool results. The optional photo feature sends saved pictures of your scenes to the client. With a cloud model, your provider may process this content. Review custom views, models, names and photos first. Keep keys, addresses and private conversations out of the room.

<details>
<summary>How to clear local records</summary>

- **Browser progress.** Close other Little World tabs. At home, click the question mark, open 「本机记录与许可」, select 「清除浏览器进度」 and confirm. The page reloads and clears only Little World’s chalkboard, encounters and outing progress on this site.
- **Notes or greetings.** From the project folder, run the one command you need below. The first permanently removes all notes. The second permanently removes all greetings. Both preserve the other category, the current position and the token. Refresh the page afterwards.
- **Photos.** If enabled, remove `--photos` from the AI configuration and restart your client. You can delete the album in `data/look/` if you no longer need it. Clearing local data cannot remove content already sent to an AI client.

```sh
node server/clear.mjs notes --confirm
node server/clear.mjs visits --confirm
```

If you set `LITTLE_WORLD_DATA`, use the same directory for the server, AI client, photographer and cleanup commands. Check it before clearing anything.

</details>

## Let your own AI move in

You don't need an AI: she lives by herself.
Once connected, your AI decides where she is and what she does. The room plays the walking, the sitting and the umbrella.

1. Run `node serve.mjs` and open the page. Keep the terminal window open, or the page stops working.
2. Add an MCP server to your AI client, with the path where you unzipped the project. The client starts it by itself, so you don't run it separately:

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

   On Windows, write the path with double backslashes: `"D:\\xiaolou-little-world-main\\server\\mcp.mjs"`.

3. Tell it: "Have a look around your little world and find a spot you like."

| Tool | What it does |
|---|---|
| `room_look` | Read the current plan, possible destinations, last five greetings and latest note without marking anything read |
| `room_go` | Go to one of 15 spots at home, with a line about what it is doing |
| `room_go_out` | Go out to one of the three places |
| `room_do` | Walk, draw a fortune, find the cat, fish, ride the boat, watch the stars |
| `room_come_home` | Come home early |
| `room_note` | Leave a note for visitors |

Tool names are in English. Spots and replies are in Chinese for now, and the tools list the exact values.

Your AI hears the result of an activity at once, while the page plays it in real time. When it fishes, it already knows the catch while you still see her waiting for ten minutes or so.

A position set at home lasts 45 minutes. Looking around or leaving a note does not extend it. She then lives autonomously, and the AI cannot see her exact position in each browser. An outing runs to its scheduled end.
To have your AI visit often, wake it on a schedule from your side and let it start with `room_look`.

The room tells your AI where it is in words only. To let it see, take a set of pictures for it: [Let your AI see](docs/让鱼看见.md#in-english).

<details>
<summary>No MCP support? Use the local address</summary>

It offers the same actions. The token is in `data/token.txt`, created on the first start.

```sh
curl http://localhost:8080/api/act \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"room_go","args":{"spot":"花园长椅","activity":"counting petals"}}'
```

</details>

## Make it yours

| To change | Edit |
|---|---|
| Her name | `name` in `web/config.js`; the pages follow |
| Which city the sky follows | `location` in `web/config.js`; the default is the visitor's own time |
| The view from the living room | the six `web/img/room/view-*.jpg` files, 1600×965, same names |
| The character model | `web/model/figures.json`: VRM at home, GLB outdoors |

Run the tests with `npm test`.

## License

The code is available under [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.txt). Separate scene artwork, writing and documentation use [CC BY-NC 4.0](LICENSES/CC-BY-NC-4.0.txt). Xiaolou’s character design, models and dedicated motions have a [separate license](LICENSES/Xiaolou-Character-1.0.en.md). Individuals may make private modifications and share credited, noncommercial finished works. Remove or replace the Character Assets before publishing your own runnable room or website unless you have separate permission. See [LICENSE](LICENSE) and [third-party notices](THIRD-PARTY.md).

The garden and living-room screenshots include Xiaolou. The respective licenses cover the character and the scenery. Adapt the credit below for works using the VRM, character and scenery, indicating actual modifications. Contact the author through [project Issues](https://github.com/SereinLoft/xiaolou-little-world/issues) for other uses. Keep personal details out of public posts.

> Xiaolou and scenery © 2026 SereinLoft · [Xiaolou’s Little World](https://github.com/SereinLoft/xiaolou-little-world) · [Character License 1.0](https://github.com/SereinLoft/xiaolou-little-world/blob/main/LICENSES/Xiaolou-Character-1.0.en.md) · [VRM Public License 1.0 and disclaimer](https://vrm.dev/licenses/1.0/) · [Scenery under CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) · Unofficial work · Character and scene assets unmodified

## About

Made by SereinLoft together with AI (OpenAI Codex and Claude). The character model was generated with Tripo, rigged with Charakuru, and then adjusted.
The development log is in [CHANGELOG-开源.md](CHANGELOG-开源.md) (Chinese).
