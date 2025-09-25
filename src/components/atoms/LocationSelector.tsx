import { motion } from 'motion/react';
import { useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';

interface LocationSelectorProps {
  currentLocation: string;
  onCurrentLocationChange: (location: string) => void;
  manualLocation: string;
  onManualLocationChange: (location: string) => void;
  onLocationCoordinatesChange?: (lat: number, lng: number) => void;
}

export function LocationSelector({
  currentLocation,
  onCurrentLocationChange,
  manualLocation,
  onManualLocationChange,
  onLocationCoordinatesChange
}: LocationSelectorProps) {
  const [showManualInput, setShowManualInput] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      onCurrentLocationChange('Geolocation is not supported by this browser.');
      return;
    }

    setIsLoadingLocation(true);
    onCurrentLocationChange('Fetching location...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          // For now, just use coordinates as we don't have geocoding API key
          const address = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
          onCurrentLocationChange(address);

          // Update coordinates in parent component
          if (onLocationCoordinatesChange) {
            onLocationCoordinatesChange(latitude, longitude);
          }
        } catch (error) {
          console.error('Error processing location:', error);
          onCurrentLocationChange(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);

          // Still update coordinates even if processing fails
          if (onLocationCoordinatesChange) {
            onLocationCoordinatesChange(latitude, longitude);
          }
        }

        setIsLoadingLocation(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        let errorMessage = 'Unable to get location.';

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location permission.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }

        onCurrentLocationChange(errorMessage);
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  const handleSearchBusinessLocation = () => {
    setShowManualInput(true);
  };

  const handleSubmitManualLocation = () => {
    if (manualLocation.trim()) {
      setShowManualInput(false);
      // For manual locations, we'll let the user provide coordinates separately
      // or estimate them based on the address they provide
    }
  };

  const handleAddBusinessLocation = () => {
    setShowManualInput(true);
  };

  return (
    <div className="space-y-4">
      <Label className="text-base font-medium">Business Location</Label>
      
      {/* Get Current Business Location Button */}
      <Button 
        variant="outline" 
        className="w-full h-12 justify-start"
        onClick={handleGetCurrentLocation}
        disabled={isLoadingLocation}
      >
        <MapPin className="w-5 h-5 mr-2" />
        {isLoadingLocation ? 'Getting Location...' : 'Get Current Business Location'}
      </Button>

      {currentLocation && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-green-50 border border-green-200 rounded-lg"
        >
          <p className="text-sm font-medium text-green-800">Current Location:</p>
          <p className="text-sm text-green-700">{currentLocation}</p>
        </motion.div>
      )}

      {/* Search Business Location Button */}
      <Button 
        variant="outline" 
        className="w-full h-12 justify-start"
        onClick={handleSearchBusinessLocation}
      >
        <Search className="w-5 h-5 mr-2" />
        Search Business Location
      </Button>

      {/* Manual Location Input */}
      {showManualInput && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3 p-4 bg-gray-50 rounded-lg border"
        >
          <Label htmlFor="manualLocation" className="text-sm font-medium">
            Enter Business Address or Paste Location Link
          </Label>
          <Textarea
            id="manualLocation"
            value={manualLocation}
            onChange={(e) => onManualLocationChange(e.target.value)}
            placeholder="Enter complete address or paste Google Maps link..."
            rows={3}
            className="resize-none"
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowManualInput(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSubmitManualLocation}
              className="flex-1 bg-primary hover:bg-primary/90"
              disabled={!manualLocation.trim()}
            >
              Submit
            </Button>
          </div>
        </motion.div>
      )}

      {manualLocation && !showManualInput && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-blue-50 border border-blue-200 rounded-lg"
        >
          <p className="text-sm font-medium text-blue-800">Business Location:</p>
          <p className="text-sm text-blue-700">{manualLocation}</p>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleAddBusinessLocation}
            className="mt-2 h-8 text-xs"
          >
            Edit Location
          </Button>
        </motion.div>
      )}
    </div>
  );
}