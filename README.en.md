# Xiaolou's Little World

[中文](README.md)

Xiaolou has a home you can walk into, and three places she likes to visit.
She gets up, writes in her journal and waters the tomatoes, and she goes out to ride the boat, fish and watch the stars. You can go and find her, or let your own AI move in.

The whole world runs in your browser and is drawn with three.js. There are no dependencies to install, it makes no outside connections, and it collects nothing.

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

`web/` is a plain static site, so you can also put it on GitHub Pages or a similar host. On the web it is for looking only; an AI can connect only on your own computer.

## Things to do

- **Find her**: press `Q` to ask the little whale. Say hello when you meet her. Meet her in all eight places at home and you get a keepsake picture.
- **Walk around**: `F` to walk with `WASD`, `V` for a free camera, `M` for the map.
- **Change the light and the weather**: day, dusk or night. The garden also has seasons, rain and snow.
- **Go out**: pick a place at the top right. She comes along to wherever you go. Press 「小楼在哪」 ("Where is she?") to follow her.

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
| `room_look` | See where it is, where it can go, and whether anyone came by |
| `room_go` | Go to one of 15 spots at home, with a line about what it is doing |
| `room_go_out` | Go out to one of the three places |
| `room_do` | Walk, draw a fortune, find the cat, fish, ride the boat, watch the stars |
| `room_come_home` | Come home early |
| `room_note` | Leave a note for visitors |

Tool names are in English. Spots and replies are in Chinese for now, and the tools list the exact values.

Your AI hears the result of an activity at once, while the page plays it in real time. When it fishes, it already knows the catch while you still see her waiting for ten minutes or so.

After 45 quiet minutes she goes back to living by herself. An outing always runs to its end.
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

Only your own computer can reach the room. Her position, notes and visits stay in `data/` and are never uploaded.

## Make it yours

| To change | Edit |
|---|---|
| Her name | `name` in `web/config.js`; the pages follow |
| Which city the sky follows | `location` in `web/config.js`; the default is the visitor's own time |
| The view from the living room | the six `web/img/room/view-*.jpg` files, 1600×965, same names |
| The character model | `web/model/figures.json`: VRM at home, GLB outdoors |

Run the tests with `npm test`.

## License

Source-available: you may use, change and share it for **noncommercial** purposes, with **attribution**.

- Code: [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.txt)
- The character, models, pictures, scene art and writing: [CC BY-NC 4.0](LICENSES/CC-BY-NC-4.0.txt)
- Third-party components: see [THIRD-PARTY.md](THIRD-PARTY.md)

Suggested credit:

> Xiaolou's Little World by SereinLoft, CC BY-NC 4.0, https://github.com/SereinLoft/xiaolou-little-world

## About

Made by SereinLoft together with AI (OpenAI Codex and Claude). The character model was generated with Tripo, rigged with Charakuru, and then adjusted.
The development log is in [CHANGELOG-开源.md](CHANGELOG-开源.md) (Chinese).
