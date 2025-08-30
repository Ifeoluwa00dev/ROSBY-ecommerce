import React from 'react';
import { ShoppingCart, Heart, Search, User } from 'lucide-react';

// Button variants: 'primary', 'secondary', 'outline'
// Button sizes: 'sm', 'md', 'lg'
// IconPosition: 'left', 'right', 'only'

const Buttons = ({ 
  variant = 'primary', 
  size = 'md', 
  icon = null, 
  iconPosition = 'left',
  fullWidth = false, 
  rounded = 'full',
  children,
  onClick,
  disabled = false
}) => {
  // Define styles based on variant
  const variantStyles = {
    primary: 'bg-red-600 hover:bg-red-700 text-white',
    secondary: 'bg-orange-500 hover:bg-orange-600 text-white',
    outline: 'bg-white border border-red-600 text-red-600 hover:bg-red-50',
    plain: 'bg-gray-100 hover:bg-gray-200 text-gray-800'
  };
  
  // Define styles based on size
  const sizeStyles = {
    sm: 'py-1 px-3 text-xs',
    md: 'py-2 px-4 text-sm',
    lg: 'py-3 px-6 text-base'
  };
  
  // Define rounded corners
  const roundedStyles = {
    full: 'rounded-full',
    md: 'rounded-md',
    none: 'rounded-none'
  };
  
  // Icon components
  const icons = {
    cart: <ShoppingCart size={size === 'sm' ? 14 : size === 'md' ? 16 : 18} />,
    heart: <Heart size={size === 'sm' ? 14 : size === 'md' ? 16 : 18} />,
    search: <Search size={size === 'sm' ? 14 : size === 'md' ? 16 : 18} />,
    user: <User size={size === 'sm' ? 14 : size === 'md' ? 16 : 18} />
  };
  
  const IconComponent = icon ? icons[icon] : null;
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${variantStyles[variant]} 
        ${sizeStyles[size]} 
        ${roundedStyles[rounded]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        transition-colors duration-200 
        font-medium
        flex items-center justify-center gap-1
      `}
    >
      {IconComponent && (iconPosition === 'left' || iconPosition === 'only') && (
        <span className={iconPosition === 'only' ? 'mr-0' : 'mr-1'}>
          {IconComponent}
        </span>
      )}
      
      {iconPosition !== 'only' && children}
      
      {IconComponent && iconPosition === 'right' && (
        <span className="ml-1">
          {IconComponent}
        </span>
      )}
    </button>
  );
};

// Demo of various button styles
const Button = () => {
  return (
    <div className="bg-gray-100 p-6 flex flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        <Buttons variant="primary" size="md">Buy Now</Buttons>
        <Buttons variant="primary" icon="cart" iconPosition="left">Add to Cart</Buttons>
        <Buttons variant="secondary">Flash Deal</Buttons>
        <Buttons variant="outline">Save for Later</Buttons>
      </div>
      
      <div className="flex flex-wrap gap-3">
        <Buttons variant="primary" size="sm">Small</Buttons>
        <Buttons variant="primary" size="md">Medium</Buttons>
        <Buttons variant="primary" size="lg">Large</Buttons>
      </div>
      
      <div className="flex flex-wrap gap-3">
        <Buttons variant="primary" icon="cart" iconPosition="only" rounded="full" />
        <Buttons variant="outline" icon="heart" iconPosition="only" rounded="full" />
        <Buttons variant="plain" icon="search" iconPosition="only" rounded="full" />
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <Buttons variant="primary" fullWidth={true}>Full Width</Buttons>
        <Buttons variant="outline" fullWidth={true} disabled={true}>Disabled</Buttons>
      </div>
    </div>
  );
};

export default Button;