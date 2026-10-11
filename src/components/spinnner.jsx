function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-4',
    lg: 'h-12 w-12 border-4',
  }

  return (
    <span
      className={`inline-block animate-spin rounded-full border-primary border-t-transparent ${sizes[size] ?? sizes.md} ${className}`}
      role="status"
      aria-label="Loading"
    />
  )
}

export default Spinner
