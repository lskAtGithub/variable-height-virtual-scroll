import { getRandomNumber, getRoundContent } from './tool'

const ESTIMATED_HEIGHT = 60
const VISIBLE_COUNT = 20
const BUFFER_COUNT = 5
const DATA_LENGTH = 800000
/** 高度缓存 & 位置缓存 */
const heights: number[] = []
const positions: number[] = []

const container = document.getElementById('container')!
const phantom = document.getElementById('phantom')!
const list = document.getElementById('list')!

const dataSource = new Array(DATA_LENGTH).fill(0).map((_, i) => getRoundContent(`${i}、${i}、${i}、`, getRandomNumber(100, 500)))

/** 初始化缓存 */
for (let i = 0; i < dataSource.length; i++) {
    heights[i] = ESTIMATED_HEIGHT
    positions[i] = i * ESTIMATED_HEIGHT
}

/** 设置初始滚动高度 */
phantom.style.height = dataSource.length * ESTIMATED_HEIGHT + 'px'

/** 二分查找：scrollTop → index */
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

/** 更新真实高度并修正 positions */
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

container.addEventListener('scroll', render)

render()
