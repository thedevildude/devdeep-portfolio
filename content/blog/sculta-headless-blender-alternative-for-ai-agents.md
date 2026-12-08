---
title: Sculta (formerly Forma) vs Blender: I tested the 77x claim
tag: Review
seoTitle: Sculta (Formerly Forma) vs Blender: I Tested the 77x Claim
description: Forma is now Sculta, a tiny Rust 3D engine for AI agents. I timed it against headless Blender: 75x faster built from source, but only 3x with npx.
date: 2026-12-08
updated: 2026-12-08
keywords: Sculta, Forma, Forma Rust, Sculta vs Blender, headless Blender alternative, Blender in Rust, Sculta MCP server, AI agents, 3D modeling, STEP export
---

I asked a new 3D tool to drill a hole in a metal plate, but put the hole in thin air, well past the edge. It said `OK`.

The tool is [Sculta](https://github.com/wrong-nebula/sculta), and I still like it. You may know it as Forma, the name it launched under on December 2. It's a small 3D engine written in Rust that lets an AI agent make parts without running headless Blender, meaning Blender with no window. Blender is a 907MB app on my Mac. Sculta is about 3MB.

I found it through [a post on Explainx](https://explainx.ai/blog/forma-rust-headless-blender-replacement-mcp-3d-agents-github-december-2026).

**The short version**

- It was about 75 times faster than Blender, but only when I built it myself.
- It checks that a part is solid, not that it's the part you wanted.
- It's good for brackets, boxes and other simple parts. Keep Blender for everything else.

## How Sculta works

You describe a part in steps. This makes a plate and cuts a round hole through it:

```text
plate = box(4, 2, 0.4) | cut(cyl(0.5, 1))
```

Sculta builds it and answers in text. Trimmed down, the reply looks like this:

```text
OK  WT=ok  g=1  vol=2.888  size=[4.00,2.00,0.40]
```

`WT=ok` means the shape is watertight, with no gaps in its surface. `g=1` means one hole goes all the way through. The rest is volume and size. An agent can read that line and carry on, with no screenshot needed.

You can still ask for a picture. This is the same plate with four more holes:

![Sculta's own preview of the plate from the front, right, top and an angle, showing one large centre hole and four small corner holes](/blog/sculta-headless-blender-alternative-for-ai-agents/preview.webp "1024x1024")

## Is Sculta really 77x faster than Blender?

Yes, with a catch. The project claims 77 to 89 times faster, and I got about 75. I made that five-hole plate in both tools. Blender took 599 milliseconds. Sculta took 8 when I built it from source.

Most people will run it through `npx` instead, because there's nothing to build. That took 208 milliseconds. That's still about 3 times faster than Blender, just not 75.

{{chart:sculta-timing}}

You can also connect Sculta to your AI app through [MCP](https://modelcontextprotocol.io/), a standard way to give AI apps tools. It then starts once and stays running, so you don't wait for it to start every time.

## The hole that wasn't there

Back to that plate. Sculta wasn't broken. A plate with no hole is a perfectly good solid, and solid is what it checks for.

![A clay conveyor belt after an inspection gate with a green light: a plate with five holes and a plate with no holes have both passed](/blog/sculta-headless-blender-alternative-for-ai-agents/check-gate.webp "1376x768")

It did better with other mistakes. When I asked for walls thicker than the part, it refused. When I cut a plate clean in half, it warned me that I now had two pieces (on the command line, you need `--critique` for that).

The missing hole did show up in the reply, as `g=0`. But nothing was checking for a 1. So before your agent builds anything, have it write down how many holes there should be, how big the part is and roughly what its volume is. Then it can compare. I built [Verity](/blog/verity-trust-before-automation) on the same idea: don't trust an "OK" without evidence.

## Will it make your AI better at 3D?

It depends on the model. The project [tested 12 of them](https://github.com/wrong-nebula/sculta/blob/main/docs/EXTENDED_BENCHMARK_REPORT.md) on both tools, with up to three tries per part. Seven did equally well either way. Most of the improvement came from two small models that struggled with Blender.

Nearly every model used fewer tokens with Sculta, less than half as many overall. So a strong model usually gets cheaper, and a small one may also get better. These are the project's own numbers, and I haven't repeated the test.

## Set up the Sculta MCP server

In Claude Code, it's one command:

```bash
claude mcp add sculta -- npx -y -p sculta-3d@0.4.6 sculta-mcp
```

In other apps, add this to the MCP settings:

```json
{
  "mcpServers": {
    "sculta": {
      "command": "npx",
      "args": ["-y", "-p", "sculta-3d@0.4.6", "sculta-mcp"]
    }
  }
}
```

Keep the `@0.4.6`. The project was less than a week old when I wrote this, and without the version number you'd get whatever was published last.

## Can Sculta replace Blender?

For brackets, boxes, adapters and simple props, yes. I'd use it, as long as the agent checks its numbers.

For everything else, no. Stay with Blender if you need textures, animation or sculpting. Two more things to know before you start:

- **Round holes aren't quite round.** They have 32 flat sides unless you ask for more, so a 50 mm hole comes out about a quarter of a millimetre tight. Add `segs=128` when the fit matters. STEP files, the kind CAD apps use, had flat sides in [a test of 0.4.4](https://www.kartikaydhar.com/blog/forma-3d-engine). In 0.4.6, mine had five truly round holes.
- **The licence is GPL.** Check what that means for you before putting it inside a closed-source product.

## Is Forma the same as Sculta?

Yes. Forma was renamed Sculta within its first week, and the old GitHub link still takes you to it. Most guides and videos still say Forma. If one tells you to install `forma-3d`, use `sculta-3d` instead.

## How I tested

I used Sculta 0.4.6 and Blender 5.2.3 on an M5 Mac. Each tool started fresh, made the plate and saved it. I alternated between them, ran each ten times and took the median, as in [my benchmarking guide](/blog/benchmark-mlx-qwen-image-krea-2-on-macbook-air-m5). It was one simple plate, so expect different numbers for your own parts.
