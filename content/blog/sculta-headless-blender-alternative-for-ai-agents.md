---
title: Sculta (formerly Forma): testing a tiny Rust alternative to headless Blender for AI agents
tag: Review
seoTitle: Sculta vs Headless Blender for AI Agents, Tested
description: Sculta is a small Rust 3D engine with an MCP server for AI agents. I timed it against headless Blender, fed it bad parts and read its benchmark closely.
date: 2026-12-08
updated: 2026-12-08
keywords: Sculta, Forma, headless Blender alternative, MCP server, AI agents, Rust, 3D modeling, bpy, STEP export, WebAssembly, CAD
---

Ask an AI agent for a metal plate with five holes and it will usually write a Blender script. That works, but it means a 907MB app on my Mac, a long script, and no simple way for the agent to tell whether the result is sound. Sculta is a small Rust engine built for that job instead, with an MCP server so AI apps can call it directly. It appeared on GitHub on December 2 as Forma, has since been renamed, and had about 13,400 stars when I checked on December 8.

I found it through [Explainx's write-up](https://explainx.ai/blog/forma-rust-headless-blender-replacement-mcp-3d-agents-github-december-2026), then installed version 0.4.6 and tried it on an M5 MacBook.

**The short version**

- The speed claim holds for the native binary: 8 ms against Blender's 599 ms for the same part. Through `npx`, which most people will try first, it took 208 ms.
- Sculta checks that a part is watertight. It doesn't check that it is the part you asked for: a hole drilled outside the plate came back as `OK`.
- In the project's own benchmark, 7 of 12 models passed equally often with either tool. The weaker models gained the most.
- It suits brackets, enclosures and printable parts. Keep Blender for textures, animation and sculpting.

## How it works

You describe a part as a chain of operations. This is the plate, four units by two, with one large hole and four small ones:

```text
flange = box(4, 2, 0.4)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)
```

This is 149 characters. My Blender script for the same plate was 795, including the lines that check and export it. Edges are picked by name, such as `vertical` or `top_rim`, so a later step doesn't depend on face numbers that change after every cut.

The reply is text the agent can read without looking at a picture:

```text
OK [25.07ms] parts=1
- flange: V=330 F=676 WT=ok NM=0 B=0 g=5 vol=2.576 ... size=[4.00,2.00,0.40]
query: section(flange, z=0.000): loops=6 area=6.4393 ...
```

`WT=ok` means watertight, `NM=0` means no broken edges, and `g=5` means five holes go all the way through. It can also draw a preview without a GPU:

![Sculta's own preview of the plate from the front, right, top and an angle, showing one large centre hole and four small corner holes](/blog/sculta-headless-blender-alternative-for-ai-agents/preview.webp "1024x1024")

## Is it really 77 times faster than Blender?

Yes, if you build the native binary. The [README](https://github.com/wrong-nebula/sculta) claims 77 to 89 times, and I measured about 78. The npm package runs the same engine as WebAssembly, a portable format, inside Node. Run directly it was about 7 times faster than Blender, and through `npx`, which has its own startup cost, about 3 times.

An MCP server pays that startup once per session, so it matters most if your agent calls the command line for every part.

{{chart:sculta-timing}}

Both tools produced the same plate, with a volume of 2.576 and no broken edges. Memory followed the same pattern: 262MB at peak for Blender, 108MB for the npm package run directly and 6MB for the native one.

The sizes I got were larger than advertised. The native binary came to 3.0MB from a plain `cargo build --release`, where the README says about 1.7MB, and the WebAssembly file in the npm package is 1.3MB, not 0.8MB. Both are still tiny next to Blender.

## Watertight is not the same as correct

Next I gave it parts that were wrong on purpose.

- **Walls thicker than the part:** rejected with a clear error. In an MCP session, the previous good part was still there afterwards.
- **A bevel too wide for its edge:** shrunk to fit, with a warning.
- **A plate cut clean in half:** `OK`, with a warning about two disconnected pieces. The MCP server adds that by itself; on the command line you need `--critique`.
- **A hole placed outside the plate:** `OK`, and no warning about the missing hole either way.

![A clay conveyor belt after an inspection gate with a green light: a plate with five holes and a plate with no holes have both passed](/blog/sculta-headless-blender-alternative-for-ai-agents/check-gate.webp "1376x768")

The last one matters most. The solid is perfectly valid; it just has no hole in it. The clue is in the numbers, because `g=0` says nothing goes through and the volume never changed. If you put an agent on this, tell it to work out the expected hole count, size and volume first, then compare. I took the same view with [Verity](/blog/verity-trust-before-automation), where a result only counts if it comes with evidence.

## Round holes are 32-sided by default

The exact volume of that plate is 2.5717, and Sculta reported 2.576. The gap is there because a cylinder is a 32-sided shape unless you ask for more. The flat sides sit slightly inside the true circle, so a 50 mm hole measures about 49.76 mm across its flats. That can matter for a tight fit. Blender's cylinders have the same gap at 32 sides, which is also its default.

Adding `segs=128` brought the volume to 2.572, and the build went from 25 to 91 ms. Exporting to STEP, the usual CAD exchange format, avoids the problem for simple parts: my file contained five true cylindrical surfaces, one per hole. Imported or deformed shapes [fall back to flat facets](https://github.com/wrong-nebula/sculta/blob/main/docs/reference/language-and-formats.md).

## What the AI benchmark shows

The project ran 12 models on six parts, with up to three tries each and little or no reasoning, and [published the results](https://github.com/wrong-nebula/sculta/blob/main/docs/EXTENDED_BENCHMARK_REPORT.md). One of them, Mistral Large 4, finished a single part before its API failed. I haven't rerun any of it, and the project chose the tasks.

{{chart:sculta-benchmark}}

Three things are easy to miss behind the headline of 3.49 times fewer tokens:

- **That figure covers only what the model writes.** Counting the prompt too, the saving is 2.30 times. One model, GLM-5.4, used more tokens in total with Sculta.
- **Stronger models passed either way.** Seven of the 12 had the same pass rate within three tries. Of the 11 extra passes, seven came from two small models, DeepSeek V4.1 Flash and Hy4 Flash.
- **First tries improved overall, but not for everyone.** First-attempt passes rose from 37 to 45 of 67, while Claude Haiku 5.5, GLM-5.4 and Grok 4.7 did worse with Sculta. The README says a later bevel fix took Haiku to six out of six.

So with a strong model, expect fewer tokens more than better parts. With a small model, the parts may improve too.

## Set it up

Add this to your [MCP](https://modelcontextprotocol.io/) client. I pinned the version, because the project is days old and `npx -y` otherwise runs whatever was published last:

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

Older guides use the package name `forma-3d`. The current one is `sculta-3d`. If your agent already has a shell, you can skip MCP and run `npx -y sculta-3d@0.4.6 eval --out part.glb part.sculta`.

## When to use it

Use Sculta when an agent needs to make exact, hard-edged parts: brackets, enclosures, adapters, simple props. The native binary also makes sense on a server, where a 6MB process is much easier to host than Blender.

Stay with Blender for anything that needs image textures, rigs, animation or sculpting. Sculta drops textures and animation when it imports a GLB file, and it can't open `.blend` files. Check the licence too: it is GPL-3.0-or-later, which matters if you plan to ship it inside a closed-source product.

I'd use it today for small parts, with the version pinned and the expected numbers written down before the agent starts.

## How I tested

Sculta 0.4.6 and Blender 5.2.3 LTS on an Apple M5, with Node 26. I built the native binary from the v0.4.6 tag, where it is still called `forma`. Each run started a fresh process, built the plate and saved a GLB file, a common 3D format. I alternated the tools, as in [my benchmarking guide](/blog/benchmark-mlx-qwen-image-krea-2-on-macbook-air-m5), dropped the first round and took the median of the next ten. The ranges were 596 to 625 ms for Blender, 205 to 211 through `npx`, 88 to 91 with Node directly and 7.6 to 8.1 native.

The project's own tests used Blender 5.3.0 and different parts. Mine was one simple plate, so treat the ratios as a guide.
