import { useRef, useState, useEffect } from 'react';
import * as faceapi from 'face-api.js';

type FaceDetectorProps = {
  imageOrVideo: HTMLImageElement | HTMLVideoElement;
  onFacesDetected: (faces: faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }, faceapi.FaceLandmarks68>[]) => void;
  options?: {
    minConfidence?: number;
    interval?: number;
    drawCanvas?: boolean;
  };
};

const defaultOptions = {
  minConfidence: 0.5,
  interval: 1000,
  drawCanvas: false,
};

export default function FaceDetector({ 
  imageOrVideo, 
  onFacesDetected, 
  options = {}
}: FaceDetectorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const mergedOptions = { ...defaultOptions, ...options };
  
  // Initialize face-api models
  useEffect(() => {
    const loadModels = async () => {
      try {
        // Use explicit path to models in the public directory
        const modelPath = '/models';
        
        // Load required models for face detection if not already loaded
        if (!isFaceDetectionModelLoaded()) {
          // Load models sequentially to avoid race conditions
          await faceapi.nets.tinyFaceDetector.loadFromUri(modelPath);
          await faceapi.nets.faceLandmark68Net.loadFromUri(modelPath);
          await faceapi.nets.faceRecognitionNet.loadFromUri(modelPath);
          console.log('Face-api models loaded successfully');
        }
        
        setIsInitialized(true);
      } catch (error) {
        console.error('Error loading face-api models:', error);
      }
    };
    
    loadModels();
  }, []);
  
  // Set up face detection interval
  useEffect(() => {
    if (isInitialized && imageOrVideo && !intervalRef.current) {
      // Initial detection
      detectFaces();
      
      // Set up regular detection
      intervalRef.current = setInterval(detectFaces, mergedOptions.interval);
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isInitialized, imageOrVideo]);
  
  // Check if face detection model is loaded
  const isFaceDetectionModelLoaded = () => {
    return !!faceapi.nets.tinyFaceDetector.params;
  };
  
  // Detect faces in the image/video
  const detectFaces = async () => {
    if (!imageOrVideo || isProcessing) return;
    
    try {
      setIsProcessing(true);
      
      // Run face detection with landmarks
      const detections = await faceapi
        .detectAllFaces(
          imageOrVideo, 
          new faceapi.TinyFaceDetectorOptions({ 
            minConfidence: mergedOptions.minConfidence 
          })
        )
        .withFaceLandmarks();
      
      // Draw results on canvas if needed
      if (mergedOptions.drawCanvas && canvasRef.current) {
        const canvas = canvasRef.current;
        const displaySize = { 
          width: imageOrVideo.width, 
          height: imageOrVideo.height 
        };
        
        faceapi.matchDimensions(canvas, displaySize);
        
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        
        canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
        faceapi.draw.drawDetections(canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
      }
      
      // Call the callback with detected faces
      onFacesDetected(detections);
    } catch (error) {
      console.error('Error detecting faces:', error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  return (
    mergedOptions.drawCanvas ? (
      <canvas 
        ref={canvasRef} 
        className="absolute top-0 left-0" 
        width={imageOrVideo.width} 
        height={imageOrVideo.height}
      />
    ) : null
  );
}
