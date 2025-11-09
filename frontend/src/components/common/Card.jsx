import React from 'react';

const Card = ({
  children,
  title = null,
  subtitle = null,
  headerAction = null,
  footer = null,
  padding = 'md',
  shadow = 'medium',
  hover = false,
  className = '',
  onClick = null,
  ...props
}) => {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  const shadowClasses = {
    none: '',
    soft: 'shadow-soft',
    medium: 'shadow-medium',
    strong: 'shadow-strong'
  };

  const baseClasses = `
    card
    ${shadowClasses[shadow]}
    ${hover ? 'hover:shadow-strong transition-shadow duration-200' : ''}
    ${onClick ? 'cursor-pointer' : ''}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <div 
      className={baseClasses}
      onClick={handleClick}
      {...props}
    >
      {/* Header */}
      {(title || subtitle || headerAction) && (
        <div className={`${paddingClasses[padding]} ${footer || children ? 'border-b border-gray-200' : ''}`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {title && (
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-sm text-gray-600">
                  {subtitle}
                </p>
              )}
            </div>
            {headerAction && (
              <div className="ml-4 flex-shrink-0">
                {headerAction}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      {children && (
        <div className={paddingClasses[padding]}>
          {children}
        </div>
      )}

      {/* Footer */}
      {footer && (
        <div className={`${paddingClasses[padding]} border-t border-gray-200 bg-gray-50`}>
          {footer}
        </div>
      )}
    </div>
  );
};

// Stat Card variant
export const StatCard = ({ 
  title, 
  value, 
  change = null, 
  changeType = 'neutral',
  icon = null,
  className = '',
  ...props 
}) => {
  const changeColors = {
    positive: 'text-success-600',
    negative: 'text-error-600',
    neutral: 'text-gray-600'
  };

  return (
    <Card className={`${className}`} padding="md" hover {...props}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change && (
            <p className={`text-sm font-medium ${changeColors[changeType]} mt-1`}>
              {change}
            </p>
          )}
        </div>
        {icon && (
          <div className="flex-shrink-0 ml-4">
            <div className="p-3 bg-primary-100 rounded-xl">
              <div className="w-6 h-6 text-primary-600">
                {icon}
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

// Feature Card variant
export const FeatureCard = ({ 
  icon, 
  title, 
  description, 
  action = null,
  className = '',
  ...props 
}) => {
  return (
    <Card className={`text-center ${className}`} padding="lg" hover {...props}>
      {icon && (
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-primary-100 rounded-xl">
            <div className="w-8 h-8 text-primary-600">
              {icon}
            </div>
          </div>
        </div>
      )}
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {title}
        </h3>
      )}
      {description && (
        <p className="text-gray-600 mb-4">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-4">
          {action}
        </div>
      )}
    </Card>
  );
};

// Profile Card variant
export const ProfileCard = ({ 
  avatar, 
  name, 
  title, 
  description,
  actions = null,
  className = '',
  ...props 
}) => {
  return (
    <Card className={`${className}`} padding="md" {...props}>
      <div className="flex items-start space-x-4">
        {avatar && (
          <div className="flex-shrink-0">
            {typeof avatar === 'string' ? (
              <img 
                src={avatar} 
                alt={name} 
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                {avatar}
              </div>
            )}
          </div>
        )}
        <div className="flex-1 min-w-0">
          {name && (
            <h4 className="text-lg font-semibold text-gray-900 truncate">
              {name}
            </h4>
          )}
          {title && (
            <p className="text-sm text-gray-600 mb-1">
              {title}
            </p>
          )}
          {description && (
            <p className="text-sm text-gray-500">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex-shrink-0">
            {actions}
          </div>
        )}
      </div>
    </Card>
  );
};

export default Card;

