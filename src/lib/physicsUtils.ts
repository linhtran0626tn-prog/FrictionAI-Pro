/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LabParameters, AnalysisResult } from '../types';

/**
 * Calculates physics results based on parameters and travel time.
 * s = 1/2 * a * t^2 => a = 2s / t^2
 */
export function calculateFriction(params: LabParameters, time: number, frictionType: string = "ma sát trượt"): AnalysisResult {
  const { mass, inclineAngle, pullForce, distance, gravity, theoreticalMu } = params;
  
  // Acceleration from kinematics (assuming start from rest)
  const acceleration = time > 0 ? (2 * distance) / (time * time) : 0;
  
  // Angle in radians
  const thetaRad = (inclineAngle * Math.PI) / 180;
  
  // Sum of forces along the plane: F_pull - F_friction - m*g*sin(theta) = m*a
  // => F_friction = F_pull - m*g*sin(theta) - m*a
  const rawFriction = pullForce - (mass * gravity * Math.sin(thetaRad)) - (mass * acceleration);
  const frictionForce = Math.max(0, rawFriction);
  
  // Normal force N = m * g * cos(theta)
  const normalForce = mass * gravity * Math.cos(thetaRad);
  
  // Coefficient of friction mu = F_friction / N
  const frictionCoefficient = normalForce !== 0 ? Math.max(0, frictionForce / normalForce) : 0;

  // Theoretical friction
  const theoreticalFriction = theoreticalMu * normalForce;
  
  // Error analysis
  const errorPercentage = theoreticalFriction !== 0 
    ? Math.abs((frictionForce - theoreticalFriction) / theoreticalFriction) * 100 
    : 0;
  
  // Generating motion data points for charts
  const motionData = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = (time / steps) * i;
    const v = acceleration * t;
    const p = 0.5 * acceleration * t * t;
    motionData.push({
      time: parseFloat(t.toFixed(3)),
      velocity: parseFloat(v.toFixed(3)),
      position: parseFloat(p.toFixed(3)),
    });
  }

  // Invariant part for the summary
  const appliedForce = Math.abs(pullForce + (mass * gravity * Math.sin(thetaRad)));
  const maxStaticEstimation = parseFloat((appliedForce * 1.05).toFixed(2)); // Rough estimation: fs_max is usually slightly higher than fk

  return {
    detectedTime: time,
    acceleration: parseFloat(acceleration.toFixed(3)),
    frictionForce: parseFloat(frictionForce.toFixed(3)),
    frictionCoefficient: parseFloat(frictionCoefficient.toFixed(3)),
    theoreticalFriction: parseFloat(theoreticalFriction.toFixed(3)),
    errorPercentage: parseFloat(errorPercentage.toFixed(2)),
    frictionType,
    maxStaticFriction: maxStaticEstimation,
    motionData,
    summary: `### Phân tích kết quả thực nghiệm
- **Loại ma sát chủ đạo:** ${frictionType.toUpperCase()}
- **Quãng đường:** ${distance} m
- **Thời gian chuyển động trượt:** ${time} s
- **Gia tốc (a):** ${acceleration.toFixed(2)} m/s²
- **Lực ma sát đo được (Ff):** ${frictionForce.toFixed(2)} N
- **Lực ma sát lý thuyết:** ${theoreticalFriction.toFixed(2)} N ($\mu_{ref} = ${theoreticalMu}$)
- **Lực ma sát nghỉ cực đại (ước tính):** ~${maxStaticEstimation} N
- **Sai số:** ${errorPercentage.toFixed(2)}%

**Ghi chú vật lý:** 
${acceleration > 0 ? "Kết quả cho thấy hệ thống đã vượt qua ngưỡng ma sát nghỉ cực đại để chuyển sang trạng thái ma sát trượt." : "Vật vẫn đang ở trạng thái ma sát nghỉ hoặc chuyển động không đáng kể."} 
Khi lực kéo hoặc góc nghiêng thay đổi, điểm chuyển giao giữa ma sát nghỉ và ma sát trượt là yếu tố quan trọng nhất gây ra biến thiên lực vận hành. 
- **Lực ma sát nghỉ:** Trong giai đoạn đứng yên, lực ma sát nghỉ tự điều chỉnh bằng với thành phần lực tác động vào vật ($F_{msn} = F_{applied}$). Khi $F_{applied}$ vượt quá giá trị cực đại ($f_{s,max}$), vật bắt đầu trượt. 
- Ở đây, với gia tốc ${acceleration.toFixed(2)} m/s², vật đã hoàn toàn thoát khỏi ma sát nghỉ.`
  };
}
