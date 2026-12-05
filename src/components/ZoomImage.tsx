import { useState } from 'react'
import ExpandableImage from './ExpandableImage'
import Lightbox from './Lightbox'

// A single image that opens full size in the lightbox when clicked.
export default function ZoomImage({
  src,
  alt,
  className,
  onLoad,
}: {
  src: string
  alt: string
  className?: string
  onLoad?: React.ReactEventHandler<HTMLImageElement>
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ExpandableImage src={src} alt={alt} className={className} onLoad={onLoad} onClick={() => setOpen(true)} />
      {open && <Lightbox images={[{ src, alt }]} index={0} onClose={() => setOpen(false)} onNavigate={() => {}} />}
    </>
  )
}
