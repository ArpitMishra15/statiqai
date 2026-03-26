import Chat from "../Chat";
import Graph from "../Graph";

export default function App() {
  return (
    <div className="mapping-shell">
      <header className="mapping-header">
        <div className="mapping-breadcrumb">
          <span className="mapping-icon" aria-hidden="true">
            <span />
            <span />
          </span>
          <span className="breadcrumb-muted">Mapping</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">Order to Cash</span>
        </div>
      </header>

      <main className="mapping-workspace">
        <div className="mapping-board">
          <Graph />
        </div>
        <aside className="mapping-sidebar">
          <Chat />
        </aside>
      </main>
    </div>
  );
}
