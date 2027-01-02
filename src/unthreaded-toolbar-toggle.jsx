import { React } from 'mailspring-exports';

import UnthreadedState from './unthreaded-state';

const VIEWS = [
  {
    id: 'threaded',
    label: 'Threaded',
    title: 'Show threaded conversations',
    icon: 'M5 2.5h6M3.5 5h9M2 7.5h12v6H2z',
  },
  {
    id: 'grouped',
    label: 'Grouped',
    title: 'Show individual emails, grouped by thread',
    icon: 'M2 3.5h12M3 6v6.5h2.5M3 8h2.5M8 8h6M8 12.5h6',
  },
  {
    id: 'ungrouped',
    label: 'Ungrouped',
    title: 'Show individual emails as a flat list',
    icon: 'M2 3.5h12M2 8h12M2 12.5h12',
  },
];

export default class UnthreadedToolbarToggle extends React.Component {
  static displayName = 'UnthreadedToolbarToggle';

  constructor(props) {
    super(props);
    this.state = {
      enabled: UnthreadedState.enabled(),
      layout: UnthreadedState.layout(),
    };
  }

  componentDidMount() {
    this._unlisten = UnthreadedState.listen(this._onChange);
  }

  componentWillUnmount() {
    if (this._unlisten) {
      this._unlisten();
      this._unlisten = null;
    }
  }

  _onChange = () => {
    this.setState({
      enabled: UnthreadedState.enabled(),
      layout: UnthreadedState.layout(),
    });
  };

  _onSelect = id => {
    if (id !== 'threaded') {
      UnthreadedState.setLayout(id);
    }
    UnthreadedState.setEnabled(id !== 'threaded');
  };

  render() {
    const current = this.state.enabled ? this.state.layout : 'threaded';

    return (
      <div className="unthreaded-toolbar-stack" data-unthreaded-toolbar-toggle>
        <div className="unthreaded-toolbar-toggle" role="group" aria-label="Message list view">
          {VIEWS.map(({ id, label, title, icon }) => (
            <button
              key={id}
              className={`unthreaded-toolbar-chip ${id === current ? 'active' : ''}`}
              onClick={() => this._onSelect(id)}
              title={title}
              aria-label={label}
              aria-pressed={id === current}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d={icon} />
              </svg>
              <span className="unthreaded-toolbar-label">{label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
}
