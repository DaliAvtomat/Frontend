import React from 'react';
import '../styles/chat/ConfirmModals.css';

function ConfirmStartModal({ showConfirmStart, onConfirm, onCancel }) {
  if (!showConfirmStart) return null;

  return (
    <div className="profile-modal-overlay" onClick={onCancel}>
      <div className="profile-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="profile-close-btn" onClick={onCancel}>×</button>
        
        <div style={{ padding: '30px', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🎬</div>
          <h2 style={{ marginBottom: '15px', color: '#1d1d1f' }}>Начать совместный просмотр?</h2>
          <p style={{ color: '#666', marginBottom: '25px', lineHeight: '1.5' }}>
            Вы собираетесь начать процесс совместного просмотра фильма. 
            Все участники сервера получат уведомление и должны будут подтвердить готовность.
          </p>
          
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <button 
              className="profile-submit-btn"
              onClick={onConfirm}
              style={{ 
                background: '#3ba55c',
                padding: '12px 30px'
              }}
            >
              ✅ Да, начать
            </button>
            <button 
              onClick={onCancel}
              style={{ 
                background: '#ed4245',
                color: 'white',
                border: 'none',
                padding: '12px 30px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '1rem'
              }}
            >
              ❌ Отмена
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmStartModal;