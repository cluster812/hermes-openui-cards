import { type ActionEvent, BuiltinActionType, Renderer } from '@openuidev/react-lang'
import { defaultLightTheme, ThemeProvider } from '@openuidev/react-ui'
import { Component, type MouseEvent, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { openuiActionMessage, openuiSafeUrl } from './action'
import type { Fence } from './fence'
import { LIBRARY } from './library'

export interface CardHost {
  /** Identifies the chat, so a half-filled form is not shared between chats. */
  chat: string
  /** Called when there is nothing to draw (true) or there is again (false). */
  onBlank: (blank: boolean) => void
  openUrl: (url: string) => void
  /** Sends as the user; `draft` only places the text in the input box. */
  send: (text: string, draft: boolean) => void
}

// OpenUI names Inter, which Hermes does not bundle: use the app's font.
const FONTS = Object.fromEntries(
  Object.entries(defaultLightTheme)
    .filter(([, value]) => typeof value === 'string' && value.includes('"Inter", sans-serif'))
    .map(([key, value]) => [key, String(value).replace('"Inter", sans-serif', 'var(--dt-font-sans)')])
)

const RESEND_GUARD_MS = 1000

// Half-filled forms outlive a chat switch, which removes the card. In memory only.
const drafts = new Map<string, Record<string, unknown>>()

const isDark = () => document.documentElement.classList.contains('dark')

const watchTheme = (changed: () => void) => {
  const observer = new MutationObserver(changed)
  observer.observe(document.documentElement, { attributeFilter: ['class'], attributes: true })

  return () => observer.disconnect()
}

class Boundary extends Component<{ children: ReactNode; onBlank: CardHost['onBlank']; resetKey: string }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onBlank(true)
  }

  componentDidUpdate(prev: { resetKey: string }) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) {
      this.setState({ failed: false })
    }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Program({ code, host, streaming }: { code: string; host: CardHost; streaming: boolean }) {
  const dark = useSyncExternalStore(watchTheme, isDark)
  const [rootless, setRootless] = useState(false)
  const lastSent = useRef({ at: 0, text: '' })
  const draftKey = `${host.chat}\n${code}`
  const blank = rootless && !streaming

  useEffect(() => host.onBlank(blank), [blank, host])

  const send = (event: ActionEvent) => {
    const text = openuiActionMessage(event)
    const now = Date.now()

    if (!text || (text === lastSent.current.text && now - lastSent.current.at < RESEND_GUARD_MS)) {
      return
    }

    lastSent.current = { at: now, text }
    // The agent wrote this text, so a slash command waits in the input box for the user to send.
    host.send(text, text.startsWith('/'))
  }

  const open = (value: unknown) => {
    const url = openuiSafeUrl(value)

    if (url) {
      host.openUrl(url)
    }
  }

  const onLinkClick = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null

    if (link) {
      event.preventDefault()
      open(link.getAttribute('href'))
    }
  }

  return (
    <ThemeProvider lightTheme={FONTS} mode={dark ? 'dark' : 'light'}>
      <div
        className="openui-card-panel not-prose"
        data-slot="aui_openui"
        hidden={blank}
        onAuxClick={onLinkClick}
        onClick={onLinkClick}
      >
        <Renderer
          initialState={drafts.get(draftKey)}
          isStreaming={streaming}
          library={LIBRARY}
          onAction={event => {
            if (event.type === BuiltinActionType.OpenUrl) {
              open(event.params.url)
            } else if (event.type === BuiltinActionType.ContinueConversation) {
              send(event)
            }
          }}
          onParseResult={result => setRootless(!result?.root)}
          onStateUpdate={state => drafts.set(draftKey, state)}
          response={code}
        />
      </div>
    </ThemeProvider>
  )
}

export const Card = ({ fence, host }: { fence: Fence; host: CardHost }) => (
  <Boundary onBlank={host.onBlank} resetKey={`${fence.streaming}\n${fence.code}`}>
    <Program code={fence.code} host={host} streaming={fence.streaming} />
  </Boundary>
)
