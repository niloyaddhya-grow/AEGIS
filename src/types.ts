export type AssistantState = 'disconnected' | 'connecting' | 'listening' | 'speaking';

export interface ActionLink {
  id: string;
  url: string;
  label: string;
}
