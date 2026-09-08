import React, { useState } from 'react';

function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [draftResult, setDraftResult] = useState(null);
  const [threadId, setThreadId] = useState('');
  const [waitingForApproval, setWaitingForApproval] = useState(false);
  
  const [approved, setApproved] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [finalPlan, setFinalPlan] = useState(null);

  const handleCreatePlan = async () => {
    if (!query.trim()) {
      alert("Please enter a travel request.");
      return;
    }
    
    setLoading(true);
    setDraftResult(null);
    setFinalPlan(null);
    setWaitingForApproval(false);
    
    try {
      const response = await fetch('http://localhost:8000/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query, user_id: "demo_user" })
      });
      
      const data = await response.json();
      setDraftResult(data.result);
      setThreadId(data.thread_id);
      setWaitingForApproval(data.waiting_for_approval);
    } catch (error) {
      console.error("API Error:", error);
      alert("Failed to connect to the backend. Is Flask running?");
    }
    setLoading(false);
  };

  const handleSubmitApproval = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          thread_id: threadId, 
          approved: approved, 
          feedback: approved ? "" : feedback 
        })
      });
      
      const data = await response.json();
      setFinalPlan(data.result);
      setWaitingForApproval(false);
    } catch (error) {
      console.error("API Error:", error);
    }
    setLoading(false);
  };

  // Loading Spinner SVG
  const LoadingSpinner = () => (
    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* Hero Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 py-16 px-4 text-center shadow-lg rounded-b-3xl">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
          🌍 AI Travel Planner
        </h1>
        <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto">
          Your personal AI agent team ready to craft the perfect itinerary, find flights, and check the weather.
        </p>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 pb-12">
        
        {/* Input Section Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8 border border-slate-100 relative z-10">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Where do you want to go?
          </label>
          <textarea 
            rows="4" 
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none resize-none text-slate-700 placeholder-slate-400"
            placeholder="e.g. Plan a 7-day trip to Japan under $2000. I love cultural places and budget hotels..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />
          <div className="mt-4 flex justify-end">
            <button 
              onClick={handleCreatePlan} 
              disabled={loading || waitingForApproval}
              className="w-full md:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all transform hover:-translate-y-0.5 shadow-md disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
            >
              {loading && !waitingForApproval && !finalPlan ? (
                <><LoadingSpinner /> Agents are planning...</>
              ) : (
                "✨ Create Draft Plan"
              )}
            </button>
          </div>
        </div>

        {/* Draft Results Section */}
        {draftResult && !finalPlan && (
          <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-8 border border-slate-100 animate-fade-in-up">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">📝</span>
              <h2 className="text-2xl font-bold text-slate-800">Draft Itinerary</h2>
            </div>
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 overflow-x-auto">
              <pre className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed text-sm md:text-base">
                {draftResult.__interrupt__ 
                  ? draftResult.__interrupt__[0].value.draft_itinerary 
                  : draftResult.itinerary}
              </pre>
            </div>
          </div>
        )}

        {/* Human Approval Section */}
        {waitingForApproval && (
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8 border-l-4 border-l-amber-500 border-y border-r border-slate-100 animate-fade-in-up">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">👤</span>
              <h3 className="text-xl font-bold text-slate-800">Human Approval Required</h3>
            </div>
            
            <p className="text-slate-600 mb-6">Please review the draft above. Do you approve this itinerary?</p>
            
            <div className="flex flex-col sm:flex-row gap-6 mb-6">
              <label className="flex items-center gap-3 cursor-pointer p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors flex-1">
                <input 
                  type="radio" 
                  className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  checked={approved} 
                  onChange={() => setApproved(true)} 
                /> 
                <span className="font-medium text-slate-700">✅ Approve this draft</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors flex-1">
                <input 
                  type="radio" 
                  className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  checked={!approved} 
                  onChange={() => setApproved(false)} 
                /> 
                <span className="font-medium text-slate-700">✏️ No, revise it</span>
              </label>
            </div>
            
            {!approved && (
              <div className="mb-6 animate-fade-in">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  What should be changed?
                </label>
                <textarea 
                  rows="3" 
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 transition-all outline-none resize-none text-slate-700"
                  placeholder="e.g. Find cheaper hotels, change travel dates to next month..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </div>
            )}
            
            <div className="flex justify-end mt-4">
              <button 
                onClick={handleSubmitApproval} 
                disabled={loading}
                className="w-full md:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition-all transform hover:-translate-y-0.5 shadow-md disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
              >
                {loading ? (
                  <><LoadingSpinner /> Processing Final Plan...</>
                ) : (
                  "Submit Feedback"
                )}
              </button>
            </div>
          </div>
        )}

        {/* Final Results Display */}
        {finalPlan && (
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8 border-t-4 border-t-emerald-500 border-x border-b border-slate-100 animate-fade-in-up">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">🎉</span>
              <h2 className="text-2xl font-bold text-slate-800">Your Final Travel Plan</h2>
            </div>
            <div className="bg-emerald-50/50 rounded-xl p-6 border border-emerald-100 overflow-x-auto">
              <pre className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed text-sm md:text-base">
                {finalPlan.final_response}
              </pre>
            </div>
          </div>
        )}

      </main>

      {/* Basic Custom CSS inline for animations (Tailwind v3 out-of-the-box doesn't have these exact names without config) */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.4s ease-out forwards;
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}} />
    </div>
  );
}

export default App;