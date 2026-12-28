import React, { useState } from 'react';
import { Download, ExternalLink, RotateCw, X } from 'lucide-react';
import {
  downloadHtmlFile,
  formatBytes,
  formatDate,
  formatDateTime,
} from '../lib/storage';

export function DetailModal({ post, space, onClose }) {
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [device, setDevice] = useState('desktop');
  const [reloadKey, setReloadKey] = useState(0);

  const files = post.files || [];
  const activeFile = files[selectedFileIndex] || null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <section
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={post.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-top">
          <span className="modal-meta">
            {space?.name || 'Blog'}
            {post.subProject ? ` · ${post.subProject}` : ''}
            {post.date ? ` · ${formatDate(post.date)}` : ''}
          </span>
          <button
            type="button"
            className="icon-btn"
            aria-label="Đóng chi tiết"
            onClick={onClose}
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="detail-body">
          <h1>{post.title}</h1>
          {post.excerpt && <p className="detail-excerpt">{post.excerpt}</p>}
          {post.content && <div className="detail-content">{post.content}</div>}

          {post.externalUrl && (
            <a
              className="external-link-btn"
              href={post.externalUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink aria-hidden="true" size={15} />
              Mở liên kết ngoài
            </a>
          )}

          {files.length > 1 && (
            <div className="sub-chips" style={{ marginBottom: 12 }}>
              {files.map((file, idx) => (
                <button
                  type="button"
                  key={`${file.name}-${idx}`}
                  className={`sub-chip ${idx === selectedFileIndex ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedFileIndex(idx);
                    setReloadKey((k) => k + 1);
                  }}
                >
                  {file.name}
                </button>
              ))}
            </div>
          )}

          {activeFile && (
            <div className="live-studio">
              <div className="studio-bar">
                <span>
                  {activeFile.name} ({formatBytes(activeFile.size)})
                </span>

                <div className="studio-tools">
                  <div className="device-toggle" role="group" aria-label="Khung thiết bị">
                    {['desktop', 'tablet', 'mobile'].map((mode) => (
                      <button
                        type="button"
                        key={mode}
                        className={device === mode ? 'active' : ''}
                        aria-pressed={device === mode}
                        onClick={() => setDevice(mode)}
                      >
                        {mode === 'desktop'
                          ? 'Desktop'
                          : mode === 'tablet'
                            ? 'Tablet'
                            : 'Mobile'}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="icon-btn"
                    title="Tải lại HTML"
                    aria-label="Tải lại HTML"
                    onClick={() => setReloadKey((k) => k + 1)}
                  >
                    <RotateCw aria-hidden="true" size={14} />
                  </button>

                  <button
                    type="button"
                    className="icon-btn"
                    title="Tải file HTML"
                    aria-label="Tải file HTML"
                    onClick={() => downloadHtmlFile(activeFile)}
                  >
                    <Download aria-hidden="true" size={14} />
                  </button>
                </div>
              </div>

              <div className="studio-stage">
                <iframe
                  key={`${selectedFileIndex}-${reloadKey}`}
                  title={activeFile.name}
                  className={device === 'desktop' ? '' : device}
                  srcDoc={activeFile.html}
                  sandbox="allow-scripts"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="studio-foot">
                <span>Iframe cách ly (sandbox)</span>
                <span>
                  Upload: {formatDateTime(activeFile.uploadedAt || post.date)}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
