import React from 'react';
import '../styles/chat/ServerSidebar.css';

function ServerSidebar({
  servers,
  selectedServer,
  onServerSelect,
  onShowCreateServer,
  onServerContextMenu,
  showServerMenu,
  onDeleteServer,
  onEditServer
}) {
  const isImage = (v) => typeof v === 'string' && v.startsWith('data:image');

  return (
    <div className="servers-sidebar">
      <div className="servers-list">
        {servers.map(server => (
          <div
            key={server.id}
            className={`server ${selectedServer === server.id ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onServerSelect(server.id);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onServerContextMenu(server.id);
            }}
            title={server.name}
          >
            {isImage(server.icon)
              ? <img className="server-icon-img" src={server.icon} alt={server.name} />
              : server.icon
            }
          </div>
        ))}

        {showServerMenu && (
          <div
            className="server-context-menu"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="menu-title">Редактировать сервер</div>
            <div className="menu-divider"></div>
            <div className="menu-item" onClick={() => onEditServer(servers.find(s => s.id === showServerMenu))}>
              Изменить сервер
            </div>
            <div className="menu-divider"></div>
            <div className="menu-item delete" onClick={() => onDeleteServer(showServerMenu)}>
              Удалить сервер
            </div>
          </div>
        )}

        <div
          className="server create-server-btn"
          onClick={onShowCreateServer}
          title="Создать сервер"
        />
      </div>
    </div>
  );
}

export default ServerSidebar;
