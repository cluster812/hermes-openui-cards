import { host as app, openExternalLink } from '@hermes/plugin-sdk'
import libraryCss from '@openuidev/react-ui/styles/index.css'
import { createRoot, type Root } from 'react-dom/client'

import { Card, type CardHost } from './card'
import cardCss from './card.css'
import { ANCHORS, type Fence, readFence } from './fence'

const SOURCE = 'data-openui-source'
const STREAM_POLL_MS = 250

interface Mount {
  anchor: Element
  blank: boolean
  box: HTMLElement
  fence: Fence
  host: CardHost
  root: Root
}

/** The chat an element sits in, as the address the app's composer tools take. */
function chatAddress(el: Element): null | string {
  const target = el.closest('[data-composer-target]')?.getAttribute('data-composer-target')

  if (target?.startsWith('tile:')) {
    return target.slice('tile:'.length)
  }

  return target === 'main' ? (app.state.activeSessionId.get() ?? 'new') : null
}

function start(): { stop: () => void; tick: () => void } {
  const mounts = new Set<Mount>()
  const style = document.createElement('style')
  style.textContent = `${libraryCss}\n${cardCss}`

  const showSource = (mount: Mount) => mount.anchor.toggleAttribute(SOURCE, !mount.blank)

  const draw = (mount: Mount) => mount.root.render(<Card fence={mount.fence} host={mount.host} />)

  const remove = (mount: Mount) => {
    mounts.delete(mount)
    mount.anchor.removeAttribute(SOURCE)
    mount.box.remove()
    // React refuses to unmount a root while another render is on the stack.
    queueMicrotask(() => mount.root.unmount())
  }

  const add = (anchor: Element, fence: Fence) => {
    if (!style.isConnected) {
      document.head.append(style)
    }

    const box = document.createElement('div')
    anchor.after(box)

    const mount: Mount = {
      anchor,
      blank: false,
      box,
      fence,
      host: {
        chat: chatAddress(anchor) ?? '',
        onBlank: blank => {
          mount.blank = blank
          showSource(mount)
        },
        openUrl: openExternalLink,
        send: (text, draft) => {
          const chat = chatAddress(box)

          if (draft || !app.composer.submit(chat, text)) {
            void app.composer.insertText(chat, text)
          }
        }
      },
      root: createRoot(box)
    }

    mounts.add(mount)
    showSource(mount)
    draw(mount)
  }

  const scan = () => {
    const byAnchor = new Map([...mounts].map(mount => [mount.anchor, mount]))

    for (const anchor of document.querySelectorAll(ANCHORS)) {
      const fence = readFence(anchor)

      if (fence?.language !== 'openui') {
        continue
      }

      // A block that grows long swaps its element mid-stream: keep the card and follow the new one.
      const mount =
        byAnchor.get(anchor) ??
        [...mounts].find(({ anchor: old, box }) => !old.isConnected && box.parentElement === anchor.parentElement)

      if (!mount) {
        add(anchor, fence)
        continue
      }

      byAnchor.delete(mount.anchor)

      if (mount.anchor !== anchor) {
        mount.anchor = anchor
        anchor.after(mount.box)
      }

      showSource(mount)

      if (mount.fence.code !== fence.code || mount.fence.streaming !== fence.streaming) {
        mount.fence = fence
        draw(mount)
      }
    }

    byAnchor.forEach(remove)
  }

  // Runs before the browser paints, so the raw code never flashes. Changes inside a card are its own.
  const observer = new MutationObserver(records => {
    if (records.some(({ target }) => ![...mounts].some(({ box }) => box.contains(target)))) {
      scan()
    }
  })

  observer.observe(document.body, { characterData: true, childList: true, subtree: true })
  scan()

  return {
    stop: () => {
      observer.disconnect()
      mounts.forEach(remove)
      style.remove()
    },
    // The end of a stream may change nothing on screen, and a card holds its buttons until then.
    tick: () => {
      if ([...mounts].some(({ fence }) => fence.streaming)) {
        scan()
      }
    }
  }
}

export default {
  id: 'openui-cards',
  name: 'OpenUI cards',
  description: 'Draws openui code blocks in chats as live cards, charts and forms.',
  register(ctx: any) {
    const cards = start()
    ctx.onDispose(cards.stop)
    ctx.setInterval(cards.tick, STREAM_POLL_MS)
  }
}
