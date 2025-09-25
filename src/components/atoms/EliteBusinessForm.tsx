import { motion } from 'motion/react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { X, Clock } from 'lucide-react';
import { SuccessNotification } from './SuccessNotification';

interface EliteBusinessData {
  businessName: string;
  businessOwnerName: string;
  address: string;
  contactNumber: string;
  contactEmail: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentNote: string;
}

interface EliteBusinessFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: EliteBusinessData) => void;
  partnerName?: string;
  onNavigateToDashboard?: () => void;
}

export function EliteBusinessForm({ isOpen, onClose, onSubmit, partnerName = "Partner", onNavigateToDashboard }: EliteBusinessFormProps) {
  const [formData, setFormData] = useState<EliteBusinessData>({
    businessName: '',
    businessOwnerName: '',
    address: '',
    contactNumber: '',
    contactEmail: '',
    appointmentDate: '',
    appointmentTime: '',
    appointmentNote: ''
  });
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleInputChange = (field: keyof EliteBusinessData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Validate required fields
    const requiredFields: (keyof EliteBusinessData)[] = [
      'businessName', 
      'businessOwnerName', 
      'address', 
      'contactNumber', 
      'contactEmail', 
      'appointmentDate',
      'appointmentTime'
    ];
    
    const isValid = requiredFields.every(field => formData[field].trim() !== '');
    
    if (isValid) {
      onSubmit(formData);
      setShowSuccessModal(true);
    }
  };

  const isFormValid = ['businessName', 'businessOwnerName', 'address', 'contactNumber', 'contactEmail', 'appointmentDate', 'appointmentTime'].every(field => formData[field as keyof EliteBusinessData].trim() !== '');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Elite Business Registration</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <DialogDescription>
            Complete the elite business registration form to schedule an appointment with our team.
          </DialogDescription>
        </DialogHeader>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 py-4"
        >
          {/* Business Name */}
          <div>
            <Label htmlFor="eliteBusinessName">
              Business Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="eliteBusinessName"
              value={formData.businessName}
              onChange={(e) => handleInputChange('businessName', e.target.value)}
              placeholder="Enter business name"
              className="mt-2"
            />
          </div>

          {/* Business Owner Name */}
          <div>
            <Label htmlFor="eliteOwnerName">
              Business Owner Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="eliteOwnerName"
              value={formData.businessOwnerName}
              onChange={(e) => handleInputChange('businessOwnerName', e.target.value)}
              placeholder="Enter owner name"
              className="mt-2"
            />
          </div>

          {/* Address */}
          <div>
            <Label htmlFor="eliteAddress">
              Address <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="eliteAddress"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="Enter complete address"
              className="mt-2"
              rows={3}
            />
          </div>

          {/* Contact Number */}
          <div>
            <Label htmlFor="eliteContactNumber">
              Contact Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="eliteContactNumber"
              value={formData.contactNumber}
              onChange={(e) => handleInputChange('contactNumber', e.target.value)}
              placeholder="Enter contact number"
              className="mt-2"
            />
          </div>

          {/* Contact Email */}
          <div>
            <Label htmlFor="eliteContactEmail">
              Contact Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="eliteContactEmail"
              type="email"
              value={formData.contactEmail}
              onChange={(e) => handleInputChange('contactEmail', e.target.value)}
              placeholder="Enter contact email"
              className="mt-2"
            />
          </div>

          {/* Appointment Date and Notes */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-4">
            <Label className="text-base font-medium">
              Preferred Appointment <span className="text-red-500">*</span>
            </Label>
            
            <div>
              <Label htmlFor="appointmentDate" className="text-sm">Preferred Date</Label>
              <Input
                id="appointmentDate"
                type="date"
                value={formData.appointmentDate}
                onChange={(e) => handleInputChange('appointmentDate', e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="appointmentTime" className="text-sm flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Preferred Time
              </Label>
              <Input
                id="appointmentTime"
                type="time"
                value={formData.appointmentTime}
                onChange={(e) => handleInputChange('appointmentTime', e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="appointmentNote" className="text-sm">Additional Notes (Optional)</Label>
              <Textarea
                id="appointmentNote"
                value={formData.appointmentNote}
                onChange={(e) => handleInputChange('appointmentNote', e.target.value)}
                placeholder="Any specific requirements or preferred time..."
                className="mt-1"
                rows={3}
              />
            </div>
          </div>

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={!isFormValid}
            className="w-full bg-primary hover:bg-primary/90 text-white py-3 mt-6"
          >
            Submit Appointment
          </Button>
        </motion.div>

        {/* Success Notification */}
        {showSuccessModal && (
          <SuccessNotification
            isVisible={showSuccessModal}
            title="Congratulations Dear {partnerName}!"
            message="You have successfully submitted the appointment. The backend team will contact you shortly."
            partnerName={partnerName}
            onComplete={() => {
              setShowSuccessModal(false);
              onClose();
              if (onNavigateToDashboard) {
                onNavigateToDashboard();
              }
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}