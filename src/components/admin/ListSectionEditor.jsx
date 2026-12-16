import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import Panel from './Panel'
import SaveStatus from './SaveStatus'
import ReorderButtons from './ReorderButtons'
import { moveItem } from '../../utils/list'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import Notice from '../ui/Notice'
import ConfirmDialog from '../ui/ConfirmDialog'
import TagInput from '../ui/TagInput'
import { Select, TextArea, TextField } from '../ui/Field'
import { SECTION_FIELDS } from '../../data/schema'
import { createId } from '../../utils/id'
import { hasErrors, validateBySchema } from '../../utils/validation'
import { usePortfolio } from '../../hooks/usePortfolio'
import { useSaveStatus } from '../../hooks/useSaveStatus'

function blankItem(section) {
  const item = { id: createId(section.slice(0, 4)) }
  SECTION_FIELDS[section].forEach((f) => {
    item[f.name] = f.type === 'lines' || f.type === 'tags' ? [] : f.type === 'select' ? f.options[0] : ''
  })
  return item
}

/** Renders one input for a schema field (see SECTION_FIELDS in data/schema.js). */
function SchemaField({ field, value, onChange, error }) {
  const common = { label: field.label, required: field.required, error, placeholder: field.placeholder }
  switch (field.type) {
    case 'textarea':
      return <TextArea {...common} value={value} onChange={onChange} rows={3} />
    case 'select':
      return <Select {...common} value={value} onChange={onChange} options={field.options} />
    case 'tags':
      return <TagInput {...common} value={value} onChange={onChange} />
    case 'lines':
      return (
        <TextArea
          {...common}
          rows={4}
          value={value.join('\n')}
          onChange={(text) => onChange(text.split('\n'))}
          hint="Start each point with an action verb: Built, Designed, Improved…"
        />
      )
    default:
      return <TextField {...common} type={field.type === 'url' ? 'url' : 'text'} value={value} onChange={onChange} />
  }
}

/**
 * One editor for every "list of items" section: education, skills,
 * experience and achievements. The form is generated from the field schema.
 */
export default function ListSectionEditor({ section, title, description, itemName, summarize }) {
  const { draft } = usePortfolio()
  const { status, save } = useSaveStatus()
  const [editing, setEditing] = useState(null)
  const [isNew, setIsNew] = useState(false)
  const [errors, setErrors] = useState({})
  const [deleting, setDeleting] = useState(null)

  const fields = SECTION_FIELDS[section]
  const items = draft[section]

  const open = (item, fresh) => {
    setEditing(structuredClone(item))
    setIsNew(fresh)
    setErrors({})
  }

  function submit(e) {
    e?.preventDefault()
    const item = { ...editing }
    fields.forEach((f) => {
      if (f.type === 'lines') item[f.name] = item[f.name].map((l) => l.trim()).filter(Boolean)
      else if (typeof item[f.name] === 'string') item[f.name] = item[f.name].trim()
    })
    const found = validateBySchema(item, fields)
    setErrors(found)
    if (hasErrors(found)) return
    const ok = save((d) => {
      const exists = d[section].some((x) => x.id === item.id)
      d[section] = exists ? d[section].map((x) => (x.id === item.id ? item : x)) : [...d[section], item]
      return d
    }, isNew ? `${itemName} added` : `${itemName} updated`)
    if (ok) setEditing(null)
  }

  const move = (from, to) => save((d) => ({ ...d, [section]: moveItem(d[section], from, to) }), 'Order updated')

  return (
    <>
      <Panel
        title={title}
        description={description}
        actions={
          <Button size="sm" onClick={() => open(blankItem(section), true)}>
            <Plus size={14} /> Add {itemName.toLowerCase()}
          </Button>
        }
      >
        <div className="mb-3 min-h-5">
          <SaveStatus status={status} />
        </div>
        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
            Nothing here yet. This section stays hidden on your site until you add something.
          </p>
        ) : (
          <ul className="space-y-2" aria-label={title}>
            {items.map((item, i) => {
              const { primary, secondary } = summarize(item)
              return (
                <li key={item.id} className="flex items-center gap-3 rounded-xl border border-line bg-bg/40 p-2.5 pr-3">
                  <ReorderButtons index={i} total={items.length} onMove={move} label={primary} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{primary}</p>
                    {secondary && <p className="truncate text-xs text-muted">{secondary}</p>}
                  </div>
                  <button type="button" onClick={() => open(item, false)} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink" aria-label={`Edit ${primary}`}>
                    <Pencil size={16} />
                  </button>
                  <button type="button" onClick={() => setDeleting(item)} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger" aria-label={`Delete ${primary}`}>
                    <Trash2 size={16} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`${isNew ? 'Add' : 'Edit'} ${itemName.toLowerCase()}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={submit}>Save</Button>
          </>
        }
      >
        {editing && (
          <form onSubmit={submit} noValidate className="grid grid-cols-2 gap-4">
            {hasErrors(errors) && <Notice tone="warning" title="Please fix the highlighted fields." className="col-span-2" />}
            {fields.map((f) => (
              <div key={f.name} className={f.half ? 'col-span-2 sm:col-span-1' : 'col-span-2'}>
                <SchemaField field={f} value={editing[f.name]} error={errors[f.name]} onChange={(v) => setEditing((x) => ({ ...x, [f.name]: v }))} />
              </div>
            ))}
            <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete ${itemName.toLowerCase()}?`}
        message={`“${deleting ? summarize(deleting).primary : ''}” will be removed from your draft.`}
        onConfirm={() => {
          save((d) => ({ ...d, [section]: d[section].filter((x) => x.id !== deleting.id) }), `${itemName} deleted`)
          setDeleting(null)
        }}
        onCancel={() => setDeleting(null)}
      />
    </>
  )
}
