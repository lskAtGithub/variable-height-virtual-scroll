# 不定高虚拟滚动 (Variable Height Virtual Scroll)

一个基于原生JavaScript和TypeScript实现的不定高虚拟滚动组件，能够高效渲染大量数据，支持元素高度动态变化。

## 核心原理

不定高虚拟滚动的核心挑战在于如何在不知道每个元素真实高度的情况下，精确计算滚动位置和可见区域。本实现通过以下关键技术解决了这个问题：

1. **预估高度**: 使用一个估计的平均高度来初始化滚动容器的总高度
2. **高度缓存**: 记录每个元素的真实高度，避免重复计算
3. **位置缓存**: 维护每个元素的精确位置信息，实现快速定位
4. **缓冲区域**: 在可见区域前后添加缓冲元素，减少滚动时的重绘频率
5. **二分查找**: 快速定位当前滚动位置对应的元素索引
6. **真实高度校正**: 渲染后获取元素真实高度，并更新位置缓存

## 实现细节

### 1. 初始化配置

```typescript
const ESTIMATED_HEIGHT = 60 // 预估高度
const VISIBLE_COUNT = 20     // 可见区域元素数量
const BUFFER_COUNT = 5       // 缓冲区域元素数量
const DATA_LENGTH = 800000   // 数据总量
```

### 2. 数据生成

```typescript
const dataSource = new Array(DATA_LENGTH).fill(0).map((_, i) => 
  getRoundContent(`${i}、${i}、${i}、`, getRandomNumber(100, 500))
)
```

使用`getRoundContent`函数生成不同长度的文本内容，模拟不定高元素。

### 3. 缓存初始化

```typescript
for (let i = 0; i < dataSource.length; i++) {
    heights[i] = ESTIMATED_HEIGHT  // 初始化为预估高度
    positions[i] = i * ESTIMATED_HEIGHT  // 计算初始位置
}
```

### 4. 滚动位置查找

```typescript
function findStartIndex(scrollTop: number) {
    let low = 0
    let high = positions.length - 1

    while (low <= high) {
        const mid = (low + high) >> 1
        if (positions[mid] <= scrollTop) {
            low = mid + 1
        } else {
            high = mid - 1
        }
    }
    return Math.max(0, high)
}
```

使用二分查找算法快速定位当前滚动位置对应的元素索引，时间复杂度为O(log n)。

### 5. 渲染函数

```typescript
function render() {
    const scrollTop = container.scrollTop
    let start = findStartIndex(scrollTop) - BUFFER_COUNT
    start = Math.max(0, start)

    let end = start + VISIBLE_COUNT + BUFFER_COUNT * 2
    end = Math.min(dataSource.length, end)

    const fragment = document.createDocumentFragment()

    for (let i = start; i < end; i++) {
        const el = document.createElement('div')
        el.className = 'item'
        el.dataset.index = String(i)
        el.textContent = dataSource[i].toString()
        fragment.appendChild(el)
    }

    list.innerHTML = ''
    list.appendChild(fragment)
    list.style.transform = `translateY(${positions[start]}px)`
    // 渲染后校正高度
    requestAnimationFrame(updateHeights)
}
```

### 6. 真实高度校正

```typescript
function updateHeights() {
    const children = list.children
    for (let i = 0; i < children.length; i++) {
        const el = children[i] as HTMLElement
        const index = Number(el.dataset.index)
        const realHeight = el.getBoundingClientRect().height
        const diff = realHeight - heights[index]
        if (diff !== 0) {
            heights[index] = realHeight
            for (let j = index + 1; j < positions.length; j++) {
                positions[j] += diff
            }
        }
    }

    phantom.style.height = 
        positions[positions.length - 1] + 
        heights[heights.length - 1] + 
        'px'
}
```

## 技术栈

- TypeScript: 类型安全的JavaScript超集
- Vite: 快速的前端构建工具
- 原生DOM API: 不依赖任何框架

## 如何运行

1. 安装依赖
   ```bash
   npm install
   ```

2. 启动开发服务器
   ```bash
   npm run dev
   ```

3. 构建生产版本
   ```bash
   npm run build
   ```

4. 预览生产版本
   ```bash
   npm run preview
   ```

## 项目结构

```
.
├── src/
│   ├── main.ts        # 不定高虚拟滚动主实现
│   └── tool.ts        # 工具函数
├── index.html         # HTML模板
├── package.json       # 项目配置
├── tsconfig.json      # TypeScript配置
└── README.md          # 项目文档
```

## 性能特点

- 支持数据的高效渲染
- 动态获取并缓存元素真实高度
- 精确的滚动定位和偏移计算
- 平滑的滚动体验
- 内存占用低

## 核心API

### getRandomNumber(min: number, max: number): number
生成指定范围内的随机整数

### getRoundContent(content: string, round: number): string
生成重复指定次数的文本内容

## 浏览器兼容性

- Chrome (推荐)
- Firefox
- Safari
- Edge

## License

MIT
