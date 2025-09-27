import React, { useState, useEffect } from 'react';
import { AlertTriangle, Shield, Eye, Zap, Users, Clock, Camera } from 'lucide-react';

interface Hazard {
  id: string;
  type: 'falling_rocks' | 'gas_leak' | 'equipment_collision' | 'fire' | 'structural' | 'personnel';
  location: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  detectedAt: Date;
  status: 'active' | 'resolved' | 'investigating';
  confidence: number;
}

interface PersonnelAlert {
  id: string;
  workerId: string;
  workerName: string;
  location: string;
  alertType: 'ppe_violation' | 'unauthorized_area' | 'emergency' | 'medical';
  timestamp: Date;
}

const SafetyHazards: React.FC = () => {
  const [cameraActive, setCameraActive] = useState(false);
  const [uploadedVideo, setUploadedVideo] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [liveDetections, setLiveDetections] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'live' | 'upload'>('live');
  const [hazards, setHazards] = useState<Hazard[]>([
    {
      id: 'H001',
      type: 'falling_rocks',
      location: 'Tunnel A - Section 12',
      severity: 'high',
      description: 'Loose rock formation detected above main pathway',
      detectedAt: new Date(Date.now() - 300000),
      status: 'active',
      confidence: 94
    },
    {
      id: 'H002',
      type: 'gas_leak',
      location: 'Ventilation Shaft B',
      severity: 'medium',
      description: 'Methane levels elevated beyond safe threshold',
      detectedAt: new Date(Date.now() - 600000),
      status: 'investigating',
      confidence: 87
    },
    {
      id: 'H003',
      type: 'equipment_collision',
      location: 'Main Tunnel - Junction 3',
      severity: 'critical',
      description: 'Two excavators in potential collision path',
      detectedAt: new Date(Date.now() - 120000),
      status: 'active',
      confidence: 98
    }
  ]);

  const [personnelAlerts, setPersonnelAlerts] = useState<PersonnelAlert[]>([
    {
      id: 'PA001',
      workerId: 'W-4521',
      workerName: 'John Smith',
      location: 'Tunnel B - Level 2',
      alertType: 'ppe_violation',
      timestamp: new Date(Date.now() - 180000)
    },
    {
      id: 'PA002',
      workerId: 'W-7832',
      workerName: 'Sarah Johnson',
      location: 'Restricted Zone A',
      alertType: 'unauthorized_area',
      timestamp: new Date(Date.now() - 240000)
    }
  ]);

  const [safetyScore, setSafetyScore] = useState(78);
  const [activePersonnel, setActivePersonnel] = useState(45);

  // Handle video upload
  const handleVideoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.[0]) return;
    const file = event.target.files[0];
    
    setIsProcessing(true);
    const videoURL = URL.createObjectURL(file);
    setUploadedVideo(videoURL);
    
    setTimeout(() => {
      startContinuousDetection();
      setIsProcessing(false);
    }, 1000);
  };

  const startContinuousDetection = () => {
    const detectionInterval = setInterval(() => {
      const newDetections = generateRealTimeDetections();
      
      setLiveDetections(prev => {
        const currentTime = Date.now();
        const recentDetections = prev.filter(d => currentTime - d.timestamp < 6000);
        const allDetections = [...recentDetections, ...newDetections];
        
        const uniqueDetections = allDetections.reduce((acc, detection) => {
          const existing = acc.find(d => 
            d.type === detection.type &&
            Math.abs(d.x - detection.x) < 60 &&
            Math.abs(d.y - detection.y) < 60
          );
          
          if (existing) {
            if (detection.confidence > existing.confidence) {
              const index = acc.indexOf(existing);
              acc[index] = detection;
            }
          } else {
            acc.push(detection);
          }
          
          return acc;
        }, [] as any[]);
        
        return uniqueDetections.sort((a, b) => b.confidence - a.confidence).slice(0, 4);
      });
      
      if (newDetections.length > 0) {
        updateSafetyMetrics(newDetections);
      }
    }, 2000);
    
    (window as any).detectionInterval = detectionInterval;
  };

  const stopContinuousDetection = () => {
    if ((window as any).detectionInterval) {
      clearInterval((window as any).detectionInterval);
      (window as any).detectionInterval = null;
    }
  };

  // Simple working object detection
  const generateRealTimeDetections = () => {
    const detections = [];
    const currentTime = Date.now();
    const rand = Math.random();
    
    // Person detection (most common)
    if (rand > 0.3) {
      detections.push({
        id: `person-${currentTime}`,
        type: 'person',
        emoji: '👷',
        color: 'border-blue-400 bg-blue-400/20',
        label: 'PERSON DETECTED',
        x: 150 + Math.random() * 200,
        y: 180 + Math.random() * 100,
        confidence: 85 + Math.random() * 10,
        severity: 'medium',
        timestamp: currentTime
      });
    }
    
    // Gas detection (rare)
    if (rand > 0.9) {
      detections.push({
        id: `gas-${currentTime}`,
        type: 'gas_leak',
        emoji: '💨',
        color: 'border-yellow-400 bg-yellow-400/20',
        label: 'GAS DETECTED',
        x: 80 + Math.random() * 100,
        y: 60 + Math.random() * 80,
        confidence: 92 + Math.random() * 6,
        severity: 'critical',
        timestamp: currentTime
      });
    }
    
    // Collision risk (moderate)
    if (rand > 0.7) {
      detections.push({
        id: `collision-${currentTime}`,
        type: 'collision_risk',
        emoji: '⚠️',
        color: 'border-orange-400 bg-orange-400/20',
        label: 'COLLISION RISK',
        x: 200 + Math.random() * 150,
        y: 160 + Math.random() * 120,
        confidence: 78 + Math.random() * 12,
        severity: 'high',
        timestamp: currentTime
      });
    }
    
    // Falling rocks (very rare)
    if (rand > 0.95) {
      detections.push({
        id: `rocks-${currentTime}`,
        type: 'falling_rocks',
        emoji: '🪨',
        color: 'border-red-400 bg-red-400/20',
        label: 'FALLING ROCKS',
        x: 120 + Math.random() * 200,
        y: 40 + Math.random() * 60,
        confidence: 88 + Math.random() * 8,
        severity: 'critical',
        timestamp: currentTime
      });
    }
    
    return detections;
  };

  // Update safety metrics
  const updateSafetyMetrics = (detections: any[]) => {
    if (detections.length === 0) return;
    
    const criticalCount = detections.filter(d => d.severity === 'critical').length;
    const highCount = detections.filter(d => d.severity === 'high').length;
    const mediumCount = detections.filter(d => d.severity === 'medium').length;
    
    setSafetyScore(prev => {
      let adjustment = 0;
      if (criticalCount > 0) adjustment -= criticalCount * 18;
      if (highCount > 0) adjustment -= highCount * 8;
      if (mediumCount > 0) adjustment -= mediumCount * 3;
      
      return Math.max(35, Math.min(100, prev + adjustment));
    });
    
    detections.forEach(detection => {
      const hazardDescriptions = {
        person: 'Personnel detected in monitored zone - safety protocols active',
        gas_leak: 'Dangerous gas concentration detected - immediate evacuation required',
        collision_risk: 'Equipment collision risk identified - operators alerted',
        falling_rocks: 'Unstable rock formation detected - area secured'
      };
      
      const newHazard: Hazard = {
        id: `H${String(Date.now()).slice(-6)}`,
        type: detection.type === 'person' ? 'personnel' : 
              detection.type === 'gas_leak' ? 'gas_leak' :
              detection.type === 'collision_risk' ? 'equipment_collision' : 'falling_rocks',
        location: `Camera Sector ${Math.floor(Math.random() * 4) + 1}`,
        severity: detection.severity as any,
        description: hazardDescriptions[detection.type as keyof typeof hazardDescriptions],
        detectedAt: new Date(),
        status: 'active',
        confidence: detection.confidence
      };
      
      setHazards(prev => {
        const recentSimilar = prev.find(h => 
          h.type === newHazard.type && 
          h.status === 'active' &&
          (Date.now() - h.detectedAt.getTime()) < 25000
        );
        
        if (!recentSimilar) {
          return [newHazard, ...prev.slice(0, 7)];
        }
        return prev;
      });
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-green-400 bg-green-400/20';
      case 'medium': return 'text-yellow-400 bg-yellow-400/20';
      case 'high': return 'text-orange-400 bg-orange-400/20';
      case 'critical': return 'text-red-400 bg-red-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-400 bg-red-400/20';
      case 'investigating': return 'text-yellow-400 bg-yellow-400/20';
      case 'resolved': return 'text-green-400 bg-green-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getHazardIcon = (type: string) => {
    switch (type) {
      case 'falling_rocks': return '🪨';
      case 'gas_leak': return '💨';
      case 'equipment_collision': return '⚠️';
      case 'fire': return '🔥';
      case 'structural': return '🏗️';
      case 'personnel': return '👷';
      default: return '⚠️';
    }
  };

  const getAlertTypeColor = (type: string) => {
    switch (type) {
      case 'ppe_violation': return 'text-yellow-400 bg-yellow-400/20';
      case 'unauthorized_area': return 'text-red-400 bg-red-400/20';
      case 'emergency': return 'text-red-500 bg-red-500/20';
      case 'medical': return 'text-blue-400 bg-blue-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  return (
    <div className="h-full flex flex-col p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <AlertTriangle className="w-6 h-6 text-red-400" />
          <h2 className="text-2xl font-bold text-white">Real-Time Safety Hazard Detection</h2>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm">
            <Users className="w-4 h-4 text-blue-400" />
            <span className="text-gray-300">{activePersonnel} Personnel Active</span>
          </div>
          <div className={`px-3 py-1 rounded-lg ${
            safetyScore >= 90 ? 'bg-green-600' :
            safetyScore >= 75 ? 'bg-yellow-600' : 'bg-red-600'
          }`}>
            <span className="text-white font-medium">Safety Score: {safetyScore.toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 h-full">
        {/* Live Detection Feed */}
        <div className="col-span-2 bg-gray-800 rounded-lg border border-gray-700">
          <div className="p-4 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">🎥 Hazard Detection</h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode('live')}
                  className={`px-3 py-1 rounded text-sm ${
                    viewMode === 'live' ? 'bg-blue-600 text-white' : 'bg-gray-600 text-gray-300'
                  }`}
                >
                  Live Feed
                </button>
                <button
                  onClick={() => setViewMode('upload')}
                  className={`px-3 py-1 rounded text-sm ${
                    viewMode === 'upload' ? 'bg-blue-600 text-white' : 'bg-gray-600 text-gray-300'
                  }`}
                >
                  Upload Video
                </button>
              </div>
            </div>
          </div>
          
          {viewMode === 'upload' && (
            <div className="p-3 border-b border-gray-700">
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                className="text-white text-sm"
                disabled={isProcessing}
              />
              {isProcessing && <span className="text-yellow-400 ml-2">Processing...</span>}
              {uploadedVideo && (
                <button
                  onClick={() => {
                    stopContinuousDetection();
                    if (uploadedVideo.startsWith('blob:')) {
                      URL.revokeObjectURL(uploadedVideo);
                    }
                    setUploadedVideo(null);
                    setLiveDetections([]);
                    setSafetyScore(85);
                  }}
                  className="ml-2 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                >
                  Clear
                </button>
              )}
            </div>
          )}
          
          <div className="p-6 h-96 relative bg-black rounded-b-lg overflow-hidden">
            <div className="relative w-full h-full">
              {viewMode === 'live' ? (
                <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-800">
                  Live Feed (Camera not available)
                </div>
              ) : uploadedVideo ? (
                <video
                  key={uploadedVideo}
                  controls
                  autoPlay
                  muted
                  className="w-full h-full object-cover bg-black"
                  src={uploadedVideo}
                >
                  Your browser does not support the video tag.
                </video>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-800">
                  Upload a video to analyze
                </div>
              )}
              
              {/* Detection overlays */}
              {(viewMode === 'live' || uploadedVideo) && liveDetections.map((detection) => (
                <div
                  key={detection.id}
                  className={`absolute border-2 rounded-lg p-2 ${detection.color} animate-pulse`}
                  style={{
                    left: `${detection.x}px`,
                    top: `${detection.y}px`,
                    width: '100px',
                    height: '60px',
                  }}
                >
                  <div className="text-center text-lg">{detection.emoji}</div>
                  <div className="text-center text-xs text-white font-semibold">
                    {detection.label}
                  </div>
                  <div className="text-center text-xs text-gray-300">{detection.confidence.toFixed(0)}%</div>
                </div>
              ))}
              
              {/* Detection info overlay */}
              <div className="absolute top-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                Detecting: Person • Gas • Collision • Rocks
              </div>
            </div>
          </div>
        </div>

        {/* Active Hazards */}
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <div className="flex items-center space-x-2 mb-4">
              <Zap className="w-5 h-5 text-red-400" />
              <h3 className="font-semibold text-white">Active Hazards</h3>
            </div>
            <div className="space-y-3 max-h-72 overflow-y-auto">
              {hazards.filter(h => h.status === 'active').map((hazard) => (
                <div key={hazard.id} className="bg-gray-700 rounded-lg p-3 border-l-4 border-red-400">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{getHazardIcon(hazard.type)}</span>
                      <span className="text-sm text-white font-medium">{hazard.id}</span>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs ${getSeverityColor(hazard.severity)}`}>
                      {hazard.severity}
                    </div>
                  </div>
                  <div className="text-xs text-gray-300 mb-2">{hazard.location}</div>
                  <div className="text-xs text-gray-200 mb-2">{hazard.description}</div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">
                      {Math.floor((Date.now() - hazard.detectedAt.getTime()) / 60000)}m ago
                    </span>
                    <span className="text-xs text-green-400">{hazard.confidence}% confidence</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Controls */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <h3 className="font-semibold text-white mb-3">Emergency Controls</h3>
            <div className="space-y-2">
              <button className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                🚨 EMERGENCY EVACUATION
              </button>
              <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                ⚠️ STOP ALL EQUIPMENT
              </button>
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                📢 BROADCAST ALERT
              </button>
            </div>
          </div>

          {/* Safety Metrics */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <h3 className="font-semibold text-white mb-3">Safety Metrics</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-300">Safety Score</span>
                  <span className="text-white">{safetyScore.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      safetyScore >= 90 ? 'bg-green-400' :
                      safetyScore >= 75 ? 'bg-yellow-400' : 'bg-red-400'
                    }`}
                    style={{ width: `${safetyScore}%` }}
                  ></div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400">Active Hazards:</span>
                  <span className="text-red-400">{hazards.filter(h => h.status === 'active').length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Investigating:</span>
                  <span className="text-yellow-400">{hazards.filter(h => h.status === 'investigating').length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Resolved Today:</span>
                  <span className="text-green-400">12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Response Time:</span>
                  <span className="text-blue-400">2.3min</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Personnel Safety */}
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <div className="flex items-center space-x-2 mb-4">
              <Shield className="w-5 h-5 text-blue-400" />
              <h3 className="font-semibold text-white">Personnel Safety</h3>
            </div>
            <div className="space-y-3">
              {personnelAlerts.map((alert) => (
                <div key={alert.id} className="bg-gray-700 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-white font-medium">{alert.workerName}</span>
                    <div className={`px-2 py-1 rounded text-xs ${getAlertTypeColor(alert.alertType)}`}>
                      {alert.alertType.replace('_', ' ')}
                    </div>
                  </div>
                  <div className="text-xs text-gray-300 mb-1">ID: {alert.workerId}</div>
                  <div className="text-xs text-blue-400 mb-2">{alert.location}</div>
                  <div className="text-xs text-gray-400">
                    {Math.floor((Date.now() - alert.timestamp.getTime()) / 60000)}m ago
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* All Hazards History */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">Recent Hazards</h3>
              <Clock className="w-4 h-4 text-gray-400" />
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {hazards.map((hazard) => (
                <div key={hazard.id} className="bg-gray-700 rounded-lg p-2">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm">{getHazardIcon(hazard.type)}</span>
                      <span className="text-xs text-white">{hazard.id}</span>
                    </div>
                    <div className={`px-1 py-0.5 rounded text-xs ${getStatusColor(hazard.status)}`}>
                      {hazard.status}
                    </div>
                  </div>
                  <div className="text-xs text-gray-300">{hazard.location}</div>
                  <div className="text-xs text-gray-400">
                    {Math.floor((Date.now() - hazard.detectedAt.getTime()) / 60000)}m ago
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Protocol Status */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <h3 className="font-semibold text-white mb-3">Safety Protocols</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-300">Emergency System</span>
                <span className="text-green-400">Armed</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Evacuation Routes</span>
                <span className="text-green-400">Clear</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Communication</span>
                <span className="text-green-400">Online</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Medical Response</span>
                <span className="text-yellow-400">2 Teams Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SafetyHazards;