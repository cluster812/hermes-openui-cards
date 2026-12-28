import type { ActionEvent } from '@openuidev/react-lang'

/** Field values arrive wrapped as `{ value, componentType }`; older state is bare. */
const unwrap = (field: unknown): unknown =>
  typeof field === 'object' && field !== null && 'value' in field && 'componentType' in field
    ? (field as { value: unknown }).value
    : field

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Date)

// Local calendar day: toISOString() would shift a picked date by the UTC offset.
const day = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-')

function formatValue(value: unknown): string {
  if (value === undefined || value === null || value === '') {
    return ''
  }

  if (value instanceof Date) {
    return day(value)
  }

  if (Array.isArray(value) && value.every(item => !isRecord(item))) {
    return value.map(formatValue).filter(Boolean).join(', ')
  }

  if (isRecord(value)) {
    const entries = Object.entries(value)

    // Checkbox and switch groups: name the options that are on.
    if (entries.length > 0 && entries.every(([, on]) => typeof on === 'boolean')) {
      return (
        entries
          .filter(([, on]) => on)
          .map(([name]) => name)
          .join(', ') || 'none'
      )
    }

    if (entries.length > 0 && entries.every(([, part]) => part instanceof Date || part === undefined)) {
      return entries
        .map(([, part]) => formatValue(part))
        .filter(Boolean)
        .join(' to ')
    }
  }

  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}

/** The fields a click submits: its own form's, or the loose ones when it sits outside any form.
 *  Another form's unsent draft and the program's `$variables` are not part of this click. */
function submittedFields(event: ActionEvent): [string, unknown][] {
  const state = event.formState ?? {}

  if (event.formName) {
    const form = state[event.formName]

    return isRecord(form) ? Object.entries(form) : []
  }

  return Object.entries(state).filter(
    ([name, field]) => !name.startsWith('$') && isRecord(field) && 'componentType' in field
  )
}

/**
 * The chat message for an OpenUI click. Everything the agent receives is in the visible text (field
 * values and the clicked item's context included), so the user can see what their click sent.
 */
export function openuiActionMessage(event: ActionEvent): string {
  const { context, url: _url, ...rest } = event.params ?? {}
  const details = context ?? (Object.keys(rest).length > 0 ? rest : undefined)

  const fields = submittedFields(event)
    .map(([name, field]) => [name, formatValue(unwrap(field))])
    .filter(([, value]) => value)
    .map(([name, value]) => `- ${name}: ${value}`)

  return [event.humanFriendlyMessage.trim(), fields.join('\n'), formatValue(details)].filter(Boolean).join('\n\n')
}

/** The address an `@OpenUrl` step or link may open; null for schemes a generated card must not launch. */
export function openuiSafeUrl(value: unknown): null | string {
  if (typeof value !== 'string') {
    return null
  }

  const url = value.trim()

  return /^(?:https?:\/\/|mailto:)/i.test(url) ? url : null
}
