import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, CheckCircle, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

type ProctorSessionCardProps = {
  studentName: string;
  examName: string;
  status: 'verified' | 'flagged' | 'warning';
  imageUrl?: string;
  onView: () => void;
};

export default function ProctorSessionCard({
  studentName,
  examName,
  status = 'verified',
  imageUrl,
  onView
}: ProctorSessionCardProps) {
  const [imageError, setImageError] = useState(false);
  
  // Determine status indicator
  const getStatusIndicator = () => {
    switch (status) {
      case 'verified':
        return (
          <div className="bg-green-500 p-1 rounded text-white text-xs flex items-center">
            <CheckCircle className="h-3 w-3 mr-1" />
            <span>Verified</span>
          </div>
        );
      case 'flagged':
        return (
          <div className="bg-red-500 p-1 rounded text-white text-xs flex items-center">
            <AlertTriangle className="h-3 w-3 mr-1" />
            <span>Flagged</span>
          </div>
        );
      case 'warning':
        return (
          <div className="bg-amber-500 p-1 rounded text-white text-xs flex items-center">
            <AlertTriangle className="h-3 w-3 mr-1" />
            <span>Warning</span>
          </div>
        );
      default:
        return null;
    }
  };
  
  return (
    <Card className="border rounded-lg overflow-hidden">
      <div className="webcam-placeholder aspect-video bg-neutral-100 relative">
        {!imageError && imageUrl ? (
          <img 
            src={imageUrl} 
            alt={`${studentName}'s webcam feed`} 
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-neutral-100">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="48" 
              height="48" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="1" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="text-neutral-300"
            >
              <path d="M1 5h4v14a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V5zm10 0h4v14a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V5zm10 0h4v14a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V5z"></path>
              <path d="M1 5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1zm10 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1zm10 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1z"></path>
            </svg>
          </div>
        )}
        
        {/* Status indicator */}
        <div className="absolute top-2 right-2 flex space-x-1">
          {getStatusIndicator()}
        </div>
        
        {/* Live indicator */}
        <div className="absolute bottom-2 left-2 flex space-x-1">
          <div className="bg-neutral-800 bg-opacity-75 p-1 rounded text-white text-xs">
            <span className="flex items-center">
              <span className="w-2 h-2 rounded-full bg-red-500 mr-1 animate-pulse"></span>
              <span>Live</span>
            </span>
          </div>
        </div>
      </div>
      
      <CardContent className="p-2">
        <div className="flex justify-between items-center">
          <div>
            <p className="font-medium text-sm">{studentName}</p>
            <p className="text-neutral-500 text-xs">{examName}</p>
          </div>
          <div>
            <Button variant="ghost" size="icon" onClick={onView} className="text-neutral-500 hover:text-primary">
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
