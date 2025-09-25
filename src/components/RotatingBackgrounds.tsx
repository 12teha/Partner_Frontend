import { motion } from "motion/react";
import { useState, useEffect } from "react";

interface RotatingBackgroundsProps {
  className?: string;
}

export function RotatingBackgrounds({ className = "" }: RotatingBackgroundsProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const backgroundImages = [
    "https://images.unsplash.com/photo-1718220216044-006f43e3a9b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMG9mZmljZSUyMG1vZGVybiUyMHdvcmtzcGFjZXxlbnwxfHx8fDE3NTgwMDU5NzV8MA&ixlib=rb-4.1.0&q=80&w=1080",
    "https://images.unsplash.com/photo-1531497684310-0f15276c39ab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2JpbGUlMjBhcHAlMjB0ZWNobm9sb2d5JTIwc3RhcnR1cHxlbnwxfHx8fDE3NTgwODczOTJ8MA&ixlib=rb-4.1.0&q=80&w=1080",
    "https://images.unsplash.com/photo-1678517098446-988b07ed68f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWFsbCUyMGJ1c2luZXNzJTIwbG9jYWwlMjBlbnRyZXByZW5ldXJ8ZW58MXx8fHwxNzU4MDg3Mzk2fDA&ixlib=rb-4.1.0&q=80&w=1080",
    "https://images.unsplash.com/photo-1594392174535-eb4b1043dad3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHxyZXN0YXVyYW50JTIwZm9vZCUyMHNlcnZpY2UlMjBidXNpbmVzc3xlbnwxfHx8fDE3NTgwODc0MDB8MA&ixlib=rb-4.1.0&q=80&w=1080"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % 4); // Use static length instead of dynamic
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {backgroundImages.map((image, index) => (
        <motion.div
          key={image}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{
            opacity: index === currentImageIndex ? 0.3 : 0,
            scale: index === currentImageIndex ? 1 : 1.1,
            rotate: index === currentImageIndex ? [0, 2, -2, 0] : 0
          }}
          transition={{
            opacity: { duration: 1 },
            scale: { duration: 6, ease: "easeInOut" },
            rotate: { duration: 8, repeat: Infinity, ease: "easeInOut" }
          }}
          style={{
            backgroundImage: `url(${image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat"
          }}
        />
      ))}
      
      {/* Orange overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 via-primary/10 to-red-500/20" />
    </div>
  );
}