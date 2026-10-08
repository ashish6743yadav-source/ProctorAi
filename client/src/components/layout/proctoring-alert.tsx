import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  AlertTriangle, 
  Phone, 
  Users, 
  EyeOff, 
  UserX,
  X,
  User,
  Calendar,
  Clock
} from 'lucide-react';

type ProctoringAlertProps = {
  title: string;
  incidentType: string;
  studentName: string;
  examName: string;
  timestamp: string;
  onDismiss: () => void;
  onAction: () => void;
};

export default function ProctoringAlert({
  title,
  incidentType,
  studentName,
  examName,
  timestamp,
  onDismiss,
  onAction
}: ProctoringAlertProps) {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    // Animate in
    setIsVisible(true);
    
    // Optionally auto-dismiss after a period
    const timer = setTimeout(() => {
      handleDismiss();
    }, 120000); // 2 minutes
    
    return () => clearTimeout(timer);
  }, []);
  
  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onDismiss, 300); // allow time for animation
  };
  
  const renderIncidentIcon = () => {
    switch (incidentType) {
      case 'phone_detected':
        return <Phone className="text-red-500" />;
      case 'multiple_faces':
        return <Users className="text-amber-500" />;
      case 'looking_away':
        return <EyeOff className="text-amber-500" />;
      case 'no_face':
        return <UserX className="text-red-500" />;
      default:
        return <AlertTriangle className="text-amber-500" />;
    }
  };
  
  const getIncidentTitle = () => {
    switch (incidentType) {
      case 'phone_detected':
        return 'Phone Detected';
      case 'multiple_faces':
        return 'Multiple Faces Detected';
      case 'looking_away':
        return 'Looking Away Repeatedly';
      case 'no_face':
        return 'No Face Detected';
      default:
        return 'Suspicious Activity';
    }
  };
  
  const getIncidentDescription = () => {
    switch (incidentType) {
      case 'phone_detected':
        return 'Our AI has detected a mobile device in the webcam view';
      case 'multiple_faces':
        return 'Our AI has detected multiple people in the webcam view';
      case 'looking_away':
        return 'The student appears to be looking away from the screen repeatedly';
      case 'no_face':
        return 'No face is currently visible in the webcam view';
      default:
        return 'Our AI has detected suspicious activity';
    }
  };
  
  return (
    <div 
      className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleDismiss();
        }
      }}
    >
      <Card className="w-full max-w-md mx-4 overflow-hidden">
        <div className="p-4 border-b border-neutral-200 bg-red-500 text-white">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              <span>{title}</span>
            </h3>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-red-600 h-8 w-8 p-0"
              onClick={handleDismiss}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        <CardContent className="p-6">
          <div className="mb-4">
            <div className="flex items-center mb-4">
              <div className="mr-4 bg-red-100 p-3 rounded-full">
                {renderIncidentIcon()}
              </div>
              <div>
                <h4 className="font-medium">{getIncidentTitle()}</h4>
                <p className="text-sm text-neutral-500">{getIncidentDescription()}</p>
              </div>
            </div>
            
            <div className="border border-neutral-200 rounded-lg overflow-hidden mb-4 bg-neutral-50">
              <div className="aspect-video flex items-center justify-center">
                <div className="flex flex-col items-center justify-center text-neutral-400">
                  <AlertTriangle className="h-12 w-12 mb-2" />
                  <p className="text-sm">Screenshot evidence</p>
                </div>
              </div>
            </div>
            
            <div className="bg-neutral-100 p-3 rounded-lg mb-4">
              <div className="flex items-center mb-2">
                <User className="h-4 w-4 mr-1 text-neutral-500" />
                <span className="text-sm font-medium">Student:</span>
                <span className="text-sm ml-2">{studentName}</span>
              </div>
              <div className="flex items-center mb-2">
                <Calendar className="h-4 w-4 mr-1 text-neutral-500" />
                <span className="text-sm font-medium">Exam:</span>
                <span className="text-sm ml-2">{examName}</span>
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1 text-neutral-500" />
                <span className="text-sm font-medium">Time:</span>
                <span className="text-sm ml-2">{timestamp}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:justify-end space-y-2 sm:space-y-0 sm:space-x-2">
            <Button
              variant="outline"
              onClick={handleDismiss}
            >
              Dismiss
            </Button>
            <Button
              onClick={onAction}
            >
              Take Action
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
