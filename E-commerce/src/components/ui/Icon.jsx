// src/components/ui/Icon.jsx
// Central icon resolver — maps string names to lucide-react components
import * as LucideIcons from 'lucide-react';

const Icon = ({ name, size = 20, className = '', strokeWidth = 1.75, ...props }) => {
  const LucideIcon = LucideIcons[name];
  if (!LucideIcon) return null;
  return (
    <LucideIcon
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    />
  );
};

export default Icon;
