type ExpandableImageProps = {
  src: string
  alt: string
  className?: string
  style?: React.CSSProperties
  onClick?: () => void
  onLoad?: React.ReactEventHandler<HTMLImageElement>
}

export default function ExpandableImage({ src, alt, className, style, onClick, onLoad }: ExpandableImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      onClick={onClick}
      onLoad={onLoad}
      style={style}
      loading="lazy"
      decoding="async"
      className={`cursor-zoom-in ${className ?? ''}`}
    />
  )
}
