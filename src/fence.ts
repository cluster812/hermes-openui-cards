// Finds ```openui blocks in the transcript. The app has no plugin hook for code blocks, and a long
// block shows only a summary button, so the source is read from the React props behind the element.

export const ANCHORS = '[data-slot="code-card"],[data-slot="aui_artifact-card"]'

export interface Fence {
  code: string
  language: string
  streaming: boolean
}

type Fiber = Record<string, any>

const fiberOf = (el: Element): Fiber | undefined => {
  const key = Object.keys(el).find(name => name.startsWith('__reactFiber$'))

  return key ? (el as Fiber)[key] : undefined
}

/** The element's ancestors as last committed, nearest first. React keeps two copies of each node and
 *  either may be linked from the element, so walk back down from the root's current one. */
function committedPath(el: Element): Fiber[] {
  const up: Fiber[] = []

  for (let fiber = fiberOf(el); fiber; fiber = fiber.return) {
    up.push(fiber)
  }

  let node: Fiber | undefined = up.pop()?.stateNode?.current
  const path: Fiber[] = []

  while (node) {
    path.unshift(node)
    const next = up.pop()

    if (!next) {
      return path
    }

    let child: Fiber | undefined = node.child

    while (child && child !== next && child !== next.alternate) {
      child = child.sibling
    }

    node = child
  }

  return []
}

const SEARCH_DEPTH = 40

/** The code block an element shows, or null when it is not one this plugin may draw. */
export function readFence(el: Element): Fence | null {
  let fence: Fence | null = null

  for (const { memoizedProps: props } of committedPath(el).slice(0, SEARCH_DEPTH)) {
    if (!props || typeof props !== 'object') {
      continue
    }

    // Text from other people never draws, and a fence with a renderer in the app itself is the app's.
    if (props.previewOnly === true || ('resetKey' in props && 'fallback' in props)) {
      return null
    }

    const language = props.language ?? props.detection?.language

    if (!fence && typeof props.code === 'string' && typeof language === 'string') {
      fence = { code: props.code, language: language.trim().toLowerCase(), streaming: Boolean(props.defer ?? props.streaming) }
    }
  }

  return fence
}
