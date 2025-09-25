import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog";
import { Button } from "../ui/button";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

interface FAQDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FAQDialog({ open, onOpenChange }: FAQDialogProps) {
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  const faqs = [
    {
      question: "How do I create a business profile?",
      answer: "Go to Create Business from the dashboard, fill in your business details, upload required documents, and submit for verification."
    },
    {
      question: "How long does verification take?",
      answer: "Business verification typically takes 2-3 business days. You'll receive a notification once your profile is approved."
    },
    {
      question: "How do I create offers?",
      answer: "Navigate to Create Offers, add offer details, upload images, set terms and conditions, then publish your offer."
    },
    {
      question: "When will I receive my commission?",
      answer: "Commissions are processed monthly on the 1st of each month for the previous month's transactions."
    },
    {
      question: "How can I track my earnings?",
      answer: "Use the Reports section to view detailed analytics of your earnings, commissions, and business performance."
    },
    {
      question: "What documents are required?",
      answer: "You need Aadhaar Card, PAN Card, business license (if applicable), bank account details, and a cancelled cheque."
    }
  ];

  const toggleFAQ = (index: number) => {
    setExpandedFAQ(expandedFAQ === index ? null : index);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-96">
        <DialogHeader>
          <DialogTitle>Frequently Asked Questions</DialogTitle>
          <DialogDescription>
            Find answers to common questions about using OfferBeez
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {faqs.map((faq, index) => (
            <div key={index} className="border rounded-lg">
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50"
              >
                <span className="font-medium text-sm">{faq.question}</span>
                {expandedFAQ === index ? (
                  <ChevronDown className="w-4 h-4 text-primary" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                )}
              </button>
              {expandedFAQ === index && (
                <div className="px-3 pb-3">
                  <p className="text-sm text-gray-600">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}