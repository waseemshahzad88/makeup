export interface MakeupOptions {
  type: 'lipstick' | 'foundation' | 'blush' | 'eyeshadow';
  color?: string;
  intensity?: number;
  finish?: 'matte' | 'gloss' | 'metallic';
}

export interface FaceData {
  landmarks: {
    leftEye: { x: number; y: number; confidence: number };
    rightEye: { x: number; y: number; confidence: number };
    nose: { x: number; y: number; confidence: number };
    leftMouth: { x: number; y: number; confidence: number };
    rightMouth: { x: number; y: number; confidence: number };
    upperLip: { x: number; y: number; confidence: number };
    lowerLip: { x: number; y: number; confidence: number };
  };
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

class MakeupService {
  private currentMakeup: MakeupOptions[] = [];

  /**
   * Check if makeup service is ready
   */
  isReady(): boolean {
    return true; // Always ready since it's a local service
  }

  /**
   * Apply makeup with enhanced positioning and styling
   */
  applyMakeup(
    faceData: FaceData,
    makeupOptions: MakeupOptions,
  ): { success: boolean; message: string } {
    try {
      console.log('Applying makeup:', makeupOptions);

      // Validate face data
      if (!this.validateFaceData(faceData)) {
        return { success: false, message: 'Invalid face data' };
      }

      // Apply makeup based on type with enhanced positioning
      let result: { success: boolean; message: string };

      switch (makeupOptions.type) {
        case 'lipstick':
          result = this.applyLipstick(faceData, makeupOptions);
          break;
        case 'foundation':
          result = this.applyFoundation(faceData, makeupOptions);
          break;
        case 'blush':
          result = this.applyBlush(faceData, makeupOptions);
          break;
        case 'eyeshadow':
          result = this.applyEyeshadow(faceData, makeupOptions);
          break;
        default:
          return { success: false, message: `Unsupported makeup type: ${makeupOptions.type}` };
      }

      if (result.success) {
        // Track applied makeup
        this.currentMakeup.push(makeupOptions);
        console.log('Makeup applied successfully');
      }

      return result;
    } catch (error) {
      console.error('Makeup application failed:', error);
      return { success: false, message: 'Makeup application failed' };
    }
  }

  /**
   * Apply lipstick with enhanced positioning
   */
  private applyLipstick(
    faceData: FaceData,
    options: MakeupOptions,
  ): { success: boolean; message: string } {
    try {
      const { landmarks } = faceData;
      
      // Calculate lip area with enhanced positioning
      const lipWidth = Math.abs(landmarks.rightMouth.x - landmarks.leftMouth.x);
      const lipHeight = Math.abs(landmarks.upperLip.y - landmarks.lowerLip.y);
      
      // Enhanced lip shape calculation
      const lipArea = {
        width: lipWidth * 1.2, // Slightly wider than actual lips
        height: lipHeight * 1.3, // Slightly taller for better coverage
        centerX: (landmarks.leftMouth.x + landmarks.rightMouth.x) / 2,
        centerY: (landmarks.upperLip.y + landmarks.lowerLip.y) / 2,
      };

      console.log('Lipstick positioning calculated:', lipArea);
      
      return {
        success: true,
        message: `Lipstick applied with ${options.color || '#FF1493'} color`,
      };
    } catch (error) {
      console.error('Lipstick application failed:', error);
      return { success: false, message: 'Lipstick application failed' };
    }
  }

  /**
   * Apply foundation with enhanced coverage
   */
  private applyFoundation(
    faceData: FaceData,
    options: MakeupOptions,
  ): { success: boolean; message: string } {
    try {
      const { bounds } = faceData;
      
      // Calculate foundation coverage area
      const foundationArea = {
        width: bounds.width * 0.9, // Cover most of the face
        height: bounds.height * 0.8, // Leave some space for natural look
        centerX: bounds.x + bounds.width / 2,
        centerY: bounds.y + bounds.height / 2,
      };

      console.log('Foundation coverage calculated:', foundationArea);
      
      return {
        success: true,
        message: `Foundation applied with ${options.color || '#F5E6D3'} color`,
      };
    } catch (error) {
      console.error('Foundation application failed:', error);
      return { success: false, message: 'Foundation application failed' };
    }
  }

  /**
   * Apply blush with enhanced positioning
   */
  private applyBlush(
    faceData: FaceData,
    options: MakeupOptions,
  ): { success: boolean; message: string } {
    try {
      const { landmarks } = faceData;
      
      // Calculate blush positions on cheeks
      const leftBlush = {
        x: landmarks.leftEye.x - 30,
        y: landmarks.leftEye.y + 20,
        radius: 25,
      };
      
      const rightBlush = {
        x: landmarks.rightEye.x - 10,
        y: landmarks.rightEye.y + 20,
        radius: 25,
      };

      console.log('Blush positioning calculated:', { leftBlush, rightBlush });
      
      return {
        success: true,
        message: `Blush applied with ${options.color || '#FFB3BA'} color`,
      };
    } catch (error) {
      console.error('Blush application failed:', error);
      return { success: false, message: 'Blush application failed' };
    }
  }

  /**
   * Apply eyeshadow with enhanced positioning
   */
  private applyEyeshadow(
    faceData: FaceData,
    options: MakeupOptions,
  ): { success: boolean; message: string } {
    try {
      const { landmarks } = faceData;
      
      // Calculate eyeshadow areas
      const leftEyeshadow = {
        x: landmarks.leftEye.x - 20,
        y: landmarks.leftEye.y - 15,
        width: 40,
        height: 30,
      };
      
      const rightEyeshadow = {
        x: landmarks.rightEye.x - 20,
        y: landmarks.rightEye.y - 15,
        width: 40,
        height: 30,
      };

      console.log('Eyeshadow positioning calculated:', { leftEyeshadow, rightEyeshadow });
      
      return {
        success: true,
        message: `Eyeshadow applied with ${options.color || '#8B4513'} color`,
      };
    } catch (error) {
      console.error('Eyeshadow application failed:', error);
      return { success: false, message: 'Eyeshadow application failed' };
    }
  }

  /**
   * Remove specific makeup type
   */
  removeMakeup(type: string): { success: boolean; message: string } {
    try {
      // Remove from tracking
      this.currentMakeup = this.currentMakeup.filter(
        makeup => makeup.type !== type,
      );
      
      console.log(`Makeup type ${type} removed successfully`);
      return { success: true, message: `${type} removed successfully` };
    } catch (error) {
      console.error(`Failed to remove makeup type ${type}:`, error);
      return { success: false, message: `Failed to remove ${type}` };
    }
  }

  /**
   * Remove all makeup
   */
  removeAllMakeup(): { success: boolean; message: string } {
    try {
      this.currentMakeup = [];
      console.log('All makeup removed successfully');
      return { success: true, message: 'All makeup removed successfully' };
    } catch (error) {
      console.error('Failed to remove all makeup:', error);
      return { success: false, message: 'Failed to remove all makeup' };
    }
  }

  /**
   * Get currently applied makeup
   */
  getCurrentMakeup(): MakeupOptions[] {
    return [...this.currentMakeup];
  }

  /**
   * Check if specific makeup type is applied
   */
  isMakeupApplied(type: string): boolean {
    return this.currentMakeup.some(makeup => makeup.type === type);
  }

  /**
   * Validate face data
   */
  private validateFaceData(faceData: FaceData): boolean {
    if (!faceData || !faceData.landmarks || !faceData.bounds) {
      return false;
    }

    const { landmarks, bounds } = faceData;
    
    // Check if all required landmarks exist
    const requiredLandmarks = [
      'leftEye', 'rightEye', 'nose', 'leftMouth', 'rightMouth', 'upperLip', 'lowerLip'
    ];
    
    for (const landmark of requiredLandmarks) {
      if (!landmarks[landmark] || typeof landmarks[landmark].x !== 'number' || typeof landmarks[landmark].y !== 'number') {
        return false;
      }
    }

    // Check bounds
    if (bounds.width <= 0 || bounds.height <= 0) {
      return false;
    }

    return true;
  }

  /**
   * Get enhanced makeup positioning data
   */
  getMakeupPositioning(faceData: FaceData, type: string): any {
    if (!this.validateFaceData(faceData)) {
      return null;
    }

    switch (type) {
      case 'lipstick':
        return this.calculateLipstickPositioning(faceData);
      case 'foundation':
        return this.calculateFoundationPositioning(faceData);
      case 'blush':
        return this.calculateBlushPositioning(faceData);
      case 'eyeshadow':
        return this.calculateEyeshadowPositioning(faceData);
      default:
        return null;
    }
  }

  private calculateLipstickPositioning(faceData: FaceData) {
    const { landmarks } = faceData;
    const lipWidth = Math.abs(landmarks.rightMouth.x - landmarks.leftMouth.x);
    const lipHeight = Math.abs(landmarks.upperLip.y - landmarks.lowerLip.y);
    
    return {
      upperLip: {
        left: landmarks.leftMouth.x - 20,
        top: landmarks.upperLip.y - 10,
        width: lipWidth + 40,
        height: lipHeight * 0.6,
      },
      lowerLip: {
        left: landmarks.leftMouth.x - 20,
        top: landmarks.lowerLip.y - 5,
        width: lipWidth + 40,
        height: lipHeight * 0.7,
      },
    };
  }

  private calculateFoundationPositioning(faceData: FaceData) {
    const { bounds } = faceData;
    return {
      base: {
        left: bounds.x + bounds.width * 0.05,
        top: bounds.y + bounds.height * 0.1,
        width: bounds.width * 0.9,
        height: bounds.height * 0.8,
      },
    };
  }

  private calculateBlushPositioning(faceData: FaceData) {
    const { landmarks } = faceData;
    return {
      left: {
        left: landmarks.leftEye.x - 30,
        top: landmarks.leftEye.y + 20,
        width: 50,
        height: 50,
      },
      right: {
        left: landmarks.rightEye.x - 10,
        top: landmarks.rightEye.y + 20,
        width: 50,
        height: 50,
      },
    };
  }

  private calculateEyeshadowPositioning(faceData: FaceData) {
    const { landmarks } = faceData;
    return {
      left: {
        left: landmarks.leftEye.x - 20,
        top: landmarks.leftEye.y - 15,
        width: 40,
        height: 30,
      },
      right: {
        left: landmarks.rightEye.x - 20,
        top: landmarks.rightEye.y - 15,
        width: 40,
        height: 30,
      },
    };
  }
}

export default new MakeupService();
