import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { apiService, BusinessType } from '../../services/api';

interface BusinessTypeWithRange extends BusinessType {
  minAmount?: number;
  maxAmount?: number;
}

interface BusinessTypeSelectProps {
  value: string;
  onChange: (value: string) => void;
}

export function BusinessTypeSelect({ value, onChange }: BusinessTypeSelectProps) {
  const [businessTypes, setBusinessTypes] = useState<BusinessTypeWithRange[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Default payment ranges for business types (fallback if not provided by API)
  const defaultPaymentRanges: { [key: string]: { min: number; max: number } } = {
    '550e8400-e29b-41d4-a716-446655440000': { min: 5000, max: 10000 }, // Nano
    '550e8400-e29b-41d4-a716-446655440001': { min: 10000, max: 15000 }, // Micro
    '550e8400-e29b-41d4-a716-446655440002': { min: 15000, max: 20000 }, // Mini
    '550e8400-e29b-41d4-a716-446655440003': { min: 5000, max: 25000 }, // Small
    '550e8400-e29b-41d4-a716-446655440004': { min: 25000, max: 50000 }, // Medium
    '550e8400-e29b-41d4-a716-446655440005': { min: 50000, max: 100000 }, // Large
    '550e8400-e29b-41d4-a716-446655440006': { min: 100000, max: 500000 } // Elite
  };

  // Fetch business types from API
  useEffect(() => {
    const fetchBusinessTypes = async () => {
      setIsLoading(true);
      setError('');

      try {
        console.log('🔄 Fetching business types from API...');
        const result = await apiService.getBusinessTypes();
        // Handle different response structures - check for 'types' property specifically
        let types;
        if (result.types && Array.isArray(result.types)) {
          // Response structure: { message: 'Business types', types: [...] }
          types = result.types;
          console.log('📋 Using result.types property:', types);
        } else if (result.data && Array.isArray(result.data)) {
          // Response structure: { data: [...] }
          types = result.data;
          console.log('📋 Using result.data property:', types);
        } else if (Array.isArray(result)) {
          // Direct array response
          types = result;
          console.log('📋 Using direct array result:', types);
        } else {
          types = [];
          console.log('📋 No valid array found in response');
        }


        if (!Array.isArray(types) || types.length === 0) {
          console.warn('⚠️ API returned empty or invalid data, using fallback');
          throw new Error('API returned empty data');
        }

        // Add payment ranges to business types (use actual API data)
        const typesWithRanges = types.map((type: BusinessType) => {
          // Normalize the type name from API
          const normalizedType = {
            ...type,
            name: type.name || type.typeName || 'Unknown Type',
            description: type.description || type.typeName || 'Business type'
          };

          // Try to find payment range by matching type name (case insensitive)
          const typeName = (type.typeName || type.name || '').toLowerCase();
          let paymentRange = { min: 5000, max: 25000 }; // default

          // Map API type names to payment ranges
          switch (typeName) {
            case 'nano':
              paymentRange = { min: 5000, max: 10000 };
              break;
            case 'micro':
              paymentRange = { min: 10000, max: 15000 };
              break;
            case 'mini':
              paymentRange = { min: 15000, max: 20000 };
              break;
            case 'small':
              paymentRange = { min: 5000, max: 25000 };
              break;
            case 'medium':
              paymentRange = { min: 25000, max: 50000 };
              break;
            case 'large':
              paymentRange = { min: 50000, max: 100000 };
              break;
            case 'elite':
              paymentRange = { min: 100000, max: 500000 };
              break;
            default:
              // Try the old ID-based mapping as fallback
              paymentRange = defaultPaymentRanges[type.id] || { min: 5000, max: 25000 };
          }

          return {
            ...normalizedType,
            minAmount: paymentRange.min,
            maxAmount: paymentRange.max
          };
        });

        console.log('✅ Business types fetched successfully:', typesWithRanges);
        setBusinessTypes(typesWithRanges);
        setError(''); // Clear any previous error
      } catch (error) {
        console.error('❌ Failed to fetch business types:', error);

        let errorMessage = 'Failed to load business types from server';
        if (error instanceof Error) {
          if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            errorMessage = 'Network error - using offline data. Business types are available below - you can continue normally.';
          } else if (error.message.includes('401') || error.message.includes('403')) {
            errorMessage = 'Authentication issue - please login again. Using default data for now.';
          } else if (error.message.includes('404')) {
            errorMessage = 'API endpoint not found - using default data. Business types are available below.';
          } else if (error.message.includes('No authentication token')) {
            errorMessage = 'Please complete OTP verification first to load business types from server.';
          } else {
            errorMessage = `Server temporarily unavailable - using backup business types. You can continue creating your business normally.`;
          }
        }

        setError(errorMessage);

        // Use minimal fallback when server is unavailable
        console.log('⚠️ Server unavailable, using backup business types');
        const minimalFallback: BusinessTypeWithRange[] = [
          { id: '1', name: 'Small Business', description: 'Small Business' },
          { id: '2', name: 'Medium Business', description: 'Medium Business' },
          { id: '3', name: 'Large Business', description: 'Large Business' }
        ];
        setBusinessTypes(minimalFallback);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBusinessTypes();
  }, []);


  const handleChange = (selectedValue: string) => {
    onChange(selectedValue);
  };

  const selectedType = businessTypes.find(type => type.id === value);

  return (
    <div className="space-y-3">
      <Label>
        Business Type <span className="text-red-500">*</span>
      </Label>
      <Select value={value} onValueChange={handleChange} disabled={isLoading}>
        <SelectTrigger className="h-12">
          <SelectValue placeholder={isLoading ? "Loading business types..." : "Select business type"} />
        </SelectTrigger>
        <SelectContent>
          {businessTypes.map((type) => (
            <SelectItem key={type.id} value={type.id}>
              <div className="flex flex-col items-start">
                <span>{type.name}</span>
                <span className="text-xs text-gray-500">
                  {type.description}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Loading indicator */}
      {isLoading && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
          <p className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Loading business types...
          </p>
        </div>
      )}

      {/* Error indicator */}
      {error && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
          <p>{error}</p>
          <p className="text-xs mt-1 opacity-75">
            Business types are available below - you can continue normally.
          </p>
        </div>
      )}


      {selectedType && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-orange-50 border border-orange-200 rounded-lg"
        >
          <p className="text-sm font-medium text-orange-800">
            Selected: {selectedType.name}
          </p>
          <p className="text-xs text-orange-600 mt-1">
            {selectedType.description}
          </p>
        </motion.div>
      )}
    </div>
  );
}