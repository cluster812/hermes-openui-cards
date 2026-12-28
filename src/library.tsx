import { defineComponent, useFormName, useSetDefaultValue, useStateField } from '@openuidev/react-lang'
import { MarkDownRenderer } from '@openuidev/react-ui'
import { openuiChatLibrary, openuiLibrary } from '@openuidev/react-ui/genui-lib'
import remarkGfm from 'remark-gfm'

const GFM = { remarkPlugins: [remarkGfm] }

// The stock block styles Markdown tables but never loads the plugin that parses them.
const stock = openuiLibrary.components.MarkDownRenderer

const GfmMarkdown = defineComponent({
  component: ({ props }) => (
    <MarkDownRenderer options={GFM} textMarkdown={props.textMarkdown} variant={props.variant} />
  ),
  description: stock.description,
  name: 'MarkDownRenderer',
  props: stock.props
})

type FieldProps = Record<string, any>

const checkedByDefault = ({ items }: FieldProps) =>
  Object.fromEntries((items ?? []).map(({ props }: { props: FieldProps }) => [props.name, props.defaultChecked ?? false]))

// These stock fields show their default but only store it once touched, so an untouched one would be
// missing from the submitted form and fail its own `required` rule.
const DEFAULTS: Record<string, (props: FieldProps) => unknown> = {
  CheckBoxGroup: checkedByDefault,
  RadioGroup: props => props.defaultValue,
  Slider: props => props.defaultValue,
  SwitchGroup: checkedByDefault
}

const seededFields = Object.entries(DEFAULTS).map(([name, defaultOf]) => {
  const field = openuiLibrary.components[name]
  const Field = field.component

  return defineComponent({
    component: rendered => {
      const props = rendered.props as FieldProps
      const formName = useFormName()
      const { isReactive, value } = useStateField<unknown>(props.name, props.value)

      useSetDefaultValue({
        componentType: name,
        // A `$variable` carries its own default, and a loose field is only sent once touched.
        defaultValue: formName && !isReactive ? defaultOf(props) : undefined,
        existingValue: value,
        formName,
        name: props.name
      })

      return <Field {...rendered} />
    },
    description: field.description,
    name,
    props: field.props
  })
})

/** The stock library, with the blocks OpenUI ships only in its chat one (follow-ups, sections). */
export const LIBRARY = openuiLibrary.extend({
  components: {
    add: Object.values(openuiChatLibrary.components).filter(({ name }) => !(name in openuiLibrary.components)),
    override: [GfmMarkdown, ...seededFields]
  }
})
