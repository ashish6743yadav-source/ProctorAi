import { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { AlertCircle, Camera, CheckCircle, RefreshCw } from 'lucide-react';
import * as faceapi from 'face-api.js';

const DETECTION_INTERVAL = 2000; // 2 seconds

type WebcamFeedProps = {
  onIncidentDetected: (incidentType: string) => void;
  sessionId: number | null;
};

export default function WebcamFeed({ onIncidentDetected, sessionId }: WebcamFeedProps) {
  const webcamRef = useRef<Webcam>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detectionInProgress, setDetectionInProgress] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  // Incident report mutation
  const reportIncident = useMutation({
    mutationFn: async (incidentData: any) => {
      const res = await apiRequest("POST", "/api/incidents", incidentData);
      return await res.json();
    },
    onSuccess: (data) => {
      // Incident successfully logged
    },
    onError: (error) => {
      console.error("Failed to report incident:", error);
    },
  });

  // Initialize webcam and face detection
  useEffect(() => {
    const setupWebcam = async () => {
      try {
        // Request webcam permission
        await navigator.mediaDevices.getUserMedia({ video: true });
        setHasPermission(true);
        setIsReady(true);
        console.log("Webcam access granted");
      } catch (err) {
        setHasPermission(false);
        setError("Webcam permission denied. Please enable camera access and reload.");
        console.error("Webcam setup error:", err);
      }
    };

    // Load face-api models
    const loadModels = async () => {
      try {
        const modelPath = '/models';
        await faceapi.nets.tinyFaceDetector.loadFromUri(modelPath);
        await faceapi.nets.faceLandmark68Net.loadFromUri(modelPath);
        console.log("Face detection models loaded successfully");
      } catch (err) {
        console.error("Failed to load face detection models:", err);
      }
    };

    // Call both setup functions
    setupWebcam();
    loadModels();

    // Clean up
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Start face detection once webcam is ready
  useEffect(() => {
    if (isReady && webcamRef.current && !intervalRef.current) {
      // Initial face verification
      verifyIdentity();
      
      // Set up regular face detection
      intervalRef.current = setInterval(() => {
        if (!detectionInProgress) {
          detectFace();
        }
      }, DETECTION_INTERVAL);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isReady, webcamRef.current]);

  // Verify identity at the start of the exam
  const verifyIdentity = async () => {
    if (!webcamRef.current) return;
    
    try {
      const webcam = webcamRef.current.video;
      if (!webcam) return;
      
      setDetectionInProgress(true);
      
      // Wait for next video frame
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Run face detection
      const detections = await faceapi.detectAllFaces(
        webcam, 
        new faceapi.TinyFaceDetectorOptions()
      );
      
      if (detections.length === 1) {
        // Single face detected, user verified
        setIsVerified(true);
        toast({
          title: "Identity verified",
          description: "Your face has been successfully verified.",
        });
      } else if (detections.length === 0) {
        // No face detected
        setIsVerified(false);
        toast({
          title: "Identity verification failed",
          description: "No face detected. Please position yourself in front of the camera.",
          variant: "destructive",
        });
      } else {
        // Multiple faces detected
        setIsVerified(false);
        toast({
          title: "Identity verification failed",
          description: "Multiple faces detected. Please ensure only you are visible.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Identity verification error:", err);
      setIsVerified(false);
      toast({
        title: "Identity verification failed",
        description: "An error occurred during verification. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDetectionInProgress(false);
    }
  };

  // Detect face for proctoring
  const detectFace = async () => {
    if (!webcamRef.current || !sessionId) return;
    
    try {
      const webcam = webcamRef.current.video;
      if (!webcam) return;
      
      setDetectionInProgress(true);
      
      // Run face detection
      const detections = await faceapi.detectAllFaces(
        webcam, 
        new faceapi.TinyFaceDetectorOptions()
      );
      
      // Check for possible violations
      if (detections.length === 0) {
        // No face detected - student may have left
        reportIncident.mutate({
          examSessionId: sessionId,
          incidentType: "no_face",
          timestamp: new Date().toISOString(),
        });
        
        onIncidentDetected("no_face");
      } else if (detections.length > 1) {
        // Multiple faces detected - potential cheating
        reportIncident.mutate({
          examSessionId: sessionId,
          incidentType: "multiple_faces",
          timestamp: new Date().toISOString(),
        });
        
        onIncidentDetected("multiple_faces");
      }
      
      // Run face landmark detection to check if looking away
      // This is a simplified version - in production, more sophisticated head pose estimation would be used
      if (detections.length === 1) {
        const landmarks = await faceapi.detectFaceLandmarks(webcam);
        
        if (landmarks) {
          // Simple check for head orientation - this is a placeholder for more sophisticated head pose estimation
          // In production, you would use a more accurate approach
          const leftEye = landmarks.getLeftEye();
          const rightEye = landmarks.getRightEye();
          
          // Simplified check - in reality, you'd want a more sophisticated approach
          if (leftEye.length > 0 && rightEye.length > 0) {
            const leftEyeCenter = leftEye.reduce((acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }), { x: 0, y: 0 });
            leftEyeCenter.x /= leftEye.length;
            leftEyeCenter.y /= leftEye.length;
            
            const rightEyeCenter = rightEye.reduce((acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }), { x: 0, y: 0 });
            rightEyeCenter.x /= rightEye.length;
            rightEyeCenter.y /= rightEye.length;
            
            // Check if eyes are approximately level (simplified check for looking away)
            const eyeYDiff = Math.abs(leftEyeCenter.y - rightEyeCenter.y);
            const eyeXDiff = Math.abs(leftEyeCenter.x - rightEyeCenter.x);
            
            if (eyeYDiff > 20 || eyeXDiff < 20) {
              // This suggests head is tilted or person is looking away
              reportIncident.mutate({
                examSessionId: sessionId,
                incidentType: "looking_away",
                timestamp: new Date().toISOString(),
              });
              
              onIncidentDetected("looking_away");
            }
          }
        }
      }
    } catch (err) {
      console.error("Face detection error:", err);
    } finally {
      setDetectionInProgress(false);
    }
  };

  // Handle retry for webcam permission
  const handleRetry = () => {
    setError(null);
    setHasPermission(null);
    window.location.reload();
  };

  if (error) {
    return (
      <div className="rounded-lg overflow-hidden border aspect-video bg-neutral-100 flex flex-col items-center justify-center text-center p-4">
        <AlertCircle className="h-10 w-10 text-red-500 mb-2" />
        <p className="text-sm mb-3">{error}</p>
        <Button size="sm" onClick={handleRetry}>
          <RefreshCw className="h-4 w-4 mr-1" />
          Retry
        </Button>
      </div>
    );
  }

  if (!hasPermission && hasPermission !== null) {
    return (
      <div className="rounded-lg overflow-hidden border aspect-video bg-neutral-100 flex flex-col items-center justify-center text-center p-4">
        <Camera className="h-10 w-10 text-red-500 mb-2" />
        <p className="text-sm mb-3">Camera access required for proctoring.</p>
        <Button size="sm" onClick={handleRetry}>
          Enable Camera
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-lg overflow-hidden border relative">
      <Webcam
        ref={webcamRef}
        audio={false}
        screenshotFormat="image/jpeg"
        videoConstraints={{
          facingMode: "user",
        }}
        className="w-full aspect-video object-cover"
        onUserMedia={() => setIsReady(true)}
        onUserMediaError={(err) => {
          setError("Webcam error: " + err.message);
          setHasPermission(false);
        }}
      />
      
      {/* Status indicator */}
      <div className="absolute bottom-2 left-2 flex space-x-1">
        <div className="bg-neutral-800 bg-opacity-75 p-1 rounded text-white text-xs">
          <span className="flex items-center">
            <span className="w-2 h-2 rounded-full bg-red-500 mr-1 animate-pulse"></span>
            <span>Live</span>
          </span>
        </div>
      </div>
      
      {/* Verification status */}
      {isVerified && (
        <div className="absolute top-2 right-2 flex space-x-1">
          <div className="bg-green-500 p-1 rounded text-white text-xs flex items-center">
            <CheckCircle className="h-3 w-3 mr-1" />
            <span>Verified</span>
          </div>
        </div>
      )}
    </div>
  );
}
