import { AssistantState } from '../types';

export class StateManager {
  private state: AssistantState = 'disconnected';
  private listeners: ((state: AssistantState) => void)[] = [];

  public getState(): AssistantState {
    return this.state;
  }

  public setState(newState: AssistantState) {
    if (this.state !== newState) {
      this.state = newState;
      this.notifyListeners();
    }
  }

  public subscribe(listener: (state: AssistantState) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}
