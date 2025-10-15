import { useState, useMemo, useCallback } from 'react';
import { SelectOption } from 'shared/interfaces/DatatypeInterfaces';

export interface FilterConfig {
  multiSelect?: {
    [key: string]: {
      field: string; 
      options: SelectOption[];
    };
  };
  arrayFilters?: {
    [key: string]: {
      field: string; 
      options: SelectOption[]; 
    };
  };
}

export interface FilterState {
  [key: string]: any;
}

export function useTableFilters<T = any>(config: FilterConfig = {}) {
  const [filters, setFilters] = useState<FilterState>({});

  const updateFilter = useCallback((filterKey: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const clearFilter = useCallback((filterKey: string) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[filterKey];
      return newFilters;
    });
  }, []);

  // Función principal de filtrado
  const applyFilters = useMemo(() => {
    return (data: T[]): T[] => {
      if (!data || data.length === 0) return data;
      
      return data.filter(item => {
        
        if (config.multiSelect) {
          for (const [filterKey, filterConfig] of Object.entries(config.multiSelect)) {
            const selectedValues = filters[filterKey] as SelectOption[] | undefined;
            if (selectedValues && selectedValues.length > 0) {
              const itemValue = (item as any)[filterConfig.field]?.toString();
              const hasMatch = selectedValues.some(selected => 
                selected.value === itemValue
              );
              if (!hasMatch) return false;
            }
          }
        }

        if (config.arrayFilters) {
          for (const [filterKey, filterConfig] of Object.entries(config.arrayFilters)) {
            const selectedValues = filters[filterKey] as string[] | undefined;
            if (selectedValues && selectedValues.length > 0 && selectedValues[0] !== undefined) {
              const itemValue = (item as any)[filterConfig.field];
              
              // Manejo especial para arrays de objetos (como tags)
              if (Array.isArray(itemValue)) {
                // Si el item tiene un array de objetos (ej: tags), verificamos si algún objeto coincide
                const hasMatch = itemValue.some(obj => {
                  // Si el objeto tiene una propiedad 'id', la usamos para comparar
                  if (obj && typeof obj === 'object' && 'id' in obj) {
                    return selectedValues.includes(obj.id);
                  }
                  // Si es un string simple, comparamos directamente
                  return selectedValues.includes(obj?.toString());
                });
                
                if (!hasMatch) return false;
              } else {
                // Para valores simples (strings, números)
                const itemValueStr = itemValue?.toString();
                if (!selectedValues.includes(itemValueStr)) {
                  return false;
                }
              }
            }
          }
        }
        
        return true;
      });
    };
  }, [filters, config]);

  const createFilterHandlers = useMemo(() => ({
    multiSelect: (filterKey: string) => ({
      value: (filters[filterKey] as SelectOption[]) || [],
      onChange: (selectedOptions: SelectOption[] | null) => {
        updateFilter(filterKey, selectedOptions || []);
      }
    }),
    arrayFilter: (filterKey: string, options: SelectOption[]) => ({
      value: (() => {
        const selectedValues = filters[filterKey] as string[] || [];
        const matchedOptions = options.filter(opt => selectedValues.includes(opt.value));
        return matchedOptions.length > 0 ? matchedOptions : null;
      })(),
      onChange: (selectedOptions: SelectOption[] | null) => {
        const values = selectedOptions ? selectedOptions.map(opt => opt.value) : [];
        updateFilter(filterKey, values);
      }
    })
  }), [filters, updateFilter]);

  const filterInfo = useMemo(() => ({
    hasActiveFilters: Object.keys(filters).length > 0,
    activeFiltersCount: Object.keys(filters).length,
    activeFilters: filters
  }), [filters]);

  return {
    filters,
    applyFilters,
    updateFilter,
    clearFilters,
    clearFilter,
    createFilterHandlers,
    filterInfo
  };
}