---
title: 从零拆解 DeepSeek Harness
description: "DeepSeek Harness 源码拆解：循环不是核心。12 章讲清可替换能力边界、事件日志、插件注册和启动时组合。"
contentType: theory
series: deepseek-harness
contentId: deepseek-harness-index
shortTitle: DeepSeek Harness 拆解
summary: 12 章主干（第1-12章）+ 6 篇附录，从「这不是又一个 Agent 框架」到「自己做时先抄哪五层」
difficulty: intermediate
estimatedTime: 8-12 小时
learningGoals:
  - 理解 DeepSeek Harness 为什么故意拆掉「核心」，把循环变成可替换司机
  - 掌握事件日志、deriveMessages 投影与「模型看见的必须能重建」
  - 看清能力 seam 必须成套出现：Definition / Provider / Consumer
  - 理解插件可逆注册、waterfall 短路、启动时 profile/bundle/patch 组合
  - 分清人机协作、委托、Web 渲染为什么都不能进循环
prerequisites:
  - 了解 AI Agent 基本概念
  - 熟悉 TypeScript
recommendedNext:
  - /hermes-agent/
  - /claude-code/
  - /03-tool-system/
practiceLinks:
  - /practice/p01-minimal-agent
  - /practice/p10-react-loop
searchTags:
  - deepseek-harness
  - agent-harness
  - 插件系统
  - 事件日志
  - 能力边界
  - cordis
navigationLabel: DeepSeek Harness 拆解
entryMode: read-first
roleDescription: 想通过真实 Harness 源码看清可替换能力边界的开发者
---

# 从零拆解 DeepSeek Harness

> 以 DeepSeek Harness 当前源码为分析基点，12 章主干 + 6 篇附录。教的是**为什么这样拆**，不是把官方架构文档再抄一遍。

全书按包名、事件名、符号名对照仓库 commit [`47f943859b`](https://github.com/deepseek-ai/deepseek-harness/tree/47f943859b)（2026-08-13）核实，正文不引用具体行号。仓库处于 developer preview，重构会让包名、事件名跟着漂移；对不上时以仓库当前源码和文档为准。

## 适合谁 / 不适合谁

- **适合**：已经写过最小 Agent 循环，想看一套把循环、工具、会话、人和产品形态拆开的真实 harness。
- **不适合**：只想用 TypeScript 跟练最小闭环——请先 [实践篇](/practice/)；OpenCode 主书概念入口见 [什么是 AI Agent](/00-what-is-ai-agent/)。

## 跨线入口

- 概念校准对照：[什么是 AI Agent](/00-what-is-ai-agent/)
- 工具协议对照：[OpenCode 工具系统](/03-tool-system/)
- Runtime 对照：[Hermes Agent 拆解](/hermes-agent/)
- Codex 对照：[Codex 源码拆解](/codex/)
- 判断力专栏：[Claude Code 架构思维](/claude-code/)
- 动手：[P1](/practice/p01-minimal-agent/) / [P10 ReAct](/practice/p10-react-loop/)
- 源码仓库：[deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)

## 本书特点

**循环不是核心**：玩具 Agent 死掉的原因，从来不是循环写得不够优雅。贵的是三件事同时成立——换执行世界、从日志重建模型上下文、加人机能力时不准改循环。

**四条主线**：

- **坐标系**（00-01）：先认这不是又一个框架，再摸清仓库 spine / seam / 产品壳
- **插件与循环**（02-04）：可逆注册、Agent 接口与默认司机、一次 turn 的心跳
- **日志与能力**（05-07）：事件流投影、能力成套、工具系统边界
- **世界与产品**（08-11）：scope、启动时组合、人机平面、自己做时先抄哪五层

## 章节目录

### 坐标系

| 章节 | 核心问题 |
|------|----------|
| [第1章：这不是又一个 Agent 框架](/deepseek-harness/00-这不是又一个Agent框架) | 玩具 Agent 缺的不是循环，是可替换的能力边界 |
| [第2章：五分钟仓库地图](/deepseek-harness/01-五分钟仓库地图) | 先认 spine，再认 seam，最后才看 UI |

### 插件与循环

| 章节 | 核心问题 |
|------|----------|
| [第3章：核心必须消失](/deepseek-harness/02-核心必须消失) | 注册是可逆 effect；不调 `next()` 就是短路 |
| [第4章：Agent 是接口，循环是实现](/deepseek-harness/03-Agent是接口循环是实现) | 依赖 `agent-loop` = 把可替换的司机焊死 |
| [第5章：一次 turn 是怎么跑完的](/deepseek-harness/04-一次turn是怎么跑完的) | `followup` / `steer` / `inject` 是同一条 inbox 的三种策略 |

### 日志与能力

| 章节 | 核心问题 |
|------|----------|
| [第6章：模型看见的必须能从日志重建](/deepseek-harness/05-模型看见的必须能从日志重建) | `deriveMessages()` 是投影，不是第二份真相 |
| [第7章：能力不是一个函数](/deepseek-harness/06-能力不是一个函数) | 只加一个 tool 函数，换不了执行世界 |
| [第8章：工具系统才是工程地基](/deepseek-harness/07-工具系统才是工程地基) | 政策、超时、沙箱都不进循环 |

### 世界与产品

| 章节 | 核心问题 |
|------|----------|
| [第9章：每个 Agent 自己的世界](/deepseek-harness/08-每个Agent自己的世界) | 可见性跟所有权必须是同一件事 |
| [第10章：组合发生在启动时](/deepseek-harness/09-组合发生在启动时) | 换产品形态是叠层，不是 fork 代码 |
| [第11章：人机协作不在循环里](/deepseek-harness/10-人机协作不在循环里) | slash command 不是模型消息 |
| [第12章：先抄这五层](/deepseek-harness/11-先抄这五层) | 事件日志、接口/司机、能力成套、可逆注册、启动时组合 |

---

## 附录

主线反复甩锅、又不打断主线的六块。建议读完第 6 章 / 第 9 章后再按需翻。

- [附录 A：压缩与请求重建](/deepseek-harness/附录A-压缩与请求重建) — 压缩是追加一条 `replace` 声明，不是改历史
- [附录 B：持久化与 surface](/deepseek-harness/附录B-持久化与surface) — 落盘的是事件流，不是 `messages[]`
- [附录 C：子代理与委托](/deepseek-harness/附录C-子代理与委托) — 委托是 seam + 工具；lineage 是数据，不捐赠可见性
- [附录 D：Web 只消费会话事件](/deepseek-harness/附录D-Web只消费会话事件) — UI 是日志的投影；卡片是 `args` 的纯函数
- [附录 E：运行时不变量](/deepseek-harness/附录E-运行时不变量) — 纪律做成运行时错误：查关系不查存在
- [附录 F：四种模式，一份预设](/deepseek-harness/附录F-四种模式一份预设) — 标准/PTC/极简/创造不是四套产品，是同一套预设机制的四份清单

---

<ChapterActionPanel
  :items="[
    { text: '从第1章开始', link: '/deepseek-harness/00-这不是又一个Agent框架', type: 'primary' },
    { text: '返回首页', link: '/', type: 'secondary' }
  ]"
/>
