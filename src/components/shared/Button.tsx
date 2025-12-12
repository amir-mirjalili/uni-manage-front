import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  style,
  ...props
}) => {
  const variantStyles = {
    primary: {
      backgroundColor: '#3498db',
      color: 'white',
      border: 'none',
    },
    secondary: {
      backgroundColor: '#95a5a6',
      color: 'white',
      border: 'none',
    },
    danger: {
      backgroundColor: '#e74c3c',
      color: 'white',
      border: 'none',
    },
  };

  return (
    <button
      style={{
        padding: '0.5rem 1rem',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '1rem',
        fontWeight: '500',
        ...variantStyles[variant],
        ...style,
        ...(props.disabled && { opacity: 0.6, cursor: 'not-allowed' }),
      }}
      {...props}
    >
      {children}
    </button>
  );
};

