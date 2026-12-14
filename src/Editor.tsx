import { useEffect, useMemo, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { EditorView, Decoration } from '@codemirror/view'
import { StateEffect, StateField } from '@codemirror/state'
import { syntaxHighlighting, HighlightStyle } from '@codemirror/language'
import { tags } from '@lezer/highlight'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { sql, PostgreSQL } from '@codemirror/lang-sql'
import type { Job } from './model'

const highlight = StateEffect.define<number>()
const lineMarker = StateField.define({
  create: () => Decoration.none,
  update(value, transaction) {
    if (transaction.docChanged) return Decoration.none
    for (const effect of transaction.effects) {
      if (effect.is(highlight)) {
        if (!effect.value || effect.value > transaction.newDoc.lines) return Decoration.none
        const at = transaction.newDoc.line(effect.value).from
        return Decoration.set([Decoration.line({ class: 'executing' }).range(at)])
      }
    }
    return value
  },
  provide: (field) => EditorView.decorations.from(field),
})

const colors = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword], color: 'var(--keyword)' },
    {
      tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
      color: 'var(--function)',
    },
    { tag: [tags.number, tags.bool, tags.null], color: 'var(--number)' },
    { tag: [tags.string, tags.regexp], color: 'var(--string)' },
    { tag: [tags.operator], color: 'var(--keyword)' },
    { tag: [tags.comment], color: 'var(--muted)', fontStyle: 'italic' },
    { tag: [tags.propertyName, tags.typeName], color: 'var(--property)' },
  ]),
)

type Props = { job: Job; line: number; onEdit: (code: string) => void }

export default function Editor({ job, line, onEdit }: Props) {
  const [view, setView] = useState<EditorView>()
  const extensions = useMemo(
    () => [
      lineMarker,
      colors,
      EditorView.contentAttributes.of({ 'aria-label': 'Source code' }),
      job.language === 'Python'
        ? python()
        : job.language === 'JavaScript'
          ? javascript()
          : [sql({ dialect: PostgreSQL }), EditorView.lineWrapping],
    ],
    [job.language],
  )
  useEffect(() => {
    if (!view) return
    const effects: StateEffect<unknown>[] = [highlight.of(line)]
    if (line && line <= view.state.doc.lines) {
      effects.push(
        EditorView.scrollIntoView(view.state.doc.line(line).from, { y: 'nearest', yMargin: 24 }),
      )
    }
    view.dispatch({ effects })
  }, [view, line, job.code])
  return (
    <CodeMirror
      className="editor"
      height="100%"
      value={job.code}
      theme="none"
      extensions={extensions}
      onChange={onEdit}
      onCreateEditor={setView}
      basicSetup={{
        foldGutter: false,
        highlightActiveLine: false,
        highlightActiveLineGutter: false,
        autocompletion: false,
        highlightSelectionMatches: false,
        bracketMatching: false,
      }}
    />
  )
}
