export default function Button({
  children,
  onClick,
  disabled = false,
  variant = 'secondary', // 'primary' | 'secondary' | 'danger'
  size = 'md', // 'md' | 'sm'
  type = 'button',
  className = '',
  ...rest
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: '',
    danger: 'btn-danger',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn ${variants[variant] ?? ''} ${size === 'sm' ? 'btn-sm' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
