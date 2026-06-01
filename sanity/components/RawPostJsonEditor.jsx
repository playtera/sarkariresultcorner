'use client'

import React, { useState, useCallback, useMemo } from 'react'
import { PatchEvent, set, unset } from 'sanity'

export function RawPostJsonEditor(props) {
  const { onChange, value = '' } = props
  const [activeTab, setActiveTab] = useState('preview') // 'preview' or 'text'

  const handleChange = useCallback(
    (event) => {
      const nextValue = event.target.value
      
      if (!nextValue.trim()) {
        onChange(PatchEvent.from(unset()));
        return;
      }

      onChange(PatchEvent.from(set(nextValue)));
    },
    [onChange]
  )

  // Try to parse JSON and get contentHtml
  const parsedData = useMemo(() => {
    if (!value.trim()) return { success: true, data: null };
    try {
      const parsed = JSON.parse(value.trim());
      return { success: true, data: parsed };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [value]);

  const plainText = useMemo(() => {
    if (!parsedData.success || !parsedData.data || !parsedData.data.contentHtml) return '';
    const html = parsedData.data.contentHtml;
    // Remove script and style elements
    let text = html.replace(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi, '');
    // Replace block tags with newlines
    text = text.replace(/<(p|div|tr|h1|h2|h3|h4|h5|h6|li|blockquote|br)\b[^>]*>/gi, '\n');
    // Remove all remaining HTML tags
    text = text.replace(/<[^>]+>/g, '');
    // Decode common HTML entities
    text = text
      .replace(/&nbsp;/gi, ' ')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'");
    // Collapse multiple empty lines
    return text.replace(/\n\s*\n+/g, '\n\n').trim();
  }, [parsedData]);

  // Sync edited HTML from Live Preview back to JSON
  const handleVisualBlur = useCallback(
    (event) => {
      const nextHtml = event.target.innerHTML
      if (!parsedData.success || !parsedData.data) return

      try {
        const updatedData = { ...parsedData.data, contentHtml: nextHtml }
        const newJson = JSON.stringify(updatedData, null, 2)
        onChange(PatchEvent.from(newJson ? set(newJson) : unset()))
      } catch (err) {
        console.error("Failed to sync edited HTML back to JSON:", err)
      }
    },
    [parsedData, onChange]
  )

  const copyPlainText = useCallback(() => {
    if (plainText) {
      navigator.clipboard.writeText(plainText);
      alert("📋 Plain text copied to clipboard successfully! You can now check it for plagiarism.");
    }
  }, [plainText]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <span style={{ fontSize: '11px', color: '#666', fontWeight: 'bold', textTransform: 'uppercase' }}>Gemini Raw JSON (Copy-Paste)</span>
        <textarea
          value={value}
          onChange={handleChange}
          style={{
            width: '100%',
            height: '140px',
            fontFamily: 'monospace',
            padding: '12px',
            borderRadius: '5px',
            border: '1px solid #ccc',
            fontSize: '13px',
            lineHeight: '1.5',
            backgroundColor: '#1e1e1e',
            color: '#d4d4d4',
            outline: 'none',
            resize: 'vertical'
          }}
          placeholder='{"postName": "...", "seo": {...}, "contentHtml": "..."}'
        />
        {!parsedData.success && (
          <div style={{ color: '#e03131', fontSize: '12px', marginTop: '5px', padding: '8px 12px', background: '#ffe3e3', borderLeft: '4px solid #e03131', borderRadius: '4px' }}>
            ⚠️ <strong>Invalid JSON Format:</strong> {parsedData.error}
          </div>
        )}
      </div>

      {/* Tabs and Preview Panel - Always visible to avoid empty field confusion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #ddd', paddingBottom: '8px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            style={{
              padding: '6px 12px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              backgroundColor: activeTab === 'preview' ? '#3b82f6' : '#f1f5f9',
              color: activeTab === 'preview' ? 'white' : '#64748b',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            👁️ Live HTML Preview (Click to Edit)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('text')}
            style={{
              padding: '6px 12px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              backgroundColor: activeTab === 'text' ? '#3b82f6' : '#f1f5f9',
              color: activeTab === 'text' ? 'white' : '#64748b',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            📄 Plain Text Audit
          </button>

          {plainText && (
            <button
              type="button"
              onClick={copyPlainText}
              style={{
                marginLeft: 'auto',
                padding: '6px 12px',
                borderRadius: '4px',
                border: '1px solid #10b981',
                backgroundColor: '#10b981',
                color: 'white',
                fontSize: '12px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              📋 Copy Plain Text
            </button>
          )}
        </div>

        <div style={{
          border: parsedData.success && parsedData.data ? '1px solid #e2e8f0' : '2px dashed #cbd5e1',
          borderRadius: '6px',
          padding: '20px',
          minHeight: '120px',
          maxHeight: '500px',
          overflowY: 'auto',
          background: parsedData.success && parsedData.data ? 'white' : '#f8fafc',
          color: '#1e293b'
        }}>
          {parsedData.success && parsedData.data ? (
            activeTab === 'preview' ? (
              <div>
                <style>{`
                  .live-html-preview-editor h1,
                  .live-html-preview-editor h2,
                  .live-html-preview-editor h3,
                  .live-html-preview-editor h4,
                  .live-html-preview-editor h5,
                  .live-html-preview-editor h6 {
                    color: #1e3a8a !important; /* Premium high-contrast dark navy blue */
                    font-weight: 800 !important;
                    margin-top: 25px !important;
                    margin-bottom: 15px !important;
                    background-color: transparent !important;
                    text-shadow: none !important;
                    display: block !important;
                    border-bottom: 1.5px dashed #bfdbfe !important;
                    padding-bottom: 5px !important;
                  }
                  
                  .live-html-preview-editor h1 *,
                  .live-html-preview-editor h2 *,
                  .live-html-preview-editor h3 *,
                  .live-html-preview-editor h4 *,
                  .live-html-preview-editor h5 *,
                  .live-html-preview-editor h6 * {
                    color: #1e3a8a !important; /* Force children strong/span blocks to be dark navy */
                    background-color: transparent !important;
                    text-shadow: none !important;
                  }
                  
                  .live-html-preview-editor p,
                  .live-html-preview-editor li,
                  .live-html-preview-editor td,
                  .live-html-preview-editor span {
                    color: #334155 !important; /* High contrast charcoal dark grey */
                    font-weight: normal !important;
                  }

                  .live-html-preview-editor strong {
                    color: #0f172a !important;
                    font-weight: bold !important;
                  }

                  .live-html-preview-editor a {
                    color: #2563eb !important;
                    text-decoration: underline !important;
                  }

                  .live-html-preview-editor table {
                    border-collapse: collapse !important;
                    width: 100% !important;
                    margin: 15px 0 !important;
                    background-color: #f8fafc !important;
                    border: 1px solid #cbd5e1 !important;
                  }

                  .live-html-preview-editor th,
                  .live-html-preview-editor td {
                    border: 1px solid #cbd5e1 !important;
                    padding: 8px 12px !important;
                    color: #334155 !important;
                    background-color: transparent !important;
                  }

                  .live-html-preview-editor th {
                    background-color: #f1f5f9 !important;
                    font-weight: bold !important;
                  }
                `}</style>
                <div style={{ padding: '8px 12px', background: '#e7f5ff', border: '1px solid #3b82f6', borderRadius: '4px', fontSize: '11px', color: '#1c7ed6', marginBottom: '15px' }}>
                  💡 <strong>Interconnected Editing:</strong> You can edit directly in this visual box below. Click outside of it to automatically save your changes back into the raw JSON code!
                </div>
                <div 
                  className="live-html-preview-editor"
                  contentEditable={true}
                  onBlur={handleVisualBlur}
                  suppressContentEditableWarning={true}
                  style={{
                    outline: 'none',
                    minHeight: '200px'
                  }}
                  dangerouslySetInnerHTML={{ __html: parsedData.data.contentHtml || '<p style="color:#94a3b8">No contentHtml found in JSON.</p>' }} 
                />
              </div>
            ) : (
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: '13px', color: '#334155' }}>
                {plainText || 'No plain text found.'}
              </div>
            )
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80px', color: '#94a3b8', fontSize: '13px', gap: '8px' }}>
              <span>📝 Copy-pasted Gemini JSON block will show live preview / plain text here.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
