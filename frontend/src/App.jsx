import React, { useState } from 'react';
import { 
  Network, 
  Play, 
  RefreshCw, 
  AlertCircle, 
  FolderTree, 
  Activity, 
  Grid,
  ChevronDown,
  ChevronUp,
  FileCode2,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import TreeVisualizer from './components/TreeVisualizer';
import './App.css';

const PRESETS = {
  pdfExample: `[
  "A->B", "A->C", "B->D", "C->E", "E->F",
  "X->Y", "Y->Z", "Z->X",
  "P->Q", "Q->R",
  "G->H", "G->H", "G->I",
  "hello", "1->2", "A->"
]`,
  simpleTree: `[
  "R->A",
  "R->B",
  "A->C",
  "B->D",
  "C->E"
]`,
  cycleOnly: `[
  "A->B",
  "B->C",
  "C->A"
]`,
  multiParent: `[
  "A->C",
  "B->C",
  "A->D",
  "C->E"
]`
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/$/, '');
const DEFAULT_API_URL = API_BASE_URL ? `${API_BASE_URL}/bfhl` : '/bfhl';

export default function App() {
  const [inputText, setInputText] = useState(PRESETS.pdfExample);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const [showRaw, setShowRaw] = useState(false);

  const loadPreset = (presetKey) => {
    setInputText(PRESETS[presetKey]);
  };

  const handleProcess = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let parsedData = [];
    const trimmedInput = inputText.trim();

    try {
      if (trimmedInput.startsWith('[') && trimmedInput.endsWith(']')) {
        // Attempt JSON parse
        parsedData = JSON.parse(trimmedInput);
      } else {
        // Fallback to comma/newline separated format
        parsedData = trimmedInput
          .split(/[\n,]+/)
          .map(item => item.trim())
          .filter(Boolean);
      }

      if (!Array.isArray(parsedData)) {
        throw new Error('Input must resolve to an array of edge strings.');
      }
    } catch (err) {
      setError(`Invalid Input Format: ${err.message}. Please use a valid JSON array or a comma-separated list of edges.`);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(DEFAULT_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ data: parsedData })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
      }

      const result = await res.json();
      setResponse(result);
    } catch (err) {
      console.error(err);
      setError(`Connection failed. Check the API URL and backend deployment. (${err.message})`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand-section">
          <div className="brand-logo-container">
            <Network size={20} color="white" />
          </div>
          <span className="brand-name">Hierarchy Architect</span>
        </div>
        <div className="badge-group">
          {response && (
            <>
              <div className="user-badge" title="Developer User ID">
                <Sparkles size={14} />
                <span>{response.user_id}</span>
              </div>
              <div className="user-badge" title="College Roll Number">
                <span>{response.college_roll_number}</span>
              </div>
            </>
          )}
        </div>
      </header>

      <main className="main-grid">
        {/* Left Column - Input Panel */}
        <section className="control-panel glow-card" style={{ padding: '1.5rem' }}>
          <h2 className="panel-header">
            <Activity size={18} className="stat-icon-wrapper trees" style={{ width: 28, height: 28 }} />
            <span>Relationship Compiler</span>
          </h2>

          <form onSubmit={handleProcess} className="form-group">
            <div className="textarea-container">
              <textarea
                className="json-textarea"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder='["A->B", "A->C", "B->D"] or A->B, A->C'
                disabled={loading}
              />
            </div>

            <div className="quick-actions">
              <button
                type="button"
                className="action-btn"
                onClick={() => loadPreset('pdfExample')}
                disabled={loading}
              >
                PDF Example
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={() => loadPreset('simpleTree')}
                disabled={loading}
              >
                Simple Tree
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={() => loadPreset('cycleOnly')}
                disabled={loading}
              >
                Cycle
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={() => loadPreset('multiParent')}
                disabled={loading}
              >
                Diamond
              </button>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <RefreshCw className="spin" size={16} style={{ animation: 'spin 1.5s linear infinite' }} />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Play size={16} />
                  <span>Compile Hierarchies</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right Column - Results Display */}
        <section className="results-container">
          {error && (
            <div className="error-panel animate-fade-in">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {response ? (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Summary Stats Grid */}
              <div className="stats-grid">
                <div className="stat-card glow-card">
                  <div className="stat-icon-wrapper trees">
                    <FolderTree size={20} />
                  </div>
                  <div className="stat-details">
                    <span className="stat-val">{response.summary.total_trees}</span>
                    <span className="stat-label">Valid Trees</span>
                  </div>
                </div>

                <div className="stat-card glow-card">
                  <div className="stat-icon-wrapper cycles">
                    <RefreshCw size={20} />
                  </div>
                  <div className="stat-details">
                    <span className="stat-val">{response.summary.total_cycles}</span>
                    <span className="stat-label">Cyclic Groups</span>
                  </div>
                </div>

                <div className="stat-card glow-card">
                  <div className="stat-icon-wrapper largest">
                    <Grid size={20} />
                  </div>
                  <div className="stat-details">
                    <span className="stat-val">{response.summary.largest_tree_root || 'N/A'}</span>
                    <span className="stat-label">Largest Tree Root</span>
                  </div>
                </div>
              </div>

              {/* Edge Case Lists (Invalids / Duplicates) */}
              <div className="metadata-grid">
                <div className="meta-panel glow-card">
                  <h3 className="meta-title invalid">
                    <AlertCircle size={16} />
                    <span>Invalid Inputs ({response.invalid_entries.length})</span>
                  </h3>
                  {response.invalid_entries.length > 0 ? (
                    <div className="badge-list">
                      {response.invalid_entries.map((entry, idx) => (
                        <span key={idx} className="badge invalid">{entry}</span>
                      ))}
                    </div>
                  ) : (
                    <p className="empty-placeholder">No invalid inputs detected</p>
                  )}
                </div>

                <div className="meta-panel glow-card">
                  <h3 className="meta-title duplicates">
                    <HelpCircle size={16} />
                    <span>Duplicate Edges ({response.duplicate_edges.length})</span>
                  </h3>
                  {response.duplicate_edges.length > 0 ? (
                    <div className="badge-list">
                      {response.duplicate_edges.map((edge, idx) => (
                        <span key={idx} className="badge duplicate">{edge}</span>
                      ))}
                    </div>
                  ) : (
                    <p className="empty-placeholder">No duplicate edges found</p>
                  )}
                </div>
              </div>

              {/* Hierarchies Visualizer */}
              <div className="hierarchies-section">
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)' }}>Processed Hierarchies</h3>
                <div className="hierarchy-list">
                  {response.hierarchies.map((item, idx) => (
                    <div key={idx} className="hierarchy-card glow-card animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                      <div className="hierarchy-card-header">
                        <div className="hierarchy-card-title">
                          <span style={{ fontWeight: 700, color: 'white' }}>Group {idx + 1}</span>
                          {item.has_cycle ? (
                            <span className="cycle-badge">Cycle</span>
                          ) : (
                            <span className="tree-badge">Tree</span>
                          )}
                        </div>
                        {!item.has_cycle && (
                          <span className="hierarchy-card-depth">
                            Max Depth: <strong>{item.depth}</strong>
                          </span>
                        )}
                      </div>
                      
                      {item.has_cycle ? (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <AlertCircle size={14} color="var(--danger)" />
                          Cyclic structure detected. Resolved root as <strong>{item.root}</strong>. No valid tree representation.
                        </p>
                      ) : (
                        <TreeVisualizer tree={item.tree} />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Raw JSON Accordion */}
              <div className="inspector-panel">
                <button 
                  className="inspector-toggle" 
                  onClick={() => setShowRaw(!showRaw)}
                  type="button"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileCode2 size={16} />
                    <span>Raw API Diagnostics</span>
                  </div>
                  {showRaw ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {showRaw && (
                  <div className="inspector-content animate-fade-in">
                    <pre className="pre-code">{JSON.stringify(response, null, 2)}</pre>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Welcome / Empty State */
            <div className="welcome-panel glow-card">
              <div className="welcome-icon-wrapper">
                <FolderTree size={28} />
              </div>
              <h3 className="welcome-title">Compiler Ready</h3>
              <p className="welcome-desc">
                Input your node connections in the left panel and click <strong>Compile Hierarchies</strong> to parse trees, detect cycles, and view visual relationships.
              </p>
            </div>
          )}
        </section>
      </main>
      
      <style>{`
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
