import React from 'react';
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/outline';

const Table = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No data available',
  sortable = false,
  sortColumn = null,
  sortDirection = 'asc',
  onSort = null,
  className = '',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-sm',
    lg: 'text-base'
  };

  const paddingClasses = {
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4'
  };

  const handleSort = (column) => {
    if (!sortable || !onSort || !column.sortable) return;
    
    const newDirection = 
      sortColumn === column.key && sortDirection === 'asc' ? 'desc' : 'asc';
    
    onSort(column.key, newDirection);
  };

  const renderSortIcon = (column) => {
    if (!sortable || !column.sortable) return null;
    
    if (sortColumn !== column.key) {
      return (
        <div className="flex flex-col ml-1">
          <ChevronUpIcon className="w-3 h-3 text-gray-300" />
          <ChevronDownIcon className="w-3 h-3 text-gray-300 -mt-1" />
        </div>
      );
    }
    
    return sortDirection === 'asc' ? (
      <ChevronUpIcon className="w-4 h-4 ml-1 text-primary-600" />
    ) : (
      <ChevronDownIcon className="w-4 h-4 ml-1 text-primary-600" />
    );
  };

  const renderCell = (item, column) => {
    if (column.render) {
      return column.render(item[column.key], item);
    }
    
    return item[column.key] || '-';
  };

  if (loading) {
    return (
      <div className={`card ${className}`}>
        <div className="card-body">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`card overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`
                    ${paddingClasses[size]} text-left ${sizeClasses[size]} font-semibold text-gray-900 uppercase tracking-wider
                    ${sortable && column.sortable ? 'cursor-pointer hover:bg-gray-100 select-none' : ''}
                  `}
                  onClick={() => handleSort(column)}
                  style={{ width: column.width }}
                >
                  <div className="flex items-center">
                    {column.title}
                    {renderSortIcon(column)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.length === 0 ? (
              <tr>
                <td 
                  colSpan={columns.length} 
                  className={`${paddingClasses[size]} text-center text-gray-500 ${sizeClasses[size]}`}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr key={item.id || index} className="hover:bg-gray-50 transition-colors">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`${paddingClasses[size]} ${sizeClasses[size]} text-gray-900`}
                    >
                      {renderCell(item, column)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Badge component for status display
export const StatusBadge = ({ status, variant = 'default' }) => {
  const variantClasses = {
    default: 'badge bg-gray-100 text-gray-800',
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    error: 'badge-error'
  };

  return (
    <span className={variantClasses[variant]}>
      {status}
    </span>
  );
};

// Action button for table rows
export const TableAction = ({ onClick, children, variant = 'ghost', size = 'sm', ...props }) => {
  const Button = require('./Button').default;
  
  return (
    <Button
      variant={variant}
      size={size}
      onClick={onClick}
      {...props}
    >
      {children}
    </Button>
  );
};

export default Table;

