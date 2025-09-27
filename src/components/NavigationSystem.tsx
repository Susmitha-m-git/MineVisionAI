import React, { useState, useEffect, useMemo } from 'react';
import { MapPin, Navigation, Compass, Route, Zap, Target } from 'lucide-react';
import { api } from '../services/api';

interface Position {
  x: number;
  y: number;
  z: number;
}

interface Tunnel {
  id: string;
  name: string;
  status: 'active' | 'mapped' | 'blocked';
  confidence: number;
}

// Static data moved outside component to prevent recreation
const FALLBACK_TUNNELS: Tunnel[] = [
  { id: 'T-001', name: 'Main Shaft A', status: 'active', confidence: 98 },
  { id: 'T-002', name: 'North Tunnel B', status: 'mapped', confidence: 95 },
  { id: 'T-003', name: 'South Extraction', status: 'active', confidence: 92 },
  { id: 'T-004', name: 'Emergency Route', status: 'blocked', confidence: 87 },
  { id: 'T-005', name: 'East Ventilation', status: 'mapped', confidence: 94 },
];

const NavigationSystem: React.FC = () => {
  const [currentPosition, setCurrentPosition] = useState<Position>({ x: 150, y: 200, z: -45 });
  const [mappingProgress, setMappingProgress] = useState(67);
  const [activeVehicles, setActiveVehicles] = useState(5);
  const [tunnels, setTunnels] = useState<Tunnel[]>(FALLBACK_TUNNELS);
  const [animationOffset, setAnimationOffset] = useState(0);

  useEffect(() => {
    // Poll animation/local movement
    const interval = setInterval(() => {
      setCurrentPosition(prev => ({
        x: prev.x + (Math.random() - 0.5) * 2,
        y: prev.y + (Math.random() - 0.5) * 2,
        z: prev.z + (Math.random() - 0.5) * 0.5,
      }));
      setAnimationOffset(prev => prev + 1);
    }, 1000);

    // Fetch backend data
    const fetchData = async () => {
      try {
        const [status, serverTunnels] = await Promise.all([
          api.navigation.getStatus(),
          api.navigation.getTunnels(),
        ]);
        if (status) {
          setMappingProgress(status.mappingProgress);
          setActiveVehicles(status.activeVehicles);
        }
        if (serverTunnels && Array.isArray(serverTunnels) && serverTunnels.length) {
          setTunnels(serverTunnels as Tunnel[]);
        }
      } catch (e) {
        // Keep fallbacks on error
      }
    };
    fetchData();
    const poll = setInterval(fetchData, 5000);

    return () => {
      clearInterval(interval);
      clearInterval(poll);
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400 bg-green-400/20';
      case 'mapped': return 'text-blue-400 bg-blue-400/20';
      case 'blocked': return 'text-red-400 bg-red-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  return (
    <div className="h-full flex flex-col p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Navigation className="w-6 h-6 text-blue-400" />
          <h2 className="text-2xl font-bold text-white">Underground Navigation & SLAM</h2>
        </div>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-green-400" />
            <span className="text-green-400">SLAM Active</span>
          </div>
          <div className="px-3 py-1 bg-blue-600 rounded-lg">
            <span className="text-white font-medium">{activeVehicles} Vehicles Online</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 h-full">
        {/* 3D Tunnel Visualization */}
        <div className="col-span-2 bg-gray-800 rounded-lg border border-gray-700">
          <div className="p-4 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">3D Tunnel Mapping</h3>
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400">Live SLAM</span>
              </div>
            </div>
          </div>
          <div className="p-6 h-96 relative bg-gray-900 rounded-b-lg overflow-hidden">
            {/* 3D Tunnel Mapping Visualization */}
            <div className="absolute inset-0 bg-gradient-to-b from-gray-800 via-gray-900 to-black">
              {/* Main tunnel structure - perspective view */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 300">
                {/* Main tunnel shaft */}
                <path
                  d="M50 150 Q200 100 350 150 Q200 200 50 150 Z"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="2"
                  opacity="0.6"
                />
                
                {/* Side tunnels */}
                <path
                  d="M100 120 L150 80 L200 120"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="1.5"
                  opacity="0.8"
                />
                <path
                  d="M100 180 L150 220 L200 180"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="1.5"
                  opacity="0.8"
                />
                
                {/* Cross tunnels */}
                <path
                  d="M200 100 Q250 150 200 200"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="1.5"
                  opacity="0.7"
                />
                
                {/* Depth levels */}
                <ellipse cx="200" cy="150" rx="80" ry="30" fill="none" stroke="#6366F1" strokeWidth="1" opacity="0.4" />
                <ellipse cx="200" cy="150" rx="60" ry="20" fill="none" stroke="#6366F1" strokeWidth="1" opacity="0.6" />
                <ellipse cx="200" cy="150" rx="40" ry="10" fill="none" stroke="#6366F1" strokeWidth="1" opacity="0.8" />
                
                {/* Support structures */}
                {[...Array(6)].map((_, i) => (
                  <g key={i}>
                    <line
                      x1={80 + i * 40}
                      y1={130}
                      x2={80 + i * 40}
                      y2={170}
                      stroke="#6B7280"
                      strokeWidth="2"
                      opacity="0.5"
                    />
                    <circle
                      cx={80 + i * 40}
                      cy={150}
                      r="3"
                      fill="#EF4444"
                      opacity="0.7"
                    />
                  </g>
                ))}
                
                {/* Vehicle position */}
                <circle
                  cx={200 + Math.sin(animationOffset * 0.1) * 30}
                  cy={150 + Math.cos(animationOffset * 0.1) * 10}
                  r="4"
                  fill="#10B981"
                  className="animate-pulse"
                >
                  <animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite" />
                </circle>
                
                {/* Mapped areas */}
                <path
                  d="M50 150 Q120 130 200 150"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="3"
                  opacity="0.8"
                  strokeDasharray="5,5"
                />
                <path
                  d="M200 150 Q280 130 350 150"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  opacity="0.6"
                  strokeDasharray="10,5"
                />
                
                {/* Sensor points */}
                {[...Array(12)].map((_, i) => {
                  const angle = (i * 30) * Math.PI / 180;
                  const radius = 60 + (i % 3) * 20;
                  return (
                    <circle
                      key={i}
                      cx={200 + Math.cos(angle) * radius}
                      cy={150 + Math.sin(angle) * radius * 0.3}
                      r="2"
                      fill="#FBBF24"
                      opacity="0.8"
                      className="animate-pulse"
                    />
                  );
                })}
              </svg>
              
              {/* 3D Grid overlay */}
              <div className="absolute inset-0 opacity-10">
                {[...Array(15)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute border-gray-400 border-t"
                    style={{
                      top: `${10 + i * 5}%`,
                      left: `${5 + i * 1.5}%`,
                      right: `${5 + i * 1.5}%`,
                      transform: `perspective(500px) rotateX(${i * 2}deg)`,
                    }}
                  />
                ))}
              </div>
            </div>
            
            {/* Enhanced Legend */}
            <div className="absolute bottom-4 left-4 space-y-1 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-gray-300">Vehicle Position</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-0.5 bg-green-400"></div>
                <span className="text-gray-300">Mapped Tunnels</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-0.5 bg-yellow-400" style={{borderStyle: 'dashed'}}></div>
                <span className="text-gray-300">Partial Mapping</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                <span className="text-gray-300">Sensor Points</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                <span className="text-gray-300">Support Beams</span>
              </div>
            </div>
            
            {/* 3D Controls */}
            <div className="absolute top-4 right-4 space-y-2">
              <div className="bg-black/50 rounded-lg p-2 text-xs text-gray-300">
                <div>View: Perspective</div>
                <div>Depth: {currentPosition.z.toFixed(1)}m</div>
                <div>Scale: 1:100</div>
              </div>
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="space-y-6">
          {/* Current Position */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <div className="flex items-center space-x-2 mb-3">
              <MapPin className="w-5 h-5 text-green-400" />
              <h3 className="font-semibold text-white">Current Position</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-300">X:</span>
                <span className="text-white font-mono">{currentPosition.x.toFixed(1)}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Y:</span>
                <span className="text-white font-mono">{currentPosition.y.toFixed(1)}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Depth:</span>
                <span className="text-white font-mono">{currentPosition.z.toFixed(1)}m</span>
              </div>
            </div>
          </div>

          {/* SLAM Progress */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Target className="w-5 h-5 text-blue-400" />
              <h3 className="font-semibold text-white">Mapping Progress</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300">Overall</span>
                <span className="text-white">{mappingProgress.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-green-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${mappingProgress}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Navigation Status */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Compass className="w-5 h-5 text-purple-400" />
              <h3 className="font-semibold text-white">Navigation Status</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">GPS Signal</span>
                <span className="text-red-400">Unavailable</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Visual SLAM</span>
                <span className="text-green-400">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">LiDAR</span>
                <span className="text-green-400">Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">IMU</span>
                <span className="text-green-400">Calibrated</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tunnel Status */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
        <div className="flex items-center space-x-2 mb-4">
          <Route className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-white">Tunnel Network Status</h3>
        </div>
        <div className="grid grid-cols-5 gap-4">
          {tunnels.map((tunnel) => (
            <div key={tunnel.id} className="bg-gray-700 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">{tunnel.id}</span>
                <div className={`px-2 py-1 rounded text-xs ${getStatusColor(tunnel.status)}`}>
                  {tunnel.status}
                </div>
              </div>
              <div className="text-sm font-medium text-white mb-1">{tunnel.name}</div>
              <div className="text-xs text-gray-300">Confidence: {tunnel.confidence}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NavigationSystem;