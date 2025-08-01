
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { CameraFeed } from './components/CameraFeed';
import { AnalysisPanel } from './components/AnalysisPanel';
import { FederatedLearningViz } from './components/FederatedLearningViz';
import { analyzeFrame } from './services/geminiService';
import type { DetectionResult } from './types';
import { AnalysisStatus } from './types';

export default function App() {
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>(AnalysisStatus.Idle);
  const [detections, setDetections] = useState<DetectionResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async (base64ImageData: string) => {
    if (!base64ImageData) {
      setError("No image data available to analyze.");
      setAnalysisStatus(AnalysisStatus.Error);
      return;
    }

    setAnalysisStatus(AnalysisStatus.Analyzing);
    setError(null);
    setDetections([]); // Clear previous detections

    try {
      const results = await analyzeFrame(base64ImageData);
      setDetections(results);
      setAnalysisStatus(AnalysisStatus.Success);
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred during analysis.";
      setError(errorMessage.replace('Unexpected token', 'Model returned invalid data'));
      setAnalysisStatus(AnalysisStatus.Error);
    }
  }, []);
  
  return (
    <div className="min-h-screen bg-[#0a0e1a] text-gray-200 font-sans">
      <Header />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <CameraFeed 
              detections={detections}
              onAnalyze={handleAnalyze} 
              analysisStatus={analysisStatus}
            />
          </div>
          <div className="lg:col-span-2 space-y-6">
            <AnalysisPanel 
                status={analysisStatus} 
                results={detections} 
                error={error} 
            />
            <FederatedLearningViz />
          </div>
        </div>
      </main>
    </div>
  );
}
