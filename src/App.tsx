import { useState, useCallback } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { PhoneEntryScreen } from "./components/PhoneEntryScreen";
import { OTPScreen } from "./components/OTPScreen";
import { HomePage } from "./components/HomePage";
import { RegistrationFlow } from "./components/RegistrationFlow";
import { CreateBusiness } from "./components/CreateBusiness";
import { ManageBusiness } from "./components/ManageBusiness";
import { CreateOffers } from "./components/CreateOffers";
import { ManageOffers } from "./components/ManageOffers";
import { ProfileScreen } from "./components/ProfileScreen";
import { BankDetailsScreen } from "./components/BankDetailsScreen";
import { ReportsScreen } from "./components/ReportsScreen";

type Screen =
  | "welcome"
  | "register"
  | "phone"
  | "otp"
  | "home"
  | "create-business"
  | "manage-business"
  | "create-offers"
  | "manage-offers"
  | "profile"
  | "bank-details"
  | "reports";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("welcome");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);

  // Memoize all handler functions to prevent infinite re-renders
  const handleGetStarted = useCallback(() => {
    setCurrentScreen("register");
  }, []);

  const handleGetOTP = useCallback((phone: string) => {
    setPhoneNumber(phone);
    setCurrentScreen("otp");
  }, []);

  const handleOTPVerify = useCallback(() => {
    setIsOnboardingComplete(true);
    setCurrentScreen("home");
  }, []);

  const handleRegistrationComplete = useCallback(() => {
    setCurrentScreen("phone");
  }, []);

  const handleNavigation = useCallback((screen: Screen) => {
    setCurrentScreen(screen);
  }, []);

  // Memoize screen change handlers

  const handleBackToWelcome = useCallback(() => {
    setCurrentScreen("welcome");
  }, []);

  const handleBackToHome = useCallback(() => {
    setCurrentScreen("home");
  }, []);

  const handleNavigateToLogin = useCallback(() => {
    setCurrentScreen("phone");
  }, []);

  const handleNavigateToRegister = useCallback(() => {
    setCurrentScreen("register");
  }, []);

  // Render the current screen directly to avoid function call overhead
  let currentScreenComponent;
  
  switch (currentScreen) {
    case "welcome":
      currentScreenComponent = <WelcomeScreen onGetStarted={handleGetStarted} />;
      break;
    case "register":
      currentScreenComponent = (
        <RegistrationFlow 
          onComplete={handleRegistrationComplete}
          onBack={handleBackToWelcome}
          onNavigateToLogin={handleNavigateToLogin}
        />
      );
      break;
    case "phone":
      currentScreenComponent = <PhoneEntryScreen onGetOTP={handleGetOTP} onNavigateToRegister={handleNavigateToRegister} />;
      break;
    case "otp":
      currentScreenComponent = (
        <OTPScreen
          phoneNumber={phoneNumber}
          onVerify={handleOTPVerify}
        />
      );
      break;
    case "home":
      currentScreenComponent = (
        <HomePage
          onNavigate={handleNavigation}
          isOnboardingComplete={isOnboardingComplete}
        />
      );
      break;
    case "create-business":
      currentScreenComponent = (
        <CreateBusiness
          onBack={handleBackToHome}
          onComplete={handleBackToHome}
        />
      );
      break;
    case "manage-business":
      currentScreenComponent = <ManageBusiness onBack={handleBackToHome} />;
      break;
    case "create-offers":
      currentScreenComponent = <CreateOffers onBack={handleBackToHome} />;
      break;
    case "manage-offers":
      currentScreenComponent = <ManageOffers onBack={handleBackToHome} />;
      break;
    case "profile":
      currentScreenComponent = <ProfileScreen onBack={handleBackToHome} />;
      break;
    case "bank-details":
      currentScreenComponent = <BankDetailsScreen onBack={handleBackToHome} />;
      break;
    case "reports":
      currentScreenComponent = <ReportsScreen onBack={handleBackToHome} />;
      break;
    default:
      currentScreenComponent = <WelcomeScreen onGetStarted={handleGetStarted} />;
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        {currentScreenComponent}
      </div>
    </ErrorBoundary>
  );
}