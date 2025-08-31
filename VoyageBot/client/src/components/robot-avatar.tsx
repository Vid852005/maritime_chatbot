interface RobotAvatarProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function RobotAvatar({ size = "md", className = "" }: RobotAvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10", 
    lg: "w-16 h-16"
  };

  const eyeSizes = {
    sm: "w-1 h-1",
    md: "w-1 h-1",
    lg: "w-2 h-2"
  };

  return (
    <div className={`${sizeClasses[size]} rounded-full bg-primary flex items-center justify-center ${className}`} data-testid="robot-avatar">
      <div className={`${size === "lg" ? "w-12 h-12" : size === "md" ? "w-8 h-8" : "w-6 h-6"} bg-white rounded-full flex items-center justify-center`}>
        <div className={`${size === "lg" ? "w-10 h-10" : size === "md" ? "w-6 h-6" : "w-4 h-4"} bg-blue-500 rounded-full flex items-center justify-center`}>
          <div className={`${size === "lg" ? "w-8 h-8" : size === "md" ? "w-4 h-4" : "w-3 h-3"} bg-white rounded-full flex items-center justify-center relative`}>
            {/* Robot eyes */}
            <div className="flex space-x-1">
              <div className={`${eyeSizes[size]} bg-blue-800 rounded-full`}></div>
              <div className={`${eyeSizes[size]} bg-blue-800 rounded-full`}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
