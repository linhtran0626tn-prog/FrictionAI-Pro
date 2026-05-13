/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LabParameters {
  mass: number;       // kg
  inclineAngle: number; // degrees
  pullForce: number;  // N
  distance: number;   // m
  gravity: number;    // m/s^2 (default 9.8 or 9.81)
  theoreticalMu: number; // reference mu for comparison
}

export interface AnalysisResult {
  detectedTime: number; // seconds extracted from video
  acceleration: number; // m/s^2
  frictionForce: number; // N
  frictionCoefficient: number; // mu
  theoreticalFriction: number; // N
  errorPercentage: number;
  frictionType: string;
  maxStaticFriction?: number; // N
  motionData: Array<{ time: number; velocity: number; position: number }>;
  summary: string;
}

export const DEFAULT_PARAMS: LabParameters = {
  mass: 1.0,
  inclineAngle: 0,
  pullForce: 5.0,
  distance: 1.0,
  gravity: 9.8,
  theoreticalMu: 0.3
};
