type ExpandableImageProps = {
  src: string
  alt: string
  className?: string
  style?: React.CSSProperties
  onClick?: () => void
}

export default function ExpandableImage({ src, alt, className, style, onClick }: ExpandableImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      onClick={onClick}
      style={style}
      loading="lazy"
      decoding="async"
      className={`cursor-zoom-in ${className ?? ''}`}
    />
  )
}
