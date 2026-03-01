import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Loader2, RefreshCw, Save, Download, Copy, CheckCircle2, AlertCircle } from 'lucide-react';
import { TestCase } from './types';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

export default function App() {
  const [requirement, setRequirement] = useState('');
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const generateTestCases = async () => {
    if (!requirement.trim()) {
      setError('Please enter a requirement or user story.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-testcases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requirement }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to generate test cases');
      }

      const data = await response.json();
      setTestCases(data.testCases);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    if (testCases.length === 0) return;
    const csvData = testCases.map(tc => ({
      ID: tc.id,
      Title: tc.title,
      Preconditions: tc.preconditions,
      Steps: tc.steps.join('\n'),
      'Expected Result': tc.expectedResult,
      Priority: tc.priority,
      'Test Type': tc.testType,
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'test-cases.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportJSON = () => {
    if (testCases.length === 0) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(testCases, null, 2));
    const link = document.createElement('a');
    link.href = dataStr;
    link.setAttribute('download', 'test-cases.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExcel = () => {
    if (testCases.length === 0) return;
    const excelData = testCases.map(tc => ({
      ID: tc.id,
      Title: tc.title,
      Preconditions: tc.preconditions,
      Steps: tc.steps.join('\n'),
      'Expected Result': tc.expectedResult,
      Priority: tc.priority,
      'Test Type': tc.testType,
    }));
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Test Cases");
    XLSX.writeFile(workbook, "test-cases.xlsx");
  };

  const copyTestCase = (tc: TestCase) => {
    const text = `ID: ${tc.id}\nTitle: ${tc.title}\nPreconditions: ${tc.preconditions}\nSteps:\n${tc.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\nExpected Result: ${tc.expectedResult}\nPriority: ${tc.priority}\nTest Type: ${tc.testType}`;
    navigator.clipboard.writeText(text);
    setCopiedId(tc.uuid);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Functional': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Negative': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Edge': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Security': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">AI Test Case Generator</h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span>Powered by OpenAI</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Input Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6">
            <h2 className="text-lg font-medium mb-4">Requirement / User Story</h2>
            <textarea
              className="w-full h-40 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none"
              placeholder="Paste your user story, feature description, or acceptance criteria here...&#10;&#10;Example: As a user, I want to be able to reset my password using my email address so that I can regain access to my account if I forget my password."
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              disabled={loading}
            />
            
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-red-50 text-red-700 rounded-xl flex items-start gap-3 border border-red-100"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </motion.div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={generateTestCases}
                disabled={loading || !requirement.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-5 h-5" />
                    Generate Test Cases
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Results Section */}
        {testCases.length > 0 && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-xl font-semibold">Generated Test Cases ({testCases.length})</h2>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={exportCSV} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium">
                  <Download className="w-4 h-4" /> CSV
                </button>
                <button onClick={exportExcel} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium">
                  <Download className="w-4 h-4" /> Excel
                </button>
                <button onClick={exportJSON} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium">
                  <Download className="w-4 h-4" /> JSON
                </button>
              </div>
            </div>

            <div className="grid gap-6">
              {testCases.map((tc, index) => (
                <motion.div 
                  key={tc.uuid}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-mono text-sm font-semibold text-slate-500">{tc.id}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(tc.priority)}`}>
                            {tc.priority}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getTypeColor(tc.testType)}`}>
                            {tc.testType}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900">{tc.title}</h3>
                      </div>
                      <button 
                        onClick={() => copyTestCase(tc)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
                      >
                        {copiedId === tc.uuid ? (
                          <><CheckCircle2 className="w-4 h-4 text-green-600" /> Copied</>
                        ) : (
                          <><Copy className="w-4 h-4" /> Copy</>
                        )}
                      </button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">Preconditions</h4>
                          <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            {tc.preconditions || 'None'}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">Steps</h4>
                          <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            {tc.steps.map((step, i) => (
                              <li key={i} className="pl-2">{step}</li>
                            ))}
                          </ol>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">Expected Result</h4>
                        <div className="text-sm text-slate-600 bg-emerald-50 p-4 rounded-lg border border-emerald-100 h-full">
                          {tc.expectedResult}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}
      </main>
    </div>
  );
}
