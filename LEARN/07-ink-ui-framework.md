# Claude Code Ink UI 框架学习笔记

> 记录日期: 2026-04-02

---

## 1. Ink 概述

Claude Code 使用 **Ink** 作为 UI 框架 —— 这是一个类似 React 的库，专门为 CLI 应用程序设计。

> Ink = React for CLI

### 1.1 核心特性

- ✅ 类似 React 的组件模型
- ✅ 类 Hook 机制 (useInput, useApp)
- ✅ 虚拟 DOM 渲染到终端
- ✅ 事件处理 (键盘输入、鼠标)
- ✅ 样式系统 (类似 CSS 的 Box/Text)

---

## 2. 目录结构

```
src/ink/
├── components/           # UI 组件
│   ├── Box.tsx          # 容器组件
│   ├── Text.tsx         # 文本组件
│   ├── Button.tsx       # 按钮组件
│   ├── Link.tsx         # 链接组件
│   ├── ScrollBox.tsx    # 滚动容器
│   └── App.tsx          # 根组件
├── hooks/               # Hooks
│   ├── use-input.ts     # 输入处理
│   └── use-terminal-size.ts  # 终端尺寸
├── events/              # 事件处理
├── layout/              # 布局引擎 (Yoga)
├── dom.ts               # DOM 操作
├── reconciler.ts        # 协调器
├── renderer.ts          # 渲染器
├── render-to-screen.ts  # 屏幕渲染
└── ink.tsx              # 入口
```

---

## 3. 核心组件

### 3.1 Box 组件

```typescript
// src/ink/components/Box.tsx
import { Box } from 'ink'

// Box 是所有 UI 的基础容器
<Box borderStyle="round" padding={1}>
  <Text color="cyan">Hello World</Text>
</Box>

// 属性
<Box
  flexDirection="column"    // 布局方向
  justifyContent="center"   // 主轴对齐
  alignItems="center"       // 交叉轴对齐
  width={40}                // 宽度
  height={20}               // 高度
  padding={1}               // 内边距
  margin={1}                // 外边距
  borderStyle="round"       // 边框样式
  borderColor="cyan"        // 边框颜色
>
  {children}
</Box>
```

### 3.2 Text 组件

```typescript
// src/ink/components/Text.tsx
import { Text } from 'ink'

// 文本渲染
<Text color="green" bold>
  Success!
</Text>

// 颜色支持
<Text color="red">Error</Text>
<Text color="#ff0000">Hex Color</Text>
<Text color="rgb(255, 0, 0)">RGB</Text>

// 样式
<Text bold>Bold</Text>
<Text italic>Italic</Text>
<Text underline>Underline</Text>
<Text strikethrough>Strikethrough</Text>
<Text dim>Dim</Text>
```

### 3.3 自定义组件

```typescript
import React, { useState } from 'react'
import { Box, Text } from 'ink'

type Props = {
  items: string[]
}

export function ItemList({ items }: Props) {
  const [selected, setSelected] = useState(0)

  return (
    <Box flexDirection="column">
      {items.map((item, index) => (
        <Text
          key={index}
          color={index === selected ? 'cyan' : 'white'}
          backgroundColor={index === selected ? 'blue' : undefined}
        >
          {index === selected ? '❯ ' : '  '}
          {item}
        </Text>
      ))}
    </Box>
  )
}
```

---

## 4. Hooks

### 4.1 useInput

```typescript
// 处理用户输入
import { useInput } from 'ink'

function MyComponent() {
  useInput((input, key) => {
    // input: 字符输入
    // key: special keys

    if (input === 'q') {
      process.exit(0)
    }

    if (key.return) {
      console.log('Enter pressed')
    }

    if (key.escape) {
      console.log('Escape pressed')
    }

    if (key.upArrow) {
      console.log('Up arrow')
    }

    if (key.downArrow) {
      console.log('Down arrow')
    }

    // 组合键
    if (key.ctrl && input === 'c') {
      console.log('Ctrl+C')
    }
  })

  return <Text>Press q to quit</Text>
}
```

### 4.2 useApp

```typescript
// 访问 Ink 应用实例
import { useApp } from 'ink'

function MyComponent() {
  const { exit } = useApp()

  const handleQuit = () => {
    exit()  // 退出应用
  }

  return <Text onPress={handleQuit}>Click to quit</Text>
}
```

### 4.3 useStdout

```typescript
// 访问 stdout
import { useStdout } from 'ink'

function MyComponent() {
  const { write } = useStdout()

  // 写入 stdout
  write('Hello stdout\n')
}
```

---

## 5. 样式系统

### 5.1 颜色

```typescript
// 预设颜色
<Text color="black">Black</Text>
<Text color="red">Red</Text>
<Text color="green">Green</Text>
<Text color="yellow">Yellow</Text>
<Text color="blue">Blue</Text>
<Text color="magenta">Magenta</Text>
<Text color="cyan">Cyan</Text>
<Text color="white">White</Text>

// 亮色
<Text color="blackBright">Black Bright</Text>
<Text color="redBright">Red Bright</Text>

// 自定义颜色
<Text color="#ff0000">Custom</Text>
<Text color="rgb(255, 0, 0)">RGB</Text>
```

### 5.2 边框

```typescript
// 边框样式
<Box borderStyle="single">
  Single line
</Box>

<Box borderStyle="double">
  Double line
</Box>

<Box borderStyle="round">
  Rounded
</Box>

<Box borderStyle="bold">
  Bold
</Box>

<Box borderStyle="singleDouble">
  Mixed
</Box>
```

### 5.3 布局

```typescript
<Box
  flexDirection="row"       // row | column
  justifyContent="flex-start" // flex-start | center | flex-end | space-between | space-around
  alignItems="flex-start"   // flex-start | center | flex-end | stretch
  flexWrap="wrap"           // wrap | nowrap
  gap={1}                   // 间距
>
  <Box width={10}>A</Box>
  <Box width={10}>B</Box>
  <Box width={10}>C</Box>
</Box>
```

---

## 6. 渲染流程

### 6.1 渲染链

```
React 组件
   ↓
Ink 协调器 (reconciler.ts)
   ↓
Ink 渲染器 (renderer.ts)
   ↓
DOM 转换 (dom.ts)
   ↓
输出生成 (render-to-screen.ts)
   ↓
终端输出
```

### 6.2 核心文件

```typescript
// ink.tsx - 主入口
import { render } from 'ink'

const { output } = render(<App />)

// reconciler.ts - 虚拟 DOM 协调
// 协调 React 元素和实际 DOM

// renderer.ts - 渲染器
// 将协调后的元素渲染为 Ink 组件

// dom.ts - DOM 操作
// 管理终端 DOM 节点
```

---

## 7. 事件处理

### 7.1 键盘事件

```typescript
// ink/events/
// 处理终端输入事件
// 解析特殊键 (方向键、功能键等)
```

### 7.2 焦点管理

```typescript
// ink/focus.ts
// 管理组件焦点
// 支持 Tab 导航
```

---

## 8. 布局引擎

### 8.1 Yoga 布局

Ink 使用 Facebook 的 **Yoga** 布局引擎（也用于 React Native）:

```typescript
// ink/layout/yoga.ts
import Yoga from 'yoga-layout'

// 创建 Yoga 节点
const node = Yoga.Node.create()
node.setWidth(100)
node.setHeight(50)
node.setFlexDirection(Yoga.FLEX_DIRECTION_ROW)
node.setJustifyContent(Yoga.JUSTIFY_CENTER)
```

### 8.2 支持的布局属性

- width / height
- minWidth / minHeight
- maxWidth / maxHeight
- margin / padding
- flexDirection
- justifyContent
- alignItems
- flexWrap
- flexGrow / flexShrink

---

## 9. 性能优化

### 9.1 虚拟滚动

```typescript
// ink/hooks/use-virtual-scroll.ts
// 处理大型列表的虚拟滚动
// 只渲染可见区域的项目
```

### 9.2 节点缓存

```typescript
// ink/node-cache.ts
// 缓存 DOM 节点
// 减少重复创建开销
```

---

## 10. 总结

### Ink vs React

| 方面 | React | Ink |
|------|-------|-----|
| 渲染目标 | 浏览器 DOM | 终端字符 |
| 样式 | CSS | Box/Text Props |
| 事件 | 浏览器事件 | 终端输入 |
| 布局 | CSS/Flexbox | Yoga Layout |

### 优势

✅ React 开发体验
✅ 灵活布局系统
✅ 终端原生体验
✅ 性能优化支持

---

## 11. 相关文件

- `src/ink/components/` - UI 组件
- `src/ink/hooks/` - Hooks
- `src/ink/reconciler.ts` - 协调器
- `src/ink/renderer.ts` - 渲染器
- `src/ink/dom.ts` - DOM 操作
- `src/components/` - 应用组件 (基于 Ink)

---

*持续更新中...*