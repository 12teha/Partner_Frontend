import { Home, ArrowLeft, User } from "lucide-react";
import { Button } from "../ui/button";

interface BottomNavigationProps {
  onHome: () => void;
  onBack: () => void;
  onProfile: () => void;
  currentPage?: string;
}

export function BottomNavigation({ onHome, onBack, onProfile, currentPage }: BottomNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 safe-area-bottom">
      <div className="flex justify-around items-center max-w-md mx-auto">
        <Button
          variant="ghost"
          size="sm"
          onClick={onHome}
          className={`flex flex-col items-center gap-1 p-3 ${
            currentPage === 'home' ? 'text-primary bg-secondary' : ''
          }`}
        >
          <Home className="h-5 w-5 text-primary" />
          <span className="text-xs text-primary">Home</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="flex flex-col items-center gap-1 p-3"
        >
          <ArrowLeft className="h-5 w-5 text-primary" />
          <span className="text-xs text-primary">Back</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onProfile}
          className={`flex flex-col items-center gap-1 p-3 ${
            currentPage === 'profile' ? 'text-primary bg-secondary' : ''
          }`}
        >
          <User className="h-5 w-5 text-primary" />
          <span className="text-xs text-primary">Profile</span>
        </Button>
      </div>
    </div>
  );
}