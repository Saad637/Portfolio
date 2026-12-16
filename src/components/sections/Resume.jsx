import { Download, ExternalLink, FileText } from 'lucide-react'
import Section from '../ui/Section'
import Reveal from '../ui/Reveal'
import Button from '../ui/Button'
import { assetUrl } from '../../utils/assets'

export default function Resume({ resume, name, index }) {
  const url = assetUrl(resume)
  const isPdfFile = resume.startsWith('uploads/') || resume.startsWith('data:application/pdf') || /\.pdf($|\?)/i.test(resume)
  const fileName = `${(name || 'resume').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'resume'}-Resume.pdf`

  return (
    <Section id="resume" index={index} eyebrow="resume" title="Resume">
      <Reveal className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <FileText size={22} aria-hidden />
          </span>
          <div>
            <p className="font-bold text-ink">My resume</p>
            <p className="text-sm text-muted">Education, skills, projects and experience on one page.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" href={url} external>
            <ExternalLink size={16} /> View
          </Button>
          {isPdfFile && (
            <Button href={url} download={fileName} external={false}>
              <Download size={16} /> Download PDF
            </Button>
          )}
        </div>
      </Reveal>
    </Section>
  )
}
