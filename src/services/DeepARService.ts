import { NativeModules, Platform } from 'react-native';

const { DeepAR } = NativeModules;

export interface DeepARMakeupOptions {
  type: 'lipstick' | 'foundation' | 'blush' | 'eyeshadow';
  color?: string;
  intensity?: number;
  finish?: 'matte' | 'gloss' | 'metallic';
}

export interface DeepARFaceData {
  landmarks: {
    leftEye: { x: number; y: number };
    rightEye: { x: number; y: number };
    nose: { x: number; y: number };
    leftMouth: { x: number; y: number };
    rightMouth: { x: number; y: number };
    upperLip: { x: number; y: number };
    lowerLip: { x: number; y: number };
  };
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

class DeepARService {
  private isInitialized: boolean = false;
  private currentMakeup: DeepARMakeupOptions[] = [];

  /**
   * Initialize DeepAR
   */
  async initialize(): Promise<boolean> {
    try {
      // Check if DeepAR is available
      if (!DeepAR) {
        console.log('DeepAR native module not available');
        return false;
      }

      if (Platform.OS === 'ios') {
        // iOS specific initialization
        await DeepAR.initialize();
      } else {
        // Android specific initialization
        await DeepAR.initialize();
      }

      this.isInitialized = true;
      console.log('DeepAR initialized successfully');
      return true;
    } catch (error) {
      console.error('DeepAR initialization failed:', error);
      return false;
    }
  }

  /**
   * Check if DeepAR is initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Apply makeup using DeepAR
   */
  async applyMakeup(
    imageUri: string,
    makeupOptions: DeepARMakeupOptions,
  ): Promise<string | null> {
    try {
      if (!this.isInitialized) {
        throw new Error('DeepAR not initialized');
      }

      console.log('Applying makeup with DeepAR:', makeupOptions);

      // Apply makeup based on type
      let result: string | null = null;

      switch (makeupOptions.type) {
        case 'lipstick':
          result = await this.applyLipstick(imageUri, makeupOptions);
          break;
        case 'foundation':
          result = await this.applyFoundation(imageUri, makeupOptions);
          break;
        case 'blush':
          result = await this.applyBlush(imageUri, makeupOptions);
          break;
        case 'eyeshadow':
          result = await this.applyEyeshadow(imageUri, makeupOptions);
          break;
        default:
          throw new Error(`Unsupported makeup type: ${makeupOptions.type}`);
      }

      if (result) {
        // Track applied makeup
        this.currentMakeup.push(makeupOptions);
        console.log('Makeup applied successfully with DeepAR');
      }

      return result;
    } catch (error) {
      console.error('DeepAR makeup application failed:', error);
      return null;
    }
  }

  /**
   * Apply lipstick using DeepAR
   */
  private async applyLipstick(
    imageUri: string,
    options: DeepARMakeupOptions,
  ): Promise<string | null> {
    try {
      const result = await DeepAR.applyLipstick({
        imageUri,
        color: options.color || '#FF1493',
        intensity: options.intensity || 0.8,
        finish: options.finish || 'matte',
      });
      return result;
    } catch (error) {
      console.error('DeepAR lipstick application failed:', error);
      return null;
    }
  }

  /**
   * Apply foundation using DeepAR
   */
  private async applyFoundation(
    imageUri: string,
    options: DeepARMakeupOptions,
  ): Promise<string | null> {
    try {
      const result = await DeepAR.applyFoundation({
        imageUri,
        color: options.color || '#F5E6D3',
        intensity: options.intensity || 0.6,
        finish: options.finish || 'matte',
      });
      return result;
    } catch (error) {
      console.error('DeepAR foundation application failed:', error);
      return null;
    }
  }

  /**
   * Apply blush using DeepAR
   */
  private async applyBlush(
    imageUri: string,
    options: DeepARMakeupOptions,
  ): Promise<string | null> {
    try {
      const result = await DeepAR.applyBlush({
        imageUri,
        color: options.color || '#FFB3BA',
        intensity: options.intensity || 0.7,
        finish: options.finish || 'matte',
      });
      return result;
    } catch (error) {
      console.error('DeepAR blush application failed:', error);
      return null;
    }
  }

  /**
   * Apply eyeshadow using DeepAR
   */
  private async applyEyeshadow(
    imageUri: string,
    options: DeepARMakeupOptions,
  ): Promise<string | null> {
    try {
      const result = await DeepAR.applyEyeshadow({
        imageUri,
        color: options.color || '#8B4513',
        intensity: options.intensity || 0.8,
        finish: options.finish || 'matte',
      });
      return result;
    } catch (error) {
      console.error('DeepAR eyeshadow application failed:', error);
      return null;
    }
  }

  /**
   * Remove specific makeup type
   */
  async removeMakeup(type: string): Promise<boolean> {
    try {
      if (DeepAR && DeepAR.removeMakeup) {
        await DeepAR.removeMakeup(type);
      }

      // Remove from tracking
      this.currentMakeup = this.currentMakeup.filter(
        makeup => makeup.type !== type,
      );

      console.log(`Makeup type ${type} removed successfully`);
      return true;
    } catch (error) {
      console.error(`Failed to remove makeup type ${type}:`, error);
      return false;
    }
  }

  /**
   * Remove all makeup
   */
  async removeAllMakeup(): Promise<boolean> {
    try {
      if (DeepAR && DeepAR.removeAllMakeup) {
        await DeepAR.removeAllMakeup();
      }
      this.currentMakeup = [];
      console.log('All makeup removed successfully');
      return true;
    } catch (error) {
      console.error('Failed to remove all makeup:', error);
      return false;
    }
  }

  /**
   * Get currently applied makeup
   */
  getCurrentMakeup(): DeepARMakeupOptions[] {
    return [...this.currentMakeup];
  }

  /**
   * Check if specific makeup type is applied
   */
  isMakeupApplied(type: string): boolean {
    return this.currentMakeup.some(makeup => makeup.type === type);
  }

  /**
   * Cleanup DeepAR resources
   */
  async cleanup(): Promise<void> {
    try {
      if (this.isInitialized && DeepAR && DeepAR.cleanup) {
        await DeepAR.cleanup();
        this.isInitialized = false;
        this.currentMakeup = [];
        console.log('DeepAR cleaned up successfully');
      }
    } catch (error) {
      console.error('DeepAR cleanup failed:', error);
    }
  }
}

export default new DeepARService();
