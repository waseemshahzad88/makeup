declare module 'react-native-face-api' {
  interface FaceRectangle {
    left: number;
    top: number;
    width: number;
    height: number;
  }

  interface FaceLandmarks {
    leftEye: { x: number; y: number };
    rightEye: { x: number; y: number };
    nose: { x: number; y: number };
    leftMouth: { x: number; y: number };
    rightMouth: { x: number; y: number };
    upperLip: { x: number; y: number };
    lowerLip: { x: number; y: number };
  }

  interface DetectedFace {
    faceRectangle: FaceRectangle;
    faceLandmarks: FaceLandmarks;
  }

  interface FaceApi {
    init(): Promise<void>;
    detect(imageUri: string): Promise<DetectedFace[]>;
  }

  const FaceApi: FaceApi;
  export default FaceApi;
}
