/**
 * @silueta/glasses-sdk
 * Device-agnostic virtual try-on SDK for smart glasses and AR eyewear.
 *
 * Supports: Meta Ray-Ban · Snap Spectacles · Generic AR · Web
 * Exports:  GLB · VRM · USDZ
 *
 * @version 0.1.0
 */

export { SiluetaGlassesSDK } from './SiluetaGlassesSDK'

export type {
  SiluetaGlassesOptions,
  Avatar,
  AvatarMeasurements,
  ClothingItem,
  ClothingSlot,
  OutfitPayload,
  FitResult,
  TryOnResult,
  ExportFormat,
  ExportOptions,
  ExportResult,
  DeviceProfile,
  DeviceCapabilities,
  GlassesEvent,
  GlassesEventType,
} from './types'
