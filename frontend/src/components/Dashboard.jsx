import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Globe, Activity } from 'lucide-react';
import { analyticsAPI } from '../services/api';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [morbidityData, setMorbidityData] = useState(null);
  const [mappingQuality, setMappingQuality] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [dashboard, morbidity, quality] = await Promise.all([
          analyticsAPI.getDashboard(),
          analyticsAPI.getMorbidityData(),
          analyticsAPI.getMappingQuality()
        ]);

        setDashboardData(dashboard);
        setMorbidityData(morbidity);
        setMappingQuality(quality);
      } catch (error) {
        // Error handling without console log
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Analytics Dashboard</h2>
        <p className="text-gray-600">Real-time insights into NAMASTE-ICD integration usage</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Searches</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData?.summary?.totalSearches || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Globe className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Translations</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData?.summary?.totalTranslations || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Encounters</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData?.summary?.totalEncounters || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Activity className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">System Uptime</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData?.summary?.systemUptime || '99.9%'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Terms */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular NAMASTE Terms</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboardData?.popularTerms || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="term" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="searches" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Geographic Distribution */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Geographic Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dashboardData?.geographicDistribution || []}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name} ${percentage}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="encounters"
              >
                {(dashboardData?.geographicDistribution || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Usage Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dashboardData?.monthlyTrends || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="searches" stroke="#3B82F6" />
              <Line type="monotone" dataKey="translations" stroke="#10B981" />
              <Line type="monotone" dataKey="encounters" stroke="#F59E0B" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Mapping Quality */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Mapping Quality Metrics</h3>
          {mappingQuality && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Average Confidence</span>
                <span className="text-lg font-bold text-green-600">{mappingQuality.averageConfidence}%</span>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">High Confidence (&gt;90%)</span>
                  <span className="text-sm font-medium">{mappingQuality.highConfidenceMappings}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Medium Confidence (70-90%)</span>
                  <span className="text-sm font-medium">{mappingQuality.mediumConfidenceMappings}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Low Confidence (&lt;70%)</span>
                  <span className="text-sm font-medium">{mappingQuality.lowConfidenceMappings}</span>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Quality Metrics</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-gray-600">Semantic Accuracy</span>
                    <div className="text-sm font-bold text-blue-600">{mappingQuality.qualityMetrics.semanticAccuracy}%</div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">Clinical Relevance</span>
                    <div className="text-sm font-bold text-green-600">{mappingQuality.qualityMetrics.clinicalRelevance}%</div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">Interoperability</span>
                    <div className="text-sm font-bold text-purple-600">{mappingQuality.qualityMetrics.interoperability}%</div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">Completeness</span>
                    <div className="text-sm font-bold text-yellow-600">{mappingQuality.qualityMetrics.completeness}%</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Morbidity Insights */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Ayush Conditions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {morbidityData?.topConditions?.map((condition, index) => (
            <div key={condition.code} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <code className="text-xs bg-gray-200 px-2 py-1 rounded">{condition.code}</code>
                <span className={`text-sm font-medium ${
                  condition.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'
                }`}>
                  {condition.trend}
                </span>
              </div>
              <h4 className="font-medium text-gray-900">{condition.condition}</h4>
              <p className="text-sm text-gray-600">{condition.cases} cases</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;