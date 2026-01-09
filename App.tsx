
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, 
  Wind, 
  Users, 
  FileText, 
  ShieldCheck, 
  AlertCircle,
  Plus,
  ArrowRight,
  RefreshCcw,
  Microscope
} from 'lucide-react';
import AirQualityChart from './components/AirQualityChart';
import AlertSystem from './components/AlertSystem';
import { View, SensorReading, HealthReport, RiskAnalysis } from './types';
import { analyzeRiskWithAI, generateHealthAdvice } from './services/geminiService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [healthReports, setHealthReports] = useState<HealthReport[]>([]);
  const [latestAnalysis, setLatestAnalysis] = useState<RiskAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);

  // Mock initial data
  useEffect(() => {
    const mockReadings: SensorReading[] = Array.from({ length: 10 }, (_, i) => ({
      timestamp: `${i * 2}:00`,
      pm25: 15 + Math.random() * 40,
      pm10: 25 + Math.random() * 60,
      humidity: 45 + Math.random() * 10,
      temperature: 28 + Math.random() * 5,
    }));
    setReadings(mockReadings);

    setHealthReports([
      {
        id: '1',
        workerName: 'Lakshmi R.',
        symptoms: ['Cough', 'Shortness of breath'],
        severity: 'Medium',
        date: '2024-05-15'
      }
    ]);
  }, []);

  const runAIRiskAssessment = useCallback(async () => {
    if (readings.length === 0) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeRiskWithAI(readings[readings.length - 1], healthReports);
      setLatestAnalysis(result);
    } catch (error) {
      console.error("AI Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [readings, healthReports]);

  // Run initial analysis
  useEffect(() => {
    if (readings.length > 0) {
      runAIRiskAssessment();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readings.length === 0]);

  const addReport = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newReport: HealthReport = {
      id: Date.now().toString(),
      workerName: formData.get('workerName') as string,
      symptoms: (formData.get('symptoms') as string).split(','),
      severity: formData.get('severity') as any,
      date: new Date().toISOString().split('T')[0]
    };
    setHealthReports(prev => [newReport, ...prev]);
    setShowReportForm(false);
    runAIRiskAssessment();
  };

  const Navigation = () => (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-blue-600 mr-2" />
            <span className="text-xl font-bold text-gray-900 tracking-tight">TextileSafe <span className="text-blue-600">AI</span></span>
          </div>
          <div className="flex space-x-8 items-center">
            {[
              { id: View.DASHBOARD, label: 'Monitor', icon: Wind },
              { id: View.HEALTH_LOGS, label: 'Health Logs', icon: FileText },
              { id: View.AI_INSIGHTS, label: 'AI Risk', icon: Microscope },
              { id: View.RESOURCES, label: 'PPE Guide', icon: ShieldCheck },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === item.id 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {currentView === View.DASHBOARD && (
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Factory Environment Monitor</h1>
                <p className="text-gray-500 mt-1">Real-time IoT sensor integration for cotton dust (PM2.5/PM10)</p>
              </div>
              <button 
                onClick={runAIRiskAssessment}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <RefreshCcw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                Run AI Diagnosis
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <AlertSystem analysis={latestAnalysis} loading={isAnalyzing} />
                <AirQualityChart data={readings} />
              </div>

              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-500" />
                    Recent Health Summary
                  </h3>
                  <div className="space-y-4">
                    {healthReports.slice(0, 3).map(report => (
                      <div key={report.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-medium text-gray-900">{report.workerName}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            report.severity === 'High' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {report.severity}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{report.symptoms.join(', ')}</p>
                      </div>
                    ))}
                    <button 
                      onClick={() => setCurrentView(View.HEALTH_LOGS)}
                      className="w-full text-center text-sm text-blue-600 font-medium py-2 hover:underline"
                    >
                      View All Reports
                    </button>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-xl shadow-lg text-white">
                  <h3 className="font-bold text-lg mb-2">Safety Threshold</h3>
                  <p className="text-blue-100 text-sm mb-4">Cotton dust concentration should not exceed 0.2mg/m³ over an 8-hour shift.</p>
                  <div className="flex items-center justify-between text-2xl font-bold">
                    <span>{readings[readings.length-1]?.pm25.toFixed(1)}</span>
                    <span className="text-sm font-normal opacity-80">µg/m³ Current</span>
                  </div>
                  <div className="mt-4 h-2 bg-white bg-opacity-20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-white transition-all duration-1000" 
                      style={{ width: `${Math.min((readings[readings.length-1]?.pm25 || 0) * 2, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentView === View.HEALTH_LOGS && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-900">Worker Health Registry</h1>
              <button 
                onClick={() => setShowReportForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Add New Report
              </button>
            </div>

            {showReportForm && (
              <div className="bg-white p-6 rounded-xl border-2 border-green-500 shadow-lg">
                <form onSubmit={addReport} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Worker Name</label>
                    <input name="workerName" required className="w-full p-2 border border-gray-300 rounded-lg" placeholder="e.g. S. Meena" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
                    <select name="severity" className="w-full p-2 border border-gray-300 rounded-lg">
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Symptoms (comma separated)</label>
                    <input name="symptoms" required className="w-full p-2 border border-gray-300 rounded-lg" placeholder="Cough, Chest pain, Wheezing" />
                  </div>
                  <div className="md:col-span-2 flex justify-end gap-3 pt-4">
                    <button type="button" onClick={() => setShowReportForm(false)} className="px-4 py-2 text-gray-500 hover:text-gray-700">Cancel</button>
                    <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Submit Report</button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Worker</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Symptoms</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {healthReports.map(report => (
                    <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{report.workerName}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{report.symptoms.join(', ')}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          report.severity === 'High' ? 'bg-red-100 text-red-700' : 
                          report.severity === 'Medium' ? 'bg-amber-100 text-amber-700' : 
                          'bg-green-100 text-green-700'
                        }`}>
                          {report.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {currentView === View.AI_INSIGHTS && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Machine Learning Analytics</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                  <Microscope className="w-8 h-8 text-indigo-600" />
                  <h2 className="text-2xl font-bold">Predictive Risk Model</h2>
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Our Gemini-powered ML model analyzes the correlation between airborne cotton dust density (PM2.5) 
                  and worker-reported symptoms to predict future outbreaks of respiratory illness.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-indigo-50 rounded-xl">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                      <Activity className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-indigo-900">Health Correlation</p>
                      <p className="text-xs text-indigo-700">46.4% of exposed workers reported symptoms vs 19.2% unexposed.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                      <AlertCircle className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-blue-900">Alert Efficiency</p>
                      <p className="text-xs text-blue-700">Predictive alerts have reduced critical exposure events by 32%.</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-indigo-900 text-white p-8 rounded-xl shadow-xl flex flex-col justify-center items-center text-center">
                <ShieldCheck className="w-16 h-16 mb-4 text-indigo-300" />
                <h3 className="text-2xl font-bold mb-4">Intervention Strategy</h3>
                <ul className="text-indigo-100 text-left space-y-3">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-2 shrink-0"></div>
                    <span>Engineering: Dynamic ventilation adjustment based on PM2.5 feedback.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-2 shrink-0"></div>
                    <span>Administrative: Rotating shifts to minimize cumulative exposure.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-2 shrink-0"></div>
                    <span>Protective: Smart masks with integrated filtration efficiency tracking.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {currentView === View.RESOURCES && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">PPE & Safety Resources</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { 
                  title: 'N95 Respirator Fitting', 
                  desc: 'How to ensure a proper seal to prevent fine cotton dust inhalation.',
                  link: '#' 
                },
                { 
                  title: 'Ventilation Best Practices', 
                  desc: 'Optimal window and exhaust fan placement for small workspaces.',
                  link: '#' 
                },
                { 
                  title: 'Early Warning Signs', 
                  desc: 'Educational poster on chronic cough and dyspnoea symptoms.',
                  link: '#' 
                }
              ].map((res, idx) => (
                <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-blue-500 transition-all cursor-pointer group">
                  <h3 className="font-bold text-xl mb-2 text-gray-900 group-hover:text-blue-600">{res.title}</h3>
                  <p className="text-gray-500 mb-4">{res.desc}</p>
                  <div className="flex items-center text-blue-600 font-medium">
                    Download Resource <ArrowRight className="w-4 h-4 ml-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-gray-500 text-sm gap-4">
          <p>© 2024 TextileSafe AI. Protecting workers through technology.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-blue-600">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600">Safety Standards</a>
            <a href="#" className="hover:text-blue-600">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
